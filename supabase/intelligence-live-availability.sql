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
