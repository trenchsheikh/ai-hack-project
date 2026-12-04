-- MCP-specific retrieval. Existing dashboard queries and RLS remain unchanged.
create or replace function public.search_intelligence_mcp(
 p_kind text default null,p_region text default null,p_terms text[] default '{}',
 p_format text default null,p_category text default null,p_location text default null,
 p_starts_after date default null,p_ends_before date default null,p_since timestamptz default null,
 p_min_prize numeric default null,p_currency text default null,p_sort text default 'relevance',
 p_limit integer default 20,p_include_global boolean default false,p_all_releases boolean default false
) returns setof public.intelligence_items language sql stable security invoker set search_path='' as $$
with candidates as (
 select i, i.id,i.kind,i.starts_on,i.deadline,i.last_seen_at,i.first_seen_at,i.attributes,
 lower(coalesce(i.attributes->>'category','')||' '||i.title) as category,
 lower(coalesce(i.attributes->>'repository',i.source_id)) as repo,
 lower(coalesce(i.attributes->>'employer',i.source_id)) as employer,
 to_tsvector('english',i.title) as title_doc,
 to_tsvector('english',i.title||' '||i.summary||' '||coalesce(i.location,'')||' '||coalesce(i.attributes->>'category','')||' '||coalesce(i.attributes->>'skills','')||' '||coalesce(i.attributes->>'repository','')||' '||coalesce(i.attributes->>'employer','')||' '||coalesce(i.attributes->>'organiser','')) as doc,
 case when lower(coalesce(i.attributes->>'format','')) ~ 'hybrid|online option' or lower(coalesce(i.location,'')) like '%& online%' then 'hybrid'
 when lower(coalesce(i.attributes->>'format','')) ~ 'online|virtual' or lower(coalesce(i.location,'')) in ('online','virtual','remote') then 'online'
 when lower(coalesce(i.attributes->>'format','')) ~ 'in.person' then 'in_person' else 'unknown' end as format,
 case when jsonb_typeof(i.attributes->'prize_pool'->'amount')='number' then (i.attributes->'prize_pool'->>'amount')::numeric
 when coalesce(i.attributes->>'prize_description','') ~ '^[$£€][0-9,]+([.][0-9]+)?$' then regexp_replace(i.attributes->>'prize_description','[^0-9.]','','g')::numeric end as amount,
 case when jsonb_typeof(i.attributes->'prize_pool'->'amount')='number' then i.attributes->'prize_pool'->>'currency'
 when left(i.attributes->>'prize_description',1)='$' then 'USD' when left(i.attributes->>'prize_description',1)='£' then 'GBP' when left(i.attributes->>'prize_description',1)='€' then 'EUR' end as currency
 from public.intelligence_items i where i.status='active'
 and (p_kind is null or i.kind=p_kind)
 and (p_region is null or i.region=p_region or (p_region in ('UK','US') and i.region='UK_US') or (p_include_global and i.region='GLOBAL'))
 and (p_location is null or position(lower(left(p_location,100)) in lower(coalesce(i.location,'')))>0)
 and (p_starts_after is null or i.starts_on>=p_starts_after)
 and (p_ends_before is null or coalesce(i.ends_on,i.starts_on)<=p_ends_before)
 and (p_since is null or i.first_seen_at>=p_since)
 and (i.kind<>'opportunity' or coalesce(i.attributes->>'published_on','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' or i.attributes->>'published_on'>=(current_date-180)::text)
), scored as (
 select c.*,coalesce((select sum(case when title_doc @@ plainto_tsquery('english',term) then 4 when doc @@ plainto_tsquery('english',term) then 1 else 0 end) from unnest(coalesce(p_terms,'{}')) term where length(term) between 2 and 40),0) as score,
 case when kind='event' then concat_ws('|','event',regexp_replace(lower((i).title),'[^a-z0-9]+','','g'),starts_on::text,(i).region,regexp_replace(lower(split_part(coalesce((i).location,''),',',1)),'[^a-z0-9]+','','g'))
 when kind='release' and not p_all_releases then 'repo|'||repo else id::text end as group_key
 from candidates c
 where (p_format is null or format=p_format)
 and (p_category is null or (p_category='hackathon' and category ~ 'hackathon|hack day|hackday|hack-a-thon') or (p_category='conference' and category ~ 'conference|summit|forum') or (p_category='workshop' and category ~ 'workshop|bootcamp|training') or (p_category='meetup' and category ~ 'meetup|networking'))
 and (p_min_prize is null or (amount>=p_min_prize and currency=p_currency))
), grouped as (
 select *,row_number() over(partition by group_key order by case when kind='release' then attributes->>'published_on' end desc nulls last,score desc,(amount is not null) desc,last_seen_at desc,id) as rn
 from scored where cardinality(coalesce(p_terms,'{}'))=0 or score>0
), diverse as (
 select *,row_number() over(partition by employer order by score desc,attributes->>'published_on' desc nulls last,last_seen_at desc,id) as employer_rank from grouped where rn=1
)
select (i).* from diverse order by
 case when p_sort='relevance' and kind='opportunity' then employer_rank end asc nulls last,
 case when p_sort='relevance' then score end desc nulls last,
 case when p_sort='prize' then amount end desc nulls last,
 case when p_sort in ('relevance','soonest') then case when kind='event' then starts_on when kind='funding' then deadline end end asc nulls last,
 case when kind in ('release','opportunity','model') then attributes->>'published_on' end desc nulls last,
 case when p_sort='newest' then first_seen_at end desc nulls last,last_seen_at desc,id
 limit least(greatest(coalesce(p_limit,20),1),50);
$$;
revoke all on function public.search_intelligence_mcp(text,text,text[],text,text,text,date,date,timestamptz,numeric,text,text,integer,boolean,boolean) from public;
grant execute on function public.search_intelligence_mcp(text,text,text[],text,text,text,date,date,timestamptz,numeric,text,text,integer,boolean,boolean) to anon,authenticated,service_role;
