-- Non-destructive deduplication: only identical title/date/region/location or identical event URL/date/region/location.
-- Never delete originals or invalidate saved item IDs.
create or replace function public.search_intelligence_v2(p_kind text default null,p_region text default null,p_query text default '',p_limit integer default 30,p_offset integer default 0,p_format text default null,p_prizes boolean default false)
returns setof public.intelligence_items language sql stable security invoker set search_path='' as $$
with eligible as (
 select i, i.id, i.kind,i.starts_on,i.deadline,i.last_seen_at,i.attributes,
 case when i.kind='event' then concat_ws('|',regexp_replace(lower(i.title),'[^a-z0-9]+','','g'),i.starts_on::text,i.region,case when i.region='GLOBAL' and (coalesce(i.location,'')='' or lower(i.location)~'^(online|virtual|remote)$' or lower(coalesce(i.attributes->>'format',''))~'^(online|virtual)$') then 'online' else regexp_replace(lower(split_part(coalesce(i.location,''),',',1)),'[^a-z0-9]+','','g') end,case when i.region='INTERNATIONAL' then coalesce(i.attributes->>'country_code',i.attributes->>'country','') else '' end) else i.id::text end as group_key
 from public.intelligence_items i
 where i.status='active' and (i.ends_on is null or i.ends_on>=current_date)
 and (i.kind<>'event' or (i.last_seen_at>now()-interval '35 days' and coalesce(i.attributes->>'event_status','') not in ('cancelled','canceled','postponed')))
 and (p_kind is null or i.kind=p_kind)
 and (p_region is null or (p_region in ('UK','US') and i.region in (p_region,'UK_US','GLOBAL')) or (p_region not in ('UK','US') and i.region=p_region))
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
