-- Applied migrations: 20261202163107 member_portal_private_pilot and 20261202163159 fix_application_policy_recursion.
-- Consolidated equivalent for a fresh project after the original schema.sql. Do not run twice on the deployed project.
begin;
create table public.member_invites(clerk_user_id text primary key check(length(clerk_user_id) between 1 and 255),issuer text not null check(issuer like 'https://%'),enabled boolean not null default true,created_at timestamptz not null default now());
create table public.member_issuers(issuer text primary key check(issuer like 'https://%'),enabled boolean not null default false);
alter table public.member_invites enable row level security;
alter table public.member_issuers enable row level security;
revoke all on public.member_invites,public.member_issuers from public,anon,authenticated;
grant select on public.member_invites,public.member_issuers to authenticated;
grant all on public.member_invites,public.member_issuers to service_role;
create policy own_invite on public.member_invites for select to authenticated using (clerk_user_id=(select auth.jwt()->>'sub') and issuer=(select auth.jwt()->>'iss'));
create policy current_issuer on public.member_issuers for select to authenticated using (issuer=(select auth.jwt()->>'iss'));
create function public.member_access_kind() returns text language sql stable security invoker set search_path='' as $$
select case when exists(select 1 from public.member_invites i where i.enabled and i.clerk_user_id=auth.jwt()->>'sub' and i.issuer=auth.jwt()->>'iss') then 'pilot' when exists(select 1 from public.member_issuers i where i.enabled and i.issuer=auth.jwt()->>'iss') then 'live' else null end
$$;
revoke all on function public.member_access_kind() from public,anon,authenticated;
grant execute on function public.member_access_kind() to authenticated,service_role;
alter table public.profiles add column access_kind text not null default 'live' check(access_kind in ('pilot','live'));
alter table public.profiles alter column access_kind set default public.member_access_kind();
alter table public.profiles add constraint pilot_profile_private check(access_kind<>'pilot' or not discoverable);
alter table public.opportunities add column audience text not null default 'live' check(audience in ('pilot','live'));
drop policy own_profile_read on public.profiles;
drop policy own_profile_insert on public.profiles;
drop policy own_profile_update on public.profiles;
create policy own_profile_read on public.profiles for select to authenticated using ((select auth.jwt()->>'sub')=clerk_user_id and access_kind=(select public.member_access_kind()));
create policy own_profile_insert on public.profiles for insert to authenticated with check ((select auth.jwt()->>'sub')=clerk_user_id and access_kind=(select public.member_access_kind()));
create policy own_profile_update on public.profiles for update to authenticated using ((select auth.jwt()->>'sub')=clerk_user_id and access_kind=(select public.member_access_kind())) with check ((select auth.jwt()->>'sub')=clerk_user_id and access_kind=(select public.member_access_kind()));
drop policy own_applications_read on public.applications;
drop policy own_applications_insert on public.applications;
create policy own_applications_read on public.applications for select to authenticated using ((select auth.jwt()->>'sub')=clerk_user_id and exists(select 1 from public.profiles p where p.clerk_user_id=applications.clerk_user_id));
drop policy published_opportunities on public.opportunities;
create policy member_opportunities_read on public.opportunities for select to authenticated using (audience=(select public.member_access_kind()) and status='published');
create policy own_applications_insert on public.applications for insert to authenticated with check ((select auth.jwt()->>'sub')=clerk_user_id and status='submitted' and exists(select 1 from public.profiles p where p.clerk_user_id=applications.clerk_user_id) and exists(select 1 from public.opportunities o where o.id=opportunity_id and o.status='published'));
grant update(status) on public.applications to authenticated;
create policy own_application_withdraw on public.applications for update to authenticated using ((select auth.jwt()->>'sub')=clerk_user_id and status in ('submitted','reviewing') and exists(select 1 from public.profiles p where p.clerk_user_id=applications.clerk_user_id)) with check ((select auth.jwt()->>'sub')=clerk_user_id and status='withdrawn' and exists(select 1 from public.profiles p where p.clerk_user_id=applications.clerk_user_id));
create index opportunities_audience_status on public.opportunities(audience,status,created_at desc);
create index applications_opportunity on public.applications(opportunity_id);
create or replace function public.enterprise_candidate_search(p_token_hash text,p_skill text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare account_id uuid; used integer; results jsonb;
begin
 if not p_skill=any(array['AI product testing','Research','Writing','Design','Software development','Data analysis','Education','Creative media','Communication','Problem solving']) then return jsonb_build_object('error','invalid_skill'); end if;
 update public.enterprise_access set requests=case when window_start<now()-interval '1 hour' then 1 else requests+1 end, window_start=case when window_start<now()-interval '1 hour' then now() else window_start end
 where token_hash=p_token_hash and enabled and expires_at>now() and (requests<20 or window_start<now()-interval '1 hour') returning id,requests into account_id,used;
 if account_id is null then return jsonb_build_object('error','not_authorised_or_rate_limited'); end if;
 select coalesce(jsonb_agg(to_jsonb(c)),'[]'::jsonb) into results from (select candidate_ref,skills,experience from public.profiles where access_kind='live' and adult_confirmed and discoverable and p_skill=any(skills) order by candidate_ref limit 10)c;
 insert into public.enterprise_access_log(enterprise_id,skill,result_count) values(account_id,p_skill,jsonb_array_length(results));
 return jsonb_build_object('candidates',results,'note','Self-reported skills only. No automatic ranking or hiring decisions. Request an introduction through fhilo.');
end $$;
revoke all on function public.enterprise_candidate_search(text,text) from public,anon,authenticated;
grant execute on function public.enterprise_candidate_search(text,text) to service_role;
alter table public.applications add column opportunity_title text not null default '';
update public.applications a set opportunity_title=o.title from public.opportunities o where o.id=a.opportunity_id;
create function public.capture_application_title() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 select title into new.opportunity_title from public.opportunities where id=new.opportunity_id and status='published';
 if new.opportunity_title is null then raise insufficient_privilege using message='Opportunity is not available'; end if;
 return new;
end $$;
revoke all on function public.capture_application_title() from public,anon,authenticated;
create trigger capture_application_title before insert on public.applications for each row execute function public.capture_application_title();
commit;
