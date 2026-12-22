-- Server-only OAuth grants. Never store a raw code, access token or refresh token.
create table public.sophia_oauth_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text not null,
  redirect_uri text not null,
  challenge text not null,
  code_hash text unique,
  access_hash text unique,
  refresh_hash text unique,
  created_at timestamptz not null default now(),
  code_expiry timestamptz not null default (now() + interval '2 minutes'),
  access_expiry timestamptz,
  expires_at timestamptz not null default (now() + interval '30 days')
);
create index sophia_oauth_owner on public.sophia_oauth_grants(user_id);
alter table public.sophia_oauth_grants enable row level security;
revoke all on public.sophia_oauth_grants from public, anon, authenticated;
grant select,insert,update,delete on public.sophia_oauth_grants to service_role;
