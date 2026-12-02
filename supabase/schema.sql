-- Review in a dedicated fhilo Supabase project before applying. No production migration has been run.
-- Clerk third-party auth must be enabled and its signed tokens must carry role=authenticated.
begin;
create table public.profiles (
 clerk_user_id text primary key check (length(clerk_user_id) between 1 and 255),
 candidate_ref uuid unique not null default gen_random_uuid(),
 display_name text not null check(length(display_name) between 2 and 80),
 stage text not null check(stage in ('Student','Early career','Experienced professional','Independent builder','Other')),
 experience text not null check(experience in ('New to AI','Occasional AI use','Regular AI use','Advanced AI use')),
 skills text[] not null check(cardinality(skills) between 1 and 6 and skills <@ array['AI product testing','Research','Writing','Design','Software development','Data analysis','Education','Creative media','Communication','Problem solving']::text[]),
 interests text[] not null check(cardinality(interests) between 1 and 4 and interests <@ array['Product testing','Research studies','Real-world challenges','Career opportunities']::text[]),
 adult_confirmed boolean not null check(adult_confirmed),
 discoverable boolean not null default false,
 terms_version text not null check(length(terms_version) between 1 and 40),
 updated_at timestamptz not null default now()
);
create table public.opportunities(
 id uuid primary key default gen_random_uuid(), title text not null, summary text not null,
 category text not null check(category in ('Project-based','One-time','Research study')),
 compensation text not null, location text not null, status text not null default 'draft' check(status in ('draft','published','closed')),
 created_at timestamptz not null default now()
);
create table public.applications(
 id uuid primary key default gen_random_uuid(), clerk_user_id text not null references public.profiles(clerk_user_id) on delete cascade,
 opportunity_id uuid not null references public.opportunities(id), status text not null default 'submitted' check(status in ('submitted','reviewing','accepted','declined','withdrawn')),
 created_at timestamptz not null default now(), unique(clerk_user_id,opportunity_id)
);
create table public.organisation_enquiries(
 id uuid primary key default gen_random_uuid(), name text not null, email text not null, organisation text not null, role text not null,
 service text not null, brief text not null, budget text not null, timeline text not null, created_at timestamptz not null default now()
);
create table public.enterprise_access(
 id uuid primary key default gen_random_uuid(), label text not null, token_hash text unique not null check(token_hash ~ '^[0-9a-f]{64}$'),
 enabled boolean not null default false, expires_at timestamptz not null, window_start timestamptz not null default now(), requests integer not null default 0
);
create table public.enterprise_access_log(id bigint generated always as identity primary key, enterprise_id uuid not null references public.enterprise_access(id), skill text not null, result_count integer not null, created_at timestamptz not null default now());
alter table public.profiles enable row level security;
alter table public.opportunities enable row level security;
alter table public.applications enable row level security;
alter table public.organisation_enquiries enable row level security;
alter table public.enterprise_access enable row level security;
alter table public.enterprise_access_log enable row level security;
revoke all on public.profiles,public.opportunities,public.applications,public.organisation_enquiries,public.enterprise_access,public.enterprise_access_log from public,anon,authenticated;
grant select on public.profiles to authenticated;
grant insert(clerk_user_id,display_name,stage,experience,skills,interests,adult_confirmed,discoverable,terms_version,updated_at) on public.profiles to authenticated;
grant update(clerk_user_id,display_name,stage,experience,skills,interests,adult_confirmed,discoverable,terms_version,updated_at) on public.profiles to authenticated;
create policy own_profile_read on public.profiles for select to authenticated using ((select auth.jwt()->>'sub')=clerk_user_id);
create policy own_profile_insert on public.profiles for insert to authenticated with check ((select auth.jwt()->>'sub')=clerk_user_id);
create policy own_profile_update on public.profiles for update to authenticated using ((select auth.jwt()->>'sub')=clerk_user_id) with check ((select auth.jwt()->>'sub')=clerk_user_id);
grant select on public.opportunities to authenticated;
create policy published_opportunities on public.opportunities for select to authenticated using(status='published');
grant select on public.applications to authenticated;
grant insert(clerk_user_id,opportunity_id) on public.applications to authenticated;
create policy own_applications_read on public.applications for select to authenticated using ((select auth.jwt()->>'sub')=clerk_user_id);
create policy own_applications_insert on public.applications for insert to authenticated with check ((select auth.jwt()->>'sub')=clerk_user_id and status='submitted' and exists(select 1 from public.opportunities o where o.id=opportunity_id and o.status='published'));
grant all on public.profiles,public.opportunities,public.applications,public.organisation_enquiries,public.enterprise_access,public.enterprise_access_log to service_role;
grant usage,select on sequence public.enterprise_access_log_id_seq to service_role;
create index profiles_discovery_skills on public.profiles using gin(skills) where discoverable and adult_confirmed;
create index applications_owner on public.applications(clerk_user_id);
-- Security invoker: only the server's service role can call this function.
create function public.enterprise_candidate_search(p_token_hash text,p_skill text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare account_id uuid; used integer; results jsonb;
begin
 if not p_skill=any(array['AI product testing','Research','Writing','Design','Software development','Data analysis','Education','Creative media','Communication','Problem solving']) then return jsonb_build_object('error','invalid_skill'); end if;
 update public.enterprise_access set requests=case when window_start<now()-interval '1 hour' then 1 else requests+1 end, window_start=case when window_start<now()-interval '1 hour' then now() else window_start end
 where token_hash=p_token_hash and enabled and expires_at>now() and (requests<20 or window_start<now()-interval '1 hour') returning id,requests into account_id,used;
 if account_id is null then return jsonb_build_object('error','not_authorised_or_rate_limited'); end if;
 select coalesce(jsonb_agg(to_jsonb(c)),'[]'::jsonb) into results from (select candidate_ref,skills,experience from public.profiles where adult_confirmed and discoverable and p_skill=any(skills) order by candidate_ref limit 10)c;
 insert into public.enterprise_access_log(enterprise_id,skill,result_count) values(account_id,p_skill,jsonb_array_length(results));
 return jsonb_build_object('candidates',results,'note','Self-reported skills only. No automatic ranking or hiring decisions. Request an introduction through fhilo.');
end $$;
revoke all on function public.enterprise_candidate_search(text,text) from public,anon,authenticated;
grant execute on function public.enterprise_candidate_search(text,text) to service_role;
commit;
