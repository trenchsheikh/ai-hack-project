create or replace function public.event_country_codes(r text,a jsonb,l text) returns text[] language sql immutable security invoker set search_path='' as $$
 select case when r='UK_US' then array['GB','US'] when r='GLOBAL' then '{}'::text[]
 when upper(coalesce(a->>'country_code','')) ~ '^[A-Z]{2}$' then array[case upper(a->>'country_code') when 'UK' then 'GB' else upper(a->>'country_code') end]
 when r='UK' then array['GB'] when r='US' then array['US']
 else coalesce((select array[m.code] from (values ('CM','cameroon'),('CZ','czechia|czech republic'),('PL','poland'),('SG','singapore'),('KH','cambodia'),('CY','cyprus'),('GH','ghana'),('KZ','kazakhstan'),('MO','macao|macau'),('MR','mauritania'),('RU','russia'),('TN','tunisia'),('UY','uruguay')) m(code,names) where lower(coalesce(a->>'country_name','')) ~ ('^('||m.names||')$') or lower(btrim(coalesce(l,''))) ~ ('(^|, )('||m.names||')( & online)?$') limit 1),'{}'::text[]) end;
$$;
grant execute on function public.event_country_codes(text,jsonb,text) to anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.search_events_dashboard(p_query text DEFAULT ''::text, p_region text DEFAULT ''::text, p_format text DEFAULT ''::text, p_ticket text DEFAULT ''::text, p_category text DEFAULT ''::text, p_prize text DEFAULT ''::text, p_currency text DEFAULT 'USD'::text, p_min numeric DEFAULT 0, p_sort text DEFAULT 'prizes'::text, p_offset integer DEFAULT 0, p_limit integer DEFAULT 30)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
with geography as (
 select code,count(*)::int as count from public.intelligence_items i cross join lateral unnest(public.event_country_codes(i.region,i.attributes,i.location)) code where i.kind='event' and i.status='active' group by code
), base as (
 select i, i.id,i.starts_on,i.last_seen_at,i.attributes,
 lower(coalesce(i.attributes->>'category','')||' '||i.title) as category,
 lower(coalesce(i.attributes->>'price','')) as price,
 case when jsonb_typeof(i.attributes->'prize_pool'->'amount')='number' then (i.attributes->'prize_pool'->>'amount')::numeric
 when coalesce(i.attributes->>'prize_description','') ~ '^[$£€][0-9,]+([.][0-9]+)?$' then regexp_replace(i.attributes->>'prize_description','[^0-9.]','','g')::numeric else null end as amount,
 case when jsonb_typeof(i.attributes->'prize_pool'->'amount')='number' then i.attributes->'prize_pool'->>'currency'
 when left(i.attributes->>'prize_description',1)='$' then 'USD' when left(i.attributes->>'prize_description',1)='£' then 'GBP' when left(i.attributes->>'prize_description',1)='€' then 'EUR' end as currency,
 concat_ws('|',regexp_replace(regexp_replace(lower(i.title),'[[:space:][:punct:]]+20[0-9]{2}
 from public.intelligence_items i where i.kind='event' and i.status='active'
 and (p_region='' or (p_region='GLOBAL' and i.region='GLOBAL') or (p_region='INTERNATIONAL' and i.region='INTERNATIONAL') or (case when p_region='UK' then 'GB' else p_region end)=any(public.event_country_codes(i.region,i.attributes,i.location)))
 and (p_query='' or position(lower(left(p_query,160)) in lower(i.title||' '||i.summary||' '||coalesce(i.location,'')||' '||coalesce(i.attributes->>'organiser','')||' '||coalesce(i.attributes->>'category','')))>0 or to_tsvector('english',i.title||' '||i.summary||' '||coalesce(i.location,'')) @@ websearch_to_tsquery('english',left(p_query,160)))
 and (p_format='' or case when lower(coalesce(i.attributes->>'format','')) ~ 'hybrid|online option' or lower(coalesce(i.location,'')) like '%& online%' then 'hybrid' when lower(coalesce(i.attributes->>'format','')) ~ 'online|virtual' or lower(coalesce(i.location,''))='online' then 'online' when lower(coalesce(i.attributes->>'format','')) ~ 'in.person' then 'in-person' else 'unknown' end=p_format)
), classified as (
 select b.*,category ~ 'hackathon|hack day|hackday' as hackathon,
 (coalesce(amount,0)>0 or (coalesce(attributes->>'prize_description','')<>'' and lower(attributes->>'prize_description') !~ 'announced|no prize|not specified|tbd|unknown')) as has_prize,
 case when price ~ '^free($|[ (])' then 'free' when price ~ '^(pay to attend|paid|usd [1-9]|gbp [1-9]|eur [1-9]|cad [1-9]|aud [1-9]|inr [1-9]|[$£€][1-9])' then 'paid' else 'unknown' end as ticket
 from base b
), canonical as (
 select *,row_number() over(partition by url_key order by (amount is not null) desc,has_prize desc,(attributes->>'registration_status'='open') desc nulls last,last_seen_at desc,id) as url_rank
 from classified
), eligible as (
 select *,row_number() over(partition by group_key order by (amount is not null) desc,has_prize desc,(attributes->>'registration_status'='open') desc nulls last,last_seen_at desc,id) as rn
 from canonical where url_rank=1 and (p_ticket='' or ticket=p_ticket)
 and (p_category='' or (p_category='hackathon' and hackathon) or (p_category='conference' and category ~ 'conference|summit|forum') or (p_category='workshop' and category ~ 'workshop|bootcamp|training') or (p_category='meetup' and category ~ 'meetup|networking'))
 and (p_prize='' or (p_prize='yes' and has_prize) or (p_prize='amount' and amount>0 and currency=p_currency and amount>=greatest(p_min,0)))
), page as (
 select * from eligible where rn=1 order by
 case when p_sort='prizes' then case when hackathon and has_prize then 0 when has_prize then 1 when hackathon then 2 else 3 end end,
 case when p_sort='largest' and currency=p_currency then amount end desc nulls last,
 starts_on asc nulls last,last_seen_at desc,id
 limit least(greatest(coalesce(p_limit,30),1),100) offset least(greatest(coalesce(p_offset,0),0),10000)
)
select jsonb_build_object('countries',coalesce((select jsonb_agg(jsonb_build_object('code',code,'count',count) order by code) from geography),'[]'::jsonb),'total',(select count(*) from eligible where rn=1),'items',coalesce((select jsonb_agg(to_jsonb(i)) from page),'[]'::jsonb));
$function$
,''),'[^a-z0-9]+','','g'),to_char(i.starts_on,'YYYY-MM'),array_to_string(public.event_country_codes(i.region,i.attributes,i.location),','),case when i.region='GLOBAL' then 'online' else regexp_replace(lower(split_part(coalesce(i.location,''),',',1)),'[^a-z0-9]+','','g') end) as group_key,
 case when i.source_url ~* '^https://[^/]+\.devpost\.com/?([?#].*)?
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
$function$
 or i.source_url ~* '^https://(www\.)?(luma\.com|lu\.ma)/[^/?#]+' then regexp_replace(lower(split_part(split_part(i.source_url,'?',1),'#',1)),'/+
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
$function$
,'') else i.id::text end as url_key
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
$function$
