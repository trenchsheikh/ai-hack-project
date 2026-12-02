-- Agent workspace: additive, service-only privileged bridge. No live member or enterprise grants are seeded.
begin;
alter table public.profiles add column agent_access_enabled boolean not null default false;
grant update(agent_access_enabled) on public.profiles to authenticated;
create function public.stamp_profile_revision() returns trigger language plpgsql security invoker set search_path='' as $$
begin new.updated_at=clock_timestamp(); return new; end $$;
revoke all on function public.stamp_profile_revision() from public,anon,authenticated;
create trigger stamp_profile_revision before insert or update on public.profiles for each row execute function public.stamp_profile_revision();

create table public.events (
 id uuid primary key default gen_random_uuid(), title text not null check(length(title) between 2 and 160),
 summary text not null check(length(summary) between 1 and 3000),
 starts_at timestamptz not null, ends_at timestamptz check(ends_at is null or ends_at>=starts_at),
 format text not null check(format in ('In person','Online','Hybrid')),
 location text not null check(length(location) between 1 and 200),
 registration_url text check(registration_url is null or (length(registration_url)<=1000 and registration_url ~ '^https://[^[:space:]]+$')),
 status text not null default 'draft' check(status in ('draft','published','cancelled')),
 audience text not null default 'live' check(audience in ('pilot','live')),
 created_at timestamptz not null default now()
);
alter table public.events enable row level security;
revoke all on public.events from public,anon,authenticated;
grant select on public.events to anon,authenticated;
grant all on public.events to service_role;
create policy public_live_events on public.events for select to anon,authenticated using(audience='live' and status='published');
create policy member_pilot_events on public.events for select to authenticated using(audience='pilot' and status='published' and (select public.member_access_kind())='pilot');
create index events_audience_start on public.events(audience,status,starts_at);

create table public.member_agent_proposals(
 id uuid primary key default gen_random_uuid(), clerk_user_id text not null references public.profiles(clerk_user_id) on delete cascade,
 client_id text not null check(length(client_id) between 1 and 1000),
 issuer text not null, access_kind text not null check(access_kind in ('live','pilot')),
 action text not null check(action in ('profile','apply','withdraw')),
 changes jsonb not null, expected_revision timestamptz, expires_at timestamptz not null default (now()+interval '10 minutes'),
 consumed_at timestamptz
);
create table public.member_agent_usage(
 clerk_user_id text primary key references public.profiles(clerk_user_id) on delete cascade,
 window_start timestamptz not null default now(), requests integer not null default 0
);
create table public.member_agent_audit(
 id bigint generated always as identity primary key,
 clerk_user_id text not null references public.profiles(clerk_user_id) on delete cascade,
 client_id text not null, action text not null check(action in ('profile','apply','withdraw')), created_at timestamptz not null default now()
);
create table public.enterprise_oauth_members(
 clerk_user_id text not null, issuer text not null, enterprise_id uuid not null references public.enterprise_access(id) on delete cascade,
 enabled boolean not null default false, primary key(clerk_user_id,issuer)
);
alter table public.member_agent_proposals enable row level security;
alter table public.member_agent_usage enable row level security;
alter table public.member_agent_audit enable row level security;
alter table public.enterprise_oauth_members enable row level security;
revoke all on public.member_agent_proposals,public.member_agent_usage,public.member_agent_audit,public.enterprise_oauth_members from public,anon,authenticated;
grant all on public.member_agent_proposals,public.member_agent_usage,public.member_agent_audit,public.enterprise_oauth_members to service_role;
grant usage,select on sequence public.member_agent_audit_id_seq to service_role;
create index member_agent_proposal_expiry on public.member_agent_proposals(expires_at);

