create table public.readiness_requests (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 name text not null check (length(name) between 1 and 80),
 email text not null check (length(email) between 5 and 254),
 availability text not null check (length(availability) between 3 and 180),
 goal text not null check (length(goal) <= 400),
 status text not null default 'pending' check (status in ('pending','contacted','booked','closed'))
);
alter table public.readiness_requests enable row level security;
revoke all on public.readiness_requests from public, anon, authenticated;
grant select,insert,update,delete on public.readiness_requests to service_role;
create unique index readiness_one_pending on public.readiness_requests (lower(email)) where status='pending';
