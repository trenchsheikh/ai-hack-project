-- Public forms: service-role only; never expose subscriber addresses to anonymous clients.
create table public.community_subscribers (
 email text primary key check(length(email) between 5 and 254 and email=lower(btrim(email)) and email ~ '^[^[:space:]@<>]+@[^[:space:]@<>]+\.[^[:space:]@<>]+$'),
 source text not null check(source in ('sophia','website')),
 consent_version text not null check(consent_version='2026-12-community-v1'),
 consented_at timestamptz not null default now(),
 withdrawn_at timestamptz
);
alter table public.community_subscribers enable row level security;
revoke all on public.community_subscribers from public,anon,authenticated;
grant select,insert,update on public.community_subscribers to service_role;
create table public.public_form_limits (
 bucket text not null, window_start timestamptz not null, attempts integer not null check(attempts>0),
 primary key(bucket,window_start)
);
alter table public.public_form_limits enable row level security;
revoke all on public.public_form_limits from public,anon,authenticated;
grant select,insert,update,delete on public.public_form_limits to service_role;
create or replace function public.consume_public_form_limit(p_bucket text,p_limit integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer; w timestamptz:=date_trunc('hour',now());
begin
 if p_bucket !~ '^[a-z]+:[0-9a-f]{64}$' or p_limit not between 1 and 30 then return false; end if;
 delete from public.public_form_limits where window_start<w-interval '2 hours';
 insert into public.public_form_limits(bucket,window_start,attempts) values(p_bucket,w,1)
 on conflict(bucket,window_start) do update set attempts=public.public_form_limits.attempts+1
 where public.public_form_limits.attempts<p_limit returning attempts into n;
 return n is not null;
end;$$;
revoke all on function public.consume_public_form_limit(text,integer) from public,anon,authenticated;
grant execute on function public.consume_public_form_limit(text,integer) to service_role;
create table public.community_privacy_requests (
 id uuid primary key default gen_random_uuid(),
 email text not null check(length(email) between 5 and 254),
 kind text not null check(kind in ('unsubscribe','access','correction','deletion','other')),
 created_at timestamptz not null default now(),
 resolved_at timestamptz
);
alter table public.community_privacy_requests enable row level security;
revoke all on public.community_privacy_requests from public,anon,authenticated;
grant select,insert,update on public.community_privacy_requests to service_role;