-- Only the trusted server may pass the OAuth-verified subject, issuer and client ID.
-- The assistant never supplies those fields; no generic service-role query is exposed.
create function public.member_agent_action(p_user text,p_issuer text,p_client text,p_kind text,p_action text,p_args jsonb default '{}'::jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare pr public.profiles%rowtype; proposal public.member_agent_proposals%rowtype;
 op public.opportunities%rowtype; ap public.applications%rowtype; access_type text; used integer; result jsonb; c jsonb; target uuid; rev timestamptz;
begin
 if p_user is null or p_client is null or length(p_client) not between 1 and 1000 or p_kind not in ('live','pilot') then return jsonb_build_object('error','invalid_identity'); end if;
 select case when exists(select 1 from public.member_invites where clerk_user_id=p_user and issuer=p_issuer and enabled) then 'pilot' when exists(select 1 from public.member_issuers where issuer=p_issuer and enabled) then 'live' else null end into access_type;
 if access_type is distinct from p_kind then return jsonb_build_object('error','not_authorised'); end if;
 select * into pr from public.profiles where clerk_user_id=p_user and access_kind=p_kind and adult_confirmed for update;
 if not found or not pr.agent_access_enabled then return jsonb_build_object('error','profile_not_connected','message','Complete your profile and enable agent access in Sophia.'); end if;
 insert into public.member_agent_usage(clerk_user_id,requests) values(p_user,1)
 on conflict(clerk_user_id) do update set requests=case when member_agent_usage.window_start<now()-interval '1 hour' then 1 else member_agent_usage.requests+1 end,
 window_start=case when member_agent_usage.window_start<now()-interval '1 hour' then now() else member_agent_usage.window_start end
 where member_agent_usage.requests<60 or member_agent_usage.window_start<now()-interval '1 hour' returning requests into used;
 if used is null then return jsonb_build_object('error','rate_limited'); end if;
 if p_action='profile' then
  return jsonb_build_object('kind','profile','display_name',pr.display_name,'stage',pr.stage,'experience',pr.experience,'skills',pr.skills,'interests',pr.interests,'discoverable',pr.discoverable,'revision',pr.updated_at);
 elsif p_action='opportunities' then
  select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) into result from (select id,title,summary,category,compensation,location from public.opportunities where status='published' and audience=p_kind order by created_at desc limit 100)x;
  return jsonb_build_object('kind','opportunities','opportunities',result);
 elsif p_action='applications' then
  select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) into result from (select id,opportunity_id,opportunity_title,status,created_at from public.applications where clerk_user_id=p_user order by created_at desc limit 100)x;
  return jsonb_build_object('kind','applications','applications',result);
 elsif p_action='events' then
  select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) into result from (select id,title,summary,starts_at,ends_at,format,location,registration_url from public.events where status='published' and audience=p_kind and coalesce(ends_at,starts_at)>=now() order by starts_at limit 100)x;
  return jsonb_build_object('kind','events','events',result);
 elsif p_action='prepare_profile' then
  if jsonb_typeof(p_args) is distinct from 'object' or p_args='{}'::jsonb or exists(select 1 from jsonb_object_keys(p_args) k where k not in ('display_name','stage','experience','skills','interests')) then return jsonb_build_object('error','invalid_changes'); end if;
  -- Validate shape before extracting values; table constraints revalidate the final mutation.
  if exists(select 1 from jsonb_each(p_args) e where (e.key in ('display_name','stage','experience') and jsonb_typeof(e.value)<>'string') or (e.key in ('skills','interests') and jsonb_typeof(e.value)<>'array')) then return jsonb_build_object('error','invalid_changes'); end if;
  if (p_args ? 'display_name' and (length(btrim(p_args->>'display_name')) not between 2 and 80))
   or (p_args ? 'stage' and (p_args->>'stage') not in ('Student','Early career','Experienced professional','Independent builder','Other'))
   or (p_args ? 'experience' and (p_args->>'experience') not in ('New to AI','Occasional AI use','Regular AI use','Advanced AI use'))
   or (p_args ? 'skills' and (jsonb_array_length(p_args->'skills') not between 1 and 6 or not (array(select jsonb_array_elements_text(p_args->'skills')) <@ array['AI product testing','Research','Writing','Design','Software development','Data analysis','Education','Creative media','Communication','Problem solving']::text[])))
   or (p_args ? 'interests' and (jsonb_array_length(p_args->'interests') not between 1 and 4 or not (array(select jsonb_array_elements_text(p_args->'interests')) <@ array['Product testing','Research studies','Real-world challenges','Career opportunities']::text[])))
  then return jsonb_build_object('error','invalid_changes'); end if;
  insert into public.member_agent_proposals(clerk_user_id,client_id,issuer,access_kind,action,changes,expected_revision)
  values(p_user,p_client,p_issuer,p_kind,'profile',p_args,pr.updated_at) returning * into proposal;
  select coalesce(jsonb_object_agg(k,to_jsonb(pr)->k),'{}'::jsonb) into c from jsonb_object_keys(p_args) k;
  return jsonb_build_object('kind','proposal','action','profile','proposal_id',proposal.id,'before',c,'after',p_args,'expires_at',proposal.expires_at,'message','Review the proposed changes and ask for explicit user approval before confirming.');
 elsif p_action in ('prepare_apply','prepare_withdraw') then
  if jsonb_typeof(p_args) is distinct from 'object' or (p_args->>'id') is null or (p_args->>'id') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then return jsonb_build_object('error','invalid_id'); end if;
  target=(p_args->>'id')::uuid;
  if p_action='prepare_apply' then
   select * into op from public.opportunities where id=target and status='published' and audience=p_kind;
   if not found or exists(select 1 from public.applications where clerk_user_id=p_user and opportunity_id=target) then return jsonb_build_object('error','unavailable_or_already_applied'); end if;
   c=jsonb_build_object('id',target,'title',op.title,'compensation',op.compensation,'location',op.location);
  else
   select * into ap from public.applications where id=target and clerk_user_id=p_user and status in ('submitted','reviewing');
   if not found then return jsonb_build_object('error','application_not_withdrawable'); end if;
   c=jsonb_build_object('id',target,'title',ap.opportunity_title,'status',ap.status);
  end if;
  insert into public.member_agent_proposals(clerk_user_id,client_id,issuer,access_kind,action,changes)
  values(p_user,p_client,p_issuer,p_kind,case when p_action='prepare_apply' then 'apply' else 'withdraw' end,jsonb_build_object('id',target)) returning * into proposal;
  return jsonb_build_object('kind','proposal','action',proposal.action,'proposal_id',proposal.id,'after',c,'expires_at',proposal.expires_at,'message','Ask for explicit approval before confirming. No application change has been made.');
 elsif p_action='confirm' then
  if (p_args->>'proposal_id') is null or (p_args->>'proposal_id') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' or p_args->'confirm' is distinct from 'true'::jsonb then return jsonb_build_object('error','confirmation_required'); end if;
  select * into proposal from public.member_agent_proposals where id=(p_args->>'proposal_id')::uuid and clerk_user_id=p_user and client_id=p_client and issuer=p_issuer and access_kind=p_kind and consumed_at is null and expires_at>now() for update;
  if not found then return jsonb_build_object('error','proposal_expired_or_invalid'); end if;
  -- The server also enforces action-specific granted OAuth scopes on confirmation.
  if proposal.action is distinct from p_args->>'action' then return jsonb_build_object('error','wrong_action'); end if;
  c=proposal.changes;
  if proposal.action='profile' then
   if pr.updated_at is distinct from proposal.expected_revision then return jsonb_build_object('error','profile_changed','message','Read your profile again and prepare a new update.'); end if;
   update public.profiles set
    display_name=case when c ? 'display_name' then btrim(c->>'display_name') else pr.display_name end,
    stage=coalesce(c->>'stage',pr.stage),experience=coalesce(c->>'experience',pr.experience),
    skills=case when c ? 'skills' then array(select jsonb_array_elements_text(c->'skills')) else pr.skills end,
    interests=case when c ? 'interests' then array(select jsonb_array_elements_text(c->'interests')) else pr.interests end
   where clerk_user_id=p_user and access_kind=p_kind returning * into pr;
   result=jsonb_build_object('kind','profile','display_name',pr.display_name,'stage',pr.stage,'experience',pr.experience,'skills',pr.skills,'interests',pr.interests,'discoverable',pr.discoverable,'revision',pr.updated_at,'message','Profile updated.');
  elsif proposal.action='apply' then
   select * into op from public.opportunities where id=(c->>'id')::uuid and audience=p_kind and status='published' for share;
   if not found then return jsonb_build_object('error','opportunity_unavailable'); end if;
   insert into public.applications(clerk_user_id,opportunity_id) values(p_user,op.id) on conflict(clerk_user_id,opportunity_id) do nothing returning * into ap;
   if not found then return jsonb_build_object('error','already_applied'); end if;
   result=jsonb_build_object('kind','applications','applications',jsonb_build_array(jsonb_build_object('id',ap.id,'opportunity_id',ap.opportunity_id,'opportunity_title',ap.opportunity_title,'status',ap.status,'created_at',ap.created_at)),'message','Application submitted.');
  else
   update public.applications set status='withdrawn' where id=(c->>'id')::uuid and clerk_user_id=p_user and status in ('submitted','reviewing') returning * into ap;
   if not found then return jsonb_build_object('error','application_not_withdrawable'); end if;
   result=jsonb_build_object('kind','applications','applications',jsonb_build_array(jsonb_build_object('id',ap.id,'opportunity_title',ap.opportunity_title,'status',ap.status)),'message','Application withdrawn.');
  end if;
  update public.member_agent_proposals set consumed_at=now() where id=proposal.id;
  insert into public.member_agent_audit(clerk_user_id,client_id,action) values(p_user,p_client,proposal.action);
  return result;
 end if;
 return jsonb_build_object('error','unknown_action');
