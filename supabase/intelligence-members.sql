-- Public bounded catalogue search. RLS still governs every result.
create function public.search_intelligence(p_kind text default null,p_region text default null,p_query text default '',p_limit integer default 30,p_offset integer default 0)
returns setof public.intelligence_items language sql stable security invoker set search_path='' as $$
 select i.* from public.intelligence_items i
 where (p_kind is null or i.kind=p_kind)
 and (p_region is null or i.region in (p_region,'UK_US','GLOBAL'))
 and (coalesce(p_query,'')='' or to_tsvector('english',i.title||' '||i.summary||' '||coalesce(i.location,'')) @@ websearch_to_tsquery('english',left(p_query,160))
 or position(lower(left(p_query,160)) in lower(i.title||' '||i.summary||' '||coalesce(i.location,'')))>0)
 order by case when i.kind='event' then i.starts_on when i.kind='funding' then i.deadline else null end asc nulls last,i.last_seen_at desc,i.id
 limit least(greatest(coalesce(p_limit,30),1),100) offset least(greatest(coalesce(p_offset,0),0),10000)
$$;
revoke all on function public.search_intelligence(text,text,text,integer,integer) from public;
grant execute on function public.search_intelligence(text,text,text,integer,integer) to anon,authenticated,service_role;
create table public.intelligence_saved (
 clerk_user_id text not null references public.profiles(clerk_user_id) on delete cascade,
 item_id uuid not null references public.intelligence_items(id) on delete cascade,
 created_at timestamptz not null default now(), primary key(clerk_user_id,item_id)
);
create table public.intelligence_contributions (
 id uuid primary key default gen_random_uuid(),clerk_user_id text not null references public.profiles(clerk_user_id) on delete cascade,
 kind text not null check(kind in ('model','tool','event','opportunity','funding','resource','workflow','release')),
 title text not null check(length(title) between 1 and 160),source_url text not null check(source_url like 'https://%' and length(source_url)<=1000),
 note text not null default '' check(length(note)<=600),status text not null default 'pending' check(status in ('pending','approved','declined')),
 created_at timestamptz not null default now()
);
alter table public.intelligence_saved enable row level security;
alter table public.intelligence_contributions enable row level security;
revoke all on public.intelligence_saved,public.intelligence_contributions from public,anon,authenticated;
grant all on public.intelligence_saved,public.intelligence_contributions to service_role;
grant select,delete on public.intelligence_saved to authenticated;
grant insert(clerk_user_id,item_id) on public.intelligence_saved to authenticated;
grant select on public.intelligence_contributions to authenticated;
grant insert(clerk_user_id,kind,title,source_url,note) on public.intelligence_contributions to authenticated;
create policy intelligence_own_saved on public.intelligence_saved for select to authenticated using(clerk_user_id=(select auth.jwt()->>'sub') and exists(select 1 from public.profiles p where p.clerk_user_id=intelligence_saved.clerk_user_id));
create policy intelligence_save on public.intelligence_saved for insert to authenticated with check(clerk_user_id=(select auth.jwt()->>'sub') and exists(select 1 from public.profiles p where p.clerk_user_id=intelligence_saved.clerk_user_id) and exists(select 1 from public.intelligence_items i where i.id=intelligence_saved.item_id));
create policy intelligence_unsave on public.intelligence_saved for delete to authenticated using(clerk_user_id=(select auth.jwt()->>'sub') and exists(select 1 from public.profiles p where p.clerk_user_id=intelligence_saved.clerk_user_id));
create policy intelligence_own_contributions on public.intelligence_contributions for select to authenticated using(clerk_user_id=(select auth.jwt()->>'sub') and exists(select 1 from public.profiles p where p.clerk_user_id=intelligence_contributions.clerk_user_id));
create policy intelligence_submit on public.intelligence_contributions for insert to authenticated with check(clerk_user_id=(select auth.jwt()->>'sub') and exists(select 1 from public.profiles p where p.clerk_user_id=intelligence_contributions.clerk_user_id));
create index intelligence_contribution_owner on public.intelligence_contributions(clerk_user_id,created_at desc);
create function public.member_intelligence_action(p_hash text,p_action text,p_value jsonb default '{}'::jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare k public.member_agent_keys%rowtype; result jsonb; ref uuid;
begin
 update public.member_agent_keys set requests=case when window_start<now()-interval '1 hour' then 1 else requests+1 end,window_start=case when window_start<now()-interval '1 hour' then now() else window_start end where token_hash=p_hash and revoked_at is null and expires_at>now() and (requests<60 or window_start<now()-interval '1 hour') returning * into k;
 if k.id is null or not exists(select 1 from public.profiles p where p.clerk_user_id=k.clerk_user_id and p.adult_confirmed and p.access_kind='live') or not exists(select 1 from public.member_issuers i where i.enabled and i.issuer=k.issuer) then return jsonb_build_object('error','Member connection unavailable');end if;
 if p_action='list_saved_discoveries' then
 select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) into result from (select s.item_id as id,i.title,i.kind,i.region,i.source_url,i.deadline,i.ends_on,i.status,i.last_seen_at from public.intelligence_saved s join public.intelligence_items i on i.id=s.item_id where s.clerk_user_id=k.clerk_user_id order by s.created_at desc limit 50)r;
 return jsonb_build_object('items',result,'note','Saved items can expire. Check the original source.');
 elsif p_action='list_my_discoveries' then
 select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) into result from (select id,title,kind,source_url,status,created_at from public.intelligence_contributions where clerk_user_id=k.clerk_user_id order by created_at desc limit 50)r;
 return jsonb_build_object('items',result);
 end if;
 if not k.can_edit or p_value->>'confirmation' is distinct from 'confirmed' then return jsonb_build_object('error','Edit permission and confirmation required');end if;
 if p_action='save_discovery' then
 ref:=(p_value->>'id')::uuid;
 if not exists(select 1 from public.intelligence_items i where i.id=ref and i.status='active' and (i.ends_on is null or i.ends_on>=current_date) and (i.deadline is null or i.deadline>=current_date) and (i.kind not in ('model','opportunity','release','funding') or i.last_seen_at>now()-interval '7 days') and (i.kind<>'event' or i.last_seen_at>now()-interval '35 days')) then return jsonb_build_object('error','Listing unavailable');end if;
 insert into public.intelligence_saved(clerk_user_id,item_id) values(k.clerk_user_id,ref) on conflict do nothing;
 return jsonb_build_object('saved',true,'id',ref);
 elsif p_action='remove_saved_discovery' then
 delete from public.intelligence_saved where clerk_user_id=k.clerk_user_id and item_id=(p_value->>'id')::uuid;
 return jsonb_build_object('removed',true);
 elsif p_action='submit_discovery' then
 if (select count(*) from public.intelligence_contributions where clerk_user_id=k.clerk_user_id and created_at>now()-interval '1 day')>=10 then return jsonb_build_object('error','Daily submission limit');end if;
 insert into public.intelligence_contributions(clerk_user_id,kind,title,source_url,note) values(k.clerk_user_id,p_value->>'kind',p_value->>'title',p_value->>'source_url',coalesce(p_value->>'note','')) returning id into ref;
 return jsonb_build_object('id',ref,'status','pending','note','Queued for editorial verification. No automatic publication or fetching of submitted URLs.');
 end if;
 return jsonb_build_object('error','Unsupported action');
end $$;
revoke all on function public.member_intelligence_action(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.member_intelligence_action(text,text,jsonb) to service_role;
