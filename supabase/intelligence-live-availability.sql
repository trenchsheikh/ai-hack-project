-- Live catalogue visibility; retain all source snapshots and saved IDs.
-- Applied separately to the dedicated project before release.
alter policy public_current_intelligence on public.intelligence_items
using (
 status='active' and (ends_on is null or ends_on>=current_date)
 and (deadline is null or deadline>=current_date)
 and (kind not in ('model','release') or last_seen_at>now()-interval '7 days')
 and (kind not in ('opportunity','funding','event') or last_seen_at>now()-interval '36 hours')
 and (kind not in ('opportunity','funding') or (
   coalesce(lower(attributes->>'availability_status'),'open')='open'
   and (deadline is null or deadline>current_date)
 ))
 and (kind<>'event' or (
   starts_on>=current_date
   and lower(coalesce(attributes->>'registration_status',''))='open'
   and lower(coalesce(attributes->>'event_status','')) not in ('cancelled','canceled','postponed','sold out','closed')
   and lower(coalesce(attributes->>'link_type','')) not in ('source directory','organiser calendar','organizer calendar')
   and (deadline is null or deadline>current_date)
   and (nullif(attributes->>'registration_deadline','') is null or
     ((attributes->>'registration_deadline') ~ '^\d{4}-\d{2}-\d{2}$' and (attributes->>'registration_deadline')>current_date::text))
 ))
);
-- Backfill from captured authoritative registration evidence, not inference.
with latest as (
 select distinct on (upstream_id) upstream_id,payload,observed_at
 from public.event_source_evidence where source_id='aisafety-events'
 order by upstream_id,observed_at desc,id desc
)
update public.intelligence_items i
set attributes=i.attributes||jsonb_build_object('registration_status',case
 when e.payload->>'notYetOpen'='true' then 'not_open'
 when lower(coalesce(e.payload->>'applicationStatus',''))='open' then 'open'
 when lower(coalesce(e.payload->>'applicationStatus','')) in ('closed','sold out','waitlist') then 'closed'
 else 'unknown' end)
from latest e where i.source_id='aisafety-events' and i.external_id=e.upstream_id
and e.observed_at>=i.last_seen_at-interval '5 minutes';
-- Empty authoritative captures retire old records; incomplete captures never do.
-- Existing callers are required to mark complete only after validating full upstream response.

CREATE OR REPLACE FUNCTION public.capture_intelligence(p_source text, p_rows jsonb, p_complete boolean DEFAULT false, p_error text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare run uuid; n integer; item jsonb; item_ref uuid; source_mode text;
begin
 select mode into source_mode from public.intelligence_sources where id=p_source and enabled for update;
 if source_mode is null then raise exception 'Unknown or disabled source';end if;
 if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows)>1500 then raise exception 'Invalid batch';end if;
 n:=jsonb_array_length(p_rows);
 insert into public.intelligence_runs(source_id,status,row_count,error_code,capture_mode) values(p_source,case when p_error is null then 'success' else 'failed' end,n,left(p_error,100),source_mode) returning id into run;
 if p_error is not null then return jsonb_build_object('run_id',run,'status','failed');end if;
 for item in select value from jsonb_array_elements(p_rows) loop
 insert into public.intelligence_items(source_id,external_id,kind,region,title,summary,source_url,location,starts_on,ends_on,deadline,attributes)
 values(p_source,item->>'external_id',item->>'kind',item->>'region',item->>'title',coalesce(item->>'summary',''),item->>'source_url',item->>'location',(item->>'starts_on')::date,(item->>'ends_on')::date,(item->>'deadline')::date,coalesce(item->'attributes','{}'::jsonb))
 on conflict(source_id,external_id) do update set kind=excluded.kind,region=excluded.region,title=excluded.title,summary=excluded.summary,source_url=excluded.source_url,location=excluded.location,starts_on=excluded.starts_on,ends_on=excluded.ends_on,deadline=excluded.deadline,attributes=excluded.attributes,status='active',last_seen_at=now() returning id into item_ref;
 insert into public.intelligence_snapshots(run_id,item_id,payload) values(run,item_ref,item) on conflict(run_id,item_id) do update set payload=excluded.payload;
 end loop;
 if p_complete then update public.intelligence_items set status='retired' where source_id=p_source and status='active' and not exists(select 1 from jsonb_array_elements(p_rows) r where r->>'external_id'=intelligence_items.external_id);end if;
 update public.intelligence_sources set last_success_at=now() where id=p_source;
 return jsonb_build_object('run_id',run,'status','success','count',n);
end $function$
;
insert into public.intelligence_sources(id,name,source_url,mode) values ('stripe-jobs','Stripe careers','https://boards-api.greenhouse.io/v1/boards/stripe/jobs','automatic'),
('databricks-jobs','Databricks careers','https://boards-api.greenhouse.io/v1/boards/databricks/jobs','automatic'),
('cloudflare-jobs','Cloudflare careers','https://boards-api.greenhouse.io/v1/boards/cloudflare/jobs','automatic'),
('datadog-jobs','Datadog careers','https://boards-api.greenhouse.io/v1/boards/datadog/jobs','automatic'),
('discord-jobs','Discord careers','https://boards-api.greenhouse.io/v1/boards/discord/jobs','automatic'),
('airbnb-jobs','Airbnb careers','https://boards-api.greenhouse.io/v1/boards/airbnb/jobs','automatic'),
('gitlab-jobs','GitLab careers','https://boards-api.greenhouse.io/v1/boards/gitlab/jobs','automatic') on conflict(id) do nothing;