exception when check_violation or invalid_text_representation or not_null_violation then return jsonb_build_object('error','invalid_changes');
end $$;
revoke all on function public.member_agent_action(text,text,text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.member_agent_action(text,text,text,text,text,jsonb) to service_role;

create function public.enterprise_match_candidates(p_skills text[],p_token_hash text default null,p_user text default null,p_issuer text default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare account_id uuid; result jsonb;
begin
 if p_skills is null or cardinality(p_skills) not between 1 and 6 or array_position(p_skills,null) is not null or not(p_skills <@ array['AI product testing','Research','Writing','Design','Software development','Data analysis','Education','Creative media','Communication','Problem solving']::text[]) then return jsonb_build_object('error','invalid_skills'); end if;
 if p_token_hash is not null and p_user is null and p_issuer is null then
  select id into account_id from public.enterprise_access where token_hash=p_token_hash;
 elsif p_token_hash is null and p_user is not null and p_issuer is not null then
  select m.enterprise_id into account_id from public.enterprise_oauth_members m join public.member_issuers i on i.issuer=m.issuer and i.enabled where m.clerk_user_id=p_user and m.issuer=p_issuer and m.enabled;
 else return jsonb_build_object('error','invalid_identity'); end if;
 if account_id is null then return jsonb_build_object('error','not_authorised'); end if;
 update public.enterprise_access set requests=case when window_start<now()-interval '1 hour' then 1 else requests+1 end,window_start=case when window_start<now()-interval '1 hour' then now() else window_start end where id=account_id and enabled and expires_at>now() and (requests<20 or window_start<now()-interval '1 hour');
 if not found then return jsonb_build_object('error','not_authorised_or_rate_limited'); end if;
 select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) into result from (select candidate_ref,skills,experience,p_skills as matched_skills from public.profiles where access_kind='live' and adult_confirmed and discoverable and skills @> p_skills order by candidate_ref limit 10)x;
 insert into public.enterprise_access_log(enterprise_id,skill,result_count) values(account_id,array_to_string(p_skills,', '),jsonb_array_length(result));
 return jsonb_build_object('kind','candidates','candidates',result,'required_skills',p_skills,'message','Opted-in profiles with every requested self-reported skill. Unranked, limited to ten. Human review and consent-based introductions required.');
end $$;
revoke all on function public.enterprise_match_candidates(text[],text,text,text) from public,anon,authenticated;
grant execute on function public.enterprise_match_candidates(text[],text,text,text) to service_role;
commit;
