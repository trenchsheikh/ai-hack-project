-- Non-destructive deduplication: only identical title/date/region/location or identical event URL/date/region/location.
-- Never delete originals or invalidate saved item IDs.
create or replace function public.search_intelligence_v2(p_kind text default null,p_region text default null,p_query text default '',p_limit integer default 30,p_offset integer default 0,p_format text default null,p_prizes boolean default false)
returns setof public.intelligence_items language sql stable security invoker set search_path='' as $$
with eligible as (
 select i, i.id, i.kind,i.starts_on,i.deadline,i.last_seen_at,i.attributes,
 case when i.kind='event' then concat_ws('|',regexp_replace(lower(i.title),'[^a-z0-9]+','','g'),i.starts_on::text,i.region,regexp_replace(lower(coalesce(i.location,'')),'[^a-z0-9]+','','g')) else i.id::text end as group_key
 from public.intelligence_items i
 where i.status='active' and (i.ends_on is null or i.ends_on>=current_date)
 and (i.kind<>'event' or (i.last_seen_at>now()-interval '35 days' and coalesce(i.attributes->>'event_status','') not in ('cancelled','canceled','postponed')))
 and (p_kind is null or i.kind=p_kind)
 and (p_region is null or i.region in (p_region,'UK_US','GLOBAL'))
 and (coalesce(p_query,'')='' or to_tsvector('english',i.title||' '||i.summary||' '||coalesce(i.location,'')) @@ websearch_to_tsquery('english',left(p_query,160)) or position(lower(left(p_query,160)) in lower(i.title||' '||i.summary||' '||coalesce(i.location,'')))>0)
 and (p_format is null or (i.kind='event' and case
 when lower(coalesce(i.attributes->>'format','')) like '%hybrid%' or lower(coalesce(i.attributes->>'format','')) like '%online option%' or lower(coalesce(i.location,'')) like '%& online%' then 'hybrid'
 when lower(coalesce(i.attributes->>'format','')) ~ 'online|virtual' or lower(coalesce(i.location,''))='online' then 'online'
 when lower(coalesce(i.attributes->>'format','')) ~ 'in.person' then 'in-person' else 'unknown' end=p_format))
 and (not coalesce(p_prizes,false) or (i.kind='event' and ((jsonb_typeof(i.attributes->'prize_pool'->'amount')='number' and (i.attributes->'prize_pool'->>'amount')::numeric>0) or (coalesce(i.attributes->>'prize_description','')<>'' and lower(i.attributes->>'prize_description') not like '%announced%'))))
), ranked as (
 select *,row_number() over(partition by group_key order by (attributes ? 'prize_pool') desc,length((i).summary) desc,last_seen_at desc,id) as rn from eligible
)
select (i).* from ranked where rn=1
order by case when kind='event' then starts_on when kind='funding' then deadline else null end asc nulls last,case when kind in ('model','release') then attributes->>'published_on' else null end desc nulls last,case when kind='event' then null else last_seen_at end desc nulls last,id
limit least(greatest(coalesce(p_limit,30),1),100) offset least(greatest(coalesce(p_offset,0),0),10000)
$$;
revoke all on function public.search_intelligence_v2(text,text,text,integer,integer,text,boolean) from public;
grant execute on function public.search_intelligence_v2(text,text,text,integer,integer,text,boolean) to anon,authenticated,service_role;
create or replace function public.search_intelligence(p_kind text default null,p_region text default null,p_query text default '',p_limit integer default 30,p_offset integer default 0)
returns setof public.intelligence_items language sql stable security invoker set search_path='' as $$
select * from public.search_intelligence_v2(p_kind,p_region,p_query,p_limit,p_offset,null,false)
$$;
-- Restricted operational source health: no user data and no public access.
create or replace function public.intelligence_source_health()
returns table(source_id text,source_name text,mode text,enabled boolean,last_success_at timestamptz,next_attempt_at timestamptz,last_run_at timestamptz,last_run_status text,last_error text,current_events bigint,health text)
language sql stable security invoker set search_path='' as $$
select s.id,s.name,s.mode,s.enabled,s.last_success_at,s.next_attempt_at,r.captured_at,r.status,r.error_code,
(select count(*) from public.intelligence_items i where i.source_id=s.id and i.kind='event' and i.status='active' and i.ends_on>=current_date and i.last_seen_at>now()-interval '35 days'),
case when not s.enabled then 'disabled' when s.mode='editorial' and (s.last_success_at is null or s.last_success_at<now()-interval '28 days') then 'editorial_review_due' when s.mode='editorial' then 'editorial' when r.status='failed' then 'failed' when s.last_success_at is null then 'never_verified' when s.last_success_at<now()-interval '3 days' then 'stale' else 'healthy' end
from public.intelligence_sources s left join lateral(select captured_at,status,error_code from public.intelligence_runs where intelligence_runs.source_id=s.id order by captured_at desc limit 1) r on true
$$;
revoke all on function public.intelligence_source_health() from public,anon,authenticated;
grant execute on function public.intelligence_source_health() to service_role;
