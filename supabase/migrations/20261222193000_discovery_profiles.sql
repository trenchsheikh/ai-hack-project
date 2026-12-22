create table public.discovery_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  answers jsonb not null check (jsonb_typeof(answers) = 'object' and octet_length(answers::text) <= 12000)
);
alter table public.discovery_profiles enable row level security;
revoke all on public.discovery_profiles from anon, authenticated, public;
grant select, insert, update, delete on public.discovery_profiles to authenticated;
create policy "Manage own discovery profile" on public.discovery_profiles
  for all to authenticated
  using ((select auth.jwt()->>'sub') = user_id::text)
  with check ((select auth.jwt()->>'sub') = user_id::text);
