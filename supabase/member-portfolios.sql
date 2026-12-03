create table if not exists public.member_portfolios (
 clerk_user_id text primary key references public.profiles(clerk_user_id) on delete cascade,
 content jsonb not null default '{}'::jsonb check(jsonb_typeof(content)='object' and octet_length(content::text)<=400000),
 updated_at timestamptz not null default now()
);
alter table public.member_portfolios enable row level security;
revoke all on public.member_portfolios from public,anon,authenticated;
grant select,insert,update on public.member_portfolios to authenticated;
grant all on public.member_portfolios to service_role;
create policy portfolio_owner_select on public.member_portfolios for select to authenticated using ((select auth.jwt()->>'sub')=clerk_user_id);
create policy portfolio_owner_insert on public.member_portfolios for insert to authenticated with check ((select auth.jwt()->>'sub')=clerk_user_id);
create policy portfolio_owner_update on public.member_portfolios for update to authenticated using ((select auth.jwt()->>'sub')=clerk_user_id) with check ((select auth.jwt()->>'sub')=clerk_user_id);
