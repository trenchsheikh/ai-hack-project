-- Expanded source registry; records use the same capture/snapshot path.
insert into public.intelligence_sources(id,name,source_url,mode) values
('mlh-hackdays','MLH Hack Days','https://www.mlh.com/programs/hack-days/events','editorial'),
('ai-events-editorial','AI event organisers','https://www.fhilo.io/discover/event','editorial'),
('uk-funding-editorial','UK public funding notices','https://www.find-government-grants.service.gov.uk/grants','editorial'),
('huggingface-jobs','Hugging Face careers','https://boards.greenhouse.io/huggingface','automatic'),
('mistral-jobs','Mistral AI careers','https://jobs.lever.co/mistral','automatic'),
('cohere-jobs','Cohere careers','https://jobs.ashbyhq.com/cohere','automatic'),
('openai-releases','OpenAI SDK releases','https://github.com/openai/openai-python/releases','automatic'),
('mcp-releases','MCP TypeScript SDK releases','https://github.com/modelcontextprotocol/typescript-sdk/releases','automatic'),
('vercel-releases','Vercel AI SDK releases','https://github.com/vercel/ai/releases','automatic')
on conflict(id) do nothing;
create or replace function public.search_intelligence(p_kind text default null,p_region text default null,p_query text default '',p_limit integer default 30,p_offset integer default 0)
returns setof public.intelligence_items language sql stable security invoker set search_path='' as $$
 select i.* from public.intelligence_items i
 where (p_kind is null or i.kind=p_kind)
 and (p_region is null or i.region in (p_region,'UK_US','GLOBAL'))
 and (coalesce(p_query,'')='' or to_tsvector('english',i.title||' '||i.summary||' '||coalesce(i.location,'')) @@ websearch_to_tsquery('english',left(p_query,160))
 or position(lower(left(p_query,160)) in lower(i.title||' '||i.summary||' '||coalesce(i.location,'')))>0)
 order by case when i.kind='event' then i.starts_on when i.kind='funding' then i.deadline else null end asc nulls last,
 case when i.kind in ('model','release') then i.attributes->>'published_on' else null end desc nulls last,i.last_seen_at desc,i.id
 limit least(greatest(coalesce(p_limit,30),1),100) offset least(greatest(coalesce(p_offset,0),0),10000)
$$;
create index if not exists intelligence_upcoming_event on public.intelligence_items(starts_on,id) where kind='event' and status='active';
create index if not exists intelligence_funding_deadline on public.intelligence_items(deadline,id) where kind='funding' and status='active';
create index if not exists intelligence_model_newest on public.intelligence_items((attributes->>'published_on') desc,id) where kind='model' and status='active';
-- A single public read provides first-page results for each tab, with RLS applied.
create function public.intelligence_home()
returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_object_agg(k,items),'{}'::jsonb) from (
 select k,(select coalesce(jsonb_agg(to_jsonb(i)),'[]'::jsonb) from public.search_intelligence(k,null,'',30,0) i) as items
 from unnest(array['event','opportunity','funding','tool','model','workflow','resource','release']) k
 ) s
$$;
revoke all on function public.intelligence_home() from public;
grant execute on function public.intelligence_home() to anon,authenticated,service_role;
-- Lease and cooldown state prevents duplicate calls and retry storms.
alter table public.intelligence_sources add column if not exists next_attempt_at timestamptz,add column if not exists lease_until timestamptz,add column if not exists etag text;
create function public.claim_intelligence_source(p_source text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare s public.intelligence_sources%rowtype;
begin
 update public.intelligence_sources set lease_until=now()+interval '5 minutes'
 where id=p_source and enabled and mode='automatic' and coalesce(lease_until,'-infinity'::timestamptz)<=now() and coalesce(next_attempt_at,'-infinity'::timestamptz)<=now()
 returning * into s;
 if s.id is null then return jsonb_build_object('claimed',false);end if;
 return jsonb_build_object('claimed',true,'etag',s.etag);
end $$;
create function public.finish_intelligence_source(p_source text,p_etag text,p_delay integer,p_unchanged boolean default false)
returns void language plpgsql security invoker set search_path='' as $$
begin
 update public.intelligence_sources set lease_until=null,next_attempt_at=now()+make_interval(secs=>least(greatest(p_delay,900),172800)),etag=coalesce(left(p_etag,500),etag),last_success_at=case when p_unchanged then now() else last_success_at end where id=p_source;
 if p_unchanged then update public.intelligence_items set last_seen_at=now() where source_id=p_source and status='active';insert into public.intelligence_runs(source_id,status,row_count,capture_mode) values(p_source,'success',0,'automatic');end if;
end $$;
revoke all on function public.claim_intelligence_source(text),public.finish_intelligence_source(text,text,integer,boolean) from public,anon,authenticated;
grant execute on function public.claim_intelligence_source(text),public.finish_intelligence_source(text,text,integer,boolean) to service_role;
