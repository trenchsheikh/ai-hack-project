-- Dedicated RLS-filtered jobs catalogue. No changes to events or funding.
create or replace function public.search_jobs_dashboard(p_query text default '',p_region text default '',p_experience text default '',p_skill text default '',p_degree text default '',p_type text default '',p_employer text default '',p_sort text default 'relevance',p_offset integer default 0,p_limit integer default 30)
returns jsonb language sql stable security invoker set search_path='' as $$
with filtered as (
 select i.*,coalesce(i.attributes->>'employer','Unknown') as employer,
 case lower(coalesce(i.attributes->>'employer','')) when 'openai' then 0 when 'anthropic' then 1 when 'google deepmind' then 2 when 'google' then 3 when 'meta' then 4 when 'apple' then 5 when 'amazon' then 6 when 'netflix' then 7 when 'microsoft ai' then 8 when 'nvidia' then 9 when 'mistral ai' then 10 when 'perplexity' then 11 when 'cohere' then 12 when 'scale ai' then 13 when 'together ai' then 14 when 'hugging face' then 15 when 'figma' then 16 else 20 end as priority,
 case when coalesce(i.attributes->>'published_on','') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then i.attributes->>'published_on' else null end as posted
 from public.intelligence_items i
 where i.kind='opportunity' and i.status='active'
 and (p_region='' or i.region in (p_region,'UK_US','GLOBAL'))
 and (p_query='' or position(lower(left(p_query,160)) in lower(i.title||' '||i.summary||' '||coalesce(i.location,'')||' '||coalesce(i.attributes->>'employer','')||' '||coalesce(i.attributes->>'department','')||' '||coalesce(i.attributes->>'skills','')||' '||coalesce(i.attributes->>'skill_mentions','')))>0 or to_tsvector('english',i.title||' '||i.summary||' '||coalesce(i.location,'')||' '||coalesce(i.attributes->>'employer','')) @@ websearch_to_tsquery('english',left(p_query,160)))
 and (p_employer='' or lower(i.attributes->>'employer')=lower(left(p_employer,100)))
 and (p_type='' or lower(i.attributes->>'employment_type')=lower(left(p_type,40)))
 and (p_skill='' or position(lower(left(p_skill,80)) in lower(i.title||' '||coalesce(i.attributes->>'department','')||' '||coalesce(i.attributes->>'skills','')||' '||coalesce(i.attributes->>'skill_mentions','')||' '||i.summary))>0)
 and (p_degree='' or lower(i.attributes->>'degree_requirement')=lower(left(p_degree,40)))
 and (p_experience='' or case p_experience
 when 'Internship' then lower(i.title) ~ '(intern(ship)?|placement)' or lower(i.attributes->>'employment_type')='internship'
 when 'Entry level' then lower(i.title) ~ '(junior|entry.level|graduate|early career|new grad)'
 when 'Senior' then lower(i.title) ~ '(senior|staff|principal|lead|sr\.)'
 when 'Leadership' then lower(i.title) ~ '(director|head of|vice president|chief|manager)'
 else false end)
), ranked as (
 select f.*,row_number() over(partition by lower(employer) order by posted desc nulls last,last_seen_at desc,id) as company_rank from filtered f
), page as (
 select r.* from ranked r order by
 case when p_sort='relevance' then company_rank end,
 case when p_sort='relevance' then priority end,
 case when p_sort='newest' then posted end desc nulls last,
 case when p_sort='company' then lower(employer) end,
 posted desc nulls last,last_seen_at desc,id
 limit least(greatest(coalesce(p_limit,30),1),100) offset least(greatest(coalesce(p_offset,0),0),10000)
)
select jsonb_build_object('total',(select count(*) from filtered),'items',coalesce((select jsonb_agg(to_jsonb(page)-'employer'-'priority'-'posted'-'company_rank') from page),'[]'::jsonb));
$$;
revoke all on function public.search_jobs_dashboard(text,text,text,text,text,text,text,text,integer,integer) from public;
grant execute on function public.search_jobs_dashboard(text,text,text,text,text,text,text,text,integer,integer) to anon,authenticated;
