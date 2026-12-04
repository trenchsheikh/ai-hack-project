-- Event-only search with price and same-currency prize filters. Existing visibility policies unchanged.
create or replace function public.search_events_dashboard(p_query text default '',p_region text default '',p_format text default '',p_ticket text default '',p_category text default '',p_prize text default '',p_currency text default 'USD',p_min numeric default 0,p_sort text default 'prizes',p_offset integer default 0,p_limit integer default 30)
returns jsonb language sql stable security invoker set search_path='' as $$
with base as (
 select i, i.id,i.starts_on,i.last_seen_at,i.attributes,
 lower(coalesce(i.attributes->>'category','')||' '||i.title) as category,
 lower(coalesce(i.attributes->>'price','')) as price,
 case when jsonb_typeof(i.attributes->'prize_pool'->'amount')='number' then (i.attributes->'prize_pool'->>'amount')::numeric
 when coalesce(i.attributes->>'prize_description','') ~ '^[$£€][0-9,]+([.][0-9]+)?$' then regexp_replace(i.attributes->>'prize_description','[^0-9.]','','g')::numeric else null end as amount,
 case when jsonb_typeof(i.attributes->'prize_pool'->'amount')='number' then i.attributes->'prize_pool'->>'currency'
 when left(i.attributes->>'prize_description',1)='$' then 'USD' when left(i.attributes->>'prize_description',1)='£' then 'GBP' when left(i.attributes->>'prize_description',1)='€' then 'EUR' end as currency,
 concat_ws('|',regexp_replace(lower(i.title),'[^a-z0-9]+','','g'),i.starts_on::text,i.region,regexp_replace(lower(coalesce(i.location,'')),'[^a-z0-9]+','','g')) as group_key
 from public.intelligence_items i where i.kind='event' and i.status='active'
 and (p_region='' or i.region in (p_region,'UK_US','GLOBAL'))
 and (p_query='' or position(lower(left(p_query,160)) in lower(i.title||' '||i.summary||' '||coalesce(i.location,'')||' '||coalesce(i.attributes->>'organiser','')||' '||coalesce(i.attributes->>'category','')))>0 or to_tsvector('english',i.title||' '||i.summary||' '||coalesce(i.location,'')) @@ websearch_to_tsquery('english',left(p_query,160)))
 and (p_format='' or case when lower(coalesce(i.attributes->>'format','')) ~ 'hybrid|online option' or lower(coalesce(i.location,'')) like '%& online%' then 'hybrid' when lower(coalesce(i.attributes->>'format','')) ~ 'online|virtual' or lower(coalesce(i.location,''))='online' then 'online' when lower(coalesce(i.attributes->>'format','')) ~ 'in.person' then 'in-person' else 'unknown' end=p_format)
), classified as (
 select b.*,category ~ 'hackathon|hack day|hackday' as hackathon,
 (coalesce(amount,0)>0 or (coalesce(attributes->>'prize_description','')<>'' and lower(attributes->>'prize_description') !~ 'announced|no prize|not specified|tbd|unknown')) as has_prize,
 case when price ~ '^free($|[ (])' then 'free' when price ~ '^(pay to attend|paid|usd [1-9]|gbp [1-9]|eur [1-9]|cad [1-9]|aud [1-9]|inr [1-9]|[$£€][1-9])' then 'paid' else 'unknown' end as ticket
 from base b
), eligible as (
 select *,row_number() over(partition by group_key order by (amount is not null) desc,has_prize desc,(attributes->>'registration_status'='open') desc nulls last,last_seen_at desc,id) as rn
 from classified where (p_ticket='' or ticket=p_ticket)
 and (p_category='' or (p_category='hackathon' and hackathon) or (p_category='conference' and category ~ 'conference|summit|forum') or (p_category='workshop' and category ~ 'workshop|bootcamp|training') or (p_category='meetup' and category ~ 'meetup|networking'))
 and (p_prize='' or (p_prize='yes' and has_prize) or (p_prize='amount' and amount>0 and currency=p_currency and amount>=greatest(p_min,0)))
), page as (
 select * from eligible where rn=1 order by
 case when p_sort='prizes' then case when hackathon and has_prize then 0 when has_prize then 1 when hackathon then 2 else 3 end end,
 case when p_sort='largest' and currency=p_currency then amount end desc nulls last,
 starts_on asc nulls last,last_seen_at desc,id
 limit least(greatest(coalesce(p_limit,30),1),100) offset least(greatest(coalesce(p_offset,0),0),10000)
)
select jsonb_build_object('total',(select count(*) from eligible where rn=1),'items',coalesce((select jsonb_agg(to_jsonb(i)) from page),'[]'::jsonb));
$$;
revoke all on function public.search_events_dashboard(text,text,text,text,text,text,text,numeric,text,integer,integer) from public;
grant execute on function public.search_events_dashboard(text,text,text,text,text,text,text,numeric,text,integer,integer) to anon,authenticated,service_role;
