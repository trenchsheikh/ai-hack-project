-- Editorial detail enrichment is independent of feed refreshes and preserves source attribution.
create table if not exists public.event_details (
 item_id uuid primary key references public.intelligence_items(id) on delete cascade,
 details jsonb not null check(jsonb_typeof(details)='object' and octet_length(details::text)<=24000),
 reviewed_at timestamptz not null default now()
);
alter table public.event_details enable row level security;
revoke all on public.event_details from public,anon,authenticated;
grant select on public.event_details to anon,authenticated;
grant select,insert,update,delete on public.event_details to service_role;
create policy event_details_public_read on public.event_details for select to anon,authenticated using (exists(select 1 from public.intelligence_items i where i.id=item_id and i.kind='event' and i.status='active'));
