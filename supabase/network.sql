-- Agent-native network: private member records and consent-based introductions.
alter table public.opportunities add column required_skills text[] not null default '{}'::text[] check(cardinality(required_skills)<=6 and required_skills <@ array['AI product testing','Research','Writing','Design','Software development','Data analysis','Education','Creative media','Communication','Problem solving']::text[]);
create table public.network_records(
 id uuid primary key default gen_random_uuid(), clerk_user_id text not null references public.profiles(clerk_user_id) on delete cascade,
 kind text not null check(kind in ('agent','intent','evidence','alert')),
 title text not null check(length(title) between 1 and 120), description text not null default '' check(length(description)<=1200),
 skills text[] not null default '{}'::text[] check(cardinality(skills)<=6 and skills <@ array['AI product testing','Research','Writing','Design','Software development','Data analysis','Education','Creative media','Communication','Problem solving']::text[]),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.network_records enable row level security;
revoke all on public.network_records from public,anon,authenticated;
grant select on public.network_records to authenticated;
grant insert(clerk_user_id,kind,title,description,skills) on public.network_records to authenticated;
grant update(title,description,skills,updated_at) on public.network_records to authenticated;
grant delete on public.network_records to authenticated;
grant all on public.network_records to service_role;
create policy own_network_read on public.network_records for select to authenticated using (clerk_user_id=(select auth.jwt()->>'sub') and exists(select 1 from public.profiles p where p.clerk_user_id=network_records.clerk_user_id));
create policy own_network_insert on public.network_records for insert to authenticated with check (clerk_user_id=(select auth.jwt()->>'sub') and exists(select 1 from public.profiles p where p.clerk_user_id=network_records.clerk_user_id));
create policy own_network_update on public.network_records for update to authenticated using (clerk_user_id=(select auth.jwt()->>'sub') and exists(select 1 from public.profiles p where p.clerk_user_id=network_records.clerk_user_id)) with check (clerk_user_id=(select auth.jwt()->>'sub') and exists(select 1 from public.profiles p where p.clerk_user_id=network_records.clerk_user_id));
create policy own_network_delete on public.network_records for delete to authenticated using (clerk_user_id=(select auth.jwt()->>'sub') and exists(select 1 from public.profiles p where p.clerk_user_id=network_records.clerk_user_id));
create index network_records_owner on public.network_records(clerk_user_id,kind);
create table public.network_introductions(
 id uuid primary key default gen_random_uuid(), enterprise_id uuid not null references public.enterprise_access(id), clerk_user_id text not null references public.profiles(clerk_user_id) on delete cascade,
 organisation text not null, purpose text not null check(length(purpose) between 10 and 600),
 status text not null default 'pending' check(status in ('pending','accepted','declined','cancelled')), created_at timestamptz not null default now(),
 unique(enterprise_id,clerk_user_id)
);
alter table public.network_introductions enable row level security;
revoke all on public.network_introductions from public,anon,authenticated;
grant select(id,organisation,purpose,status,created_at,clerk_user_id) on public.network_introductions to authenticated;
grant update(status) on public.network_introductions to authenticated;
grant all on public.network_introductions to service_role;
create policy own_introductions_read on public.network_introductions for select to authenticated using (clerk_user_id=(select auth.jwt()->>'sub') and exists(select 1 from public.profiles p where p.clerk_user_id=network_introductions.clerk_user_id));
create policy own_introductions_reply on public.network_introductions for update to authenticated using (clerk_user_id=(select auth.jwt()->>'sub') and status='pending' and exists(select 1 from public.profiles p where p.clerk_user_id=network_introductions.clerk_user_id)) with check (clerk_user_id=(select auth.jwt()->>'sub') and status in ('accepted','declined') and exists(select 1 from public.profiles p where p.clerk_user_id=network_introductions.clerk_user_id));
create index network_intro_owner on public.network_introductions(clerk_user_id);
-- Enterprises may request an introduction, not message or retrieve contact data. Shared quota with candidate search.
create function public.enterprise_request_introduction(p_hash text,p_candidate uuid,p_purpose text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare e public.enterprise_access%rowtype; owner text; ref uuid;
begin
 if p_purpose is null or length(p_purpose) not between 10 and 600 then return jsonb_build_object('error','Invalid purpose');end if;
 update public.enterprise_access set requests=case when window_start<now()-interval '1 hour' then 1 else requests+1 end,window_start=case when window_start<now()-interval '1 hour' then now() else window_start end where token_hash=p_hash and enabled and expires_at>now() and (requests<20 or window_start<now()-interval '1 hour') returning * into e;
 if e.id is null then return jsonb_build_object('error','Not authorised or rate limited');end if;
 select clerk_user_id into owner from public.profiles where candidate_ref=p_candidate and adult_confirmed and discoverable and access_kind='live';
 if owner is null then return jsonb_build_object('error','Candidate unavailable');end if;
 insert into public.network_introductions(enterprise_id,clerk_user_id,organisation,purpose) values(e.id,owner,e.label,p_purpose) on conflict do nothing returning id into ref;
 if ref is null then return jsonb_build_object('error','An introduction already exists');end if;
 insert into public.enterprise_access_log(enterprise_id,skill,result_count) values(e.id,'introduction request',1);
 return jsonb_build_object('request_id',ref,'status','pending','note','Member must explicitly accept; fhilo reviews introductions before sharing contact details.');
end $$;
revoke all on function public.enterprise_request_introduction(text,uuid,text) from public,anon,authenticated;
grant execute on function public.enterprise_request_introduction(text,uuid,text) to service_role;

create function public.member_network_action(p_hash text,p_action text,p_value jsonb default '{}'::jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare k public.member_agent_keys%rowtype; p public.profiles%rowtype; result jsonb; ref uuid; kind text;
begin
 update public.member_agent_keys set requests=case when window_start<now()-interval '1 hour' then 1 else requests+1 end,window_start=case when window_start<now()-interval '1 hour' then now() else window_start end
 where token_hash=p_hash and revoked_at is null and expires_at>now() and (requests<60 or window_start<now()-interval '1 hour') returning * into k;
 if k.id is null then return jsonb_build_object('error','Not authorised or rate limited');end if;
 select * into p from public.profiles where clerk_user_id=k.clerk_user_id and access_kind='live' and adult_confirmed and exists(select 1 from public.member_issuers i where i.enabled and i.issuer=k.issuer);
 if not found then return jsonb_build_object('error','Member unavailable');end if;
 if p_action='list_network_records' then
 select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) into result from (select id,kind,title,description,skills,created_at,updated_at from public.network_records where clerk_user_id=k.clerk_user_id order by created_at desc limit 100)r;
 result:=jsonb_build_object('records',result);
 elsif p_action='list_introductions' then
 select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) into result from (select id,organisation,purpose,status,created_at from public.network_introductions where clerk_user_id=k.clerk_user_id order by created_at desc limit 50)r;
 result:=jsonb_build_object('introductions',result);
 elsif p_action='match_my_opportunities' then
 select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) into result from (select o.id,o.title,o.summary,o.category,o.compensation,o.location,o.required_skills,array(select unnest(o.required_skills) intersect select unnest(p.skills)) as matched_skills from public.opportunities o where o.status='published' and o.audience='live' and (o.required_skills && p.skills or exists(select 1 from public.network_records n where n.clerk_user_id=k.clerk_user_id and n.kind='alert' and n.skills && o.required_skills)) order by o.created_at desc limit 20)r;
 result:=jsonb_build_object('opportunities',result,'note','Matches reflect self-reported skills and saved alerts, not a suitability score.');
 elsif p_action='save_network_record' then
 if not k.can_edit then return jsonb_build_object('error','Read-only connection');end if;
 if p_value->>'confirmation' is distinct from 'confirmed' then return jsonb_build_object('error','Confirmation required');end if;
 kind:=p_value->>'kind';
 if kind not in ('agent','intent','evidence','alert') or kind is null then return jsonb_build_object('error','Invalid kind');end if;
 if (select count(*) from public.network_records where clerk_user_id=k.clerk_user_id)>=100 then return jsonb_build_object('error','Record limit reached');end if;
 insert into public.network_records(clerk_user_id,kind,title,description,skills) values(k.clerk_user_id,kind,p_value->>'title',coalesce(p_value->>'description',''),array(select jsonb_array_elements_text(coalesce(p_value->'skills','[]'::jsonb)))) returning id into ref;
 result:=jsonb_build_object('saved',true,'id',ref,'note','Private member record; evidence is self-reported, not verified.');
 elsif p_action='respond_introduction' then
 if not k.can_edit or p_value->>'confirmation' is distinct from 'confirmed' then return jsonb_build_object('error','Edit scope and confirmation required');end if;
 if p_value->>'status' not in ('accepted','declined') or p_value->>'status' is null then return jsonb_build_object('error','Invalid response');end if;
 update public.network_introductions set status=p_value->>'status' where id=(p_value->>'id')::uuid and clerk_user_id=k.clerk_user_id and status='pending' returning id into ref;
 if ref is null then return jsonb_build_object('error','Request unavailable');end if;
 result:=jsonb_build_object('id',ref,'status',p_value->>'status','note','Acceptance requests human-reviewed follow-up; it does not disclose contact details.');
 else return jsonb_build_object('error','Unsupported action');end if;
 insert into public.member_agent_audit(key_id,action) values(k.id,p_action);
 return result;
end $$;
revoke all on function public.member_network_action(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.member_network_action(text,text,jsonb) to service_role;
