-- Restore broad upcoming-event discovery without labelling unknown registration as open.
alter policy public_current_intelligence on public.intelligence_items using (
 status='active' and (ends_on is null or ends_on>=current_date)
 and (deadline is null or deadline>=current_date)
 and (kind not in ('model','release') or last_seen_at>now()-interval '7 days')
 and (kind not in ('opportunity','funding') or (
   last_seen_at>now()-interval '36 hours'
   and coalesce(lower(attributes->>'availability_status'),'open')='open'
   and (deadline is null or deadline>current_date)
 ))
 and (kind<>'event' or (
   last_seen_at>now()-interval '35 days'
   and coalesce(ends_on,starts_on)>=current_date
   and lower(coalesce(attributes->>'registration_status','')) not in ('closed','sold out','sold_out','waitlist','waitlisted','not_open','cancelled','canceled','postponed')
   and lower(coalesce(attributes->>'event_status','')) not in ('cancelled','canceled','postponed','sold out','sold_out','closed')
   and (nullif(attributes->>'registration_deadline','') is null or
     (attributes->>'registration_deadline') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' or
     (attributes->>'registration_deadline')>=current_date::text)
 ))
);
