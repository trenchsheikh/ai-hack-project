create table public.network_alerts(
 id uuid primary key default gen_random_uuid(), clerk_user_id text not null references public.profiles(clerk_user_id) on delete cascade,
 record_id uuid not null references public.network_records(id) on delete cascade, opportunity_id uuid not null references public.opportunities(id) on delete cascade,
 created_at timestamptz not null default now(),read_at timestamptz,unique(record_id,opportunity_id)
);
alter table public.network_alerts enable row level security;
revoke all on public.network_alerts from public,anon,authenticated;
grant select on public.network_alerts to authenticated;
grant update(read_at) on public.network_alerts to authenticated;
grant all on public.network_alerts to service_role;
create policy own_alerts_read on public.network_alerts for select to authenticated using (clerk_user_id=(select auth.jwt()->>'sub') and exists(select 1 from public.profiles p where p.clerk_user_id=network_alerts.clerk_user_id) and exists(select 1 from public.opportunities o where o.id=network_alerts.opportunity_id));
create policy own_alerts_update on public.network_alerts for update to authenticated using (clerk_user_id=(select auth.jwt()->>'sub') and exists(select 1 from public.profiles p where p.clerk_user_id=network_alerts.clerk_user_id) and exists(select 1 from public.opportunities o where o.id=network_alerts.opportunity_id)) with check (clerk_user_id=(select auth.jwt()->>'sub') and exists(select 1 from public.profiles p where p.clerk_user_id=network_alerts.clerk_user_id) and exists(select 1 from public.opportunities o where o.id=network_alerts.opportunity_id));
create index network_alerts_owner on public.network_alerts(clerk_user_id,created_at desc);
create schema if not exists fhilo_internal;
revoke all on schema fhilo_internal from public,anon,authenticated;
create function fhilo_internal.notify_opportunity() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.status<>'published' then return new;end if;
 insert into public.network_alerts(clerk_user_id,record_id,opportunity_id)
 select n.clerk_user_id,n.id,new.id from public.network_records n join public.profiles p on p.clerk_user_id=n.clerk_user_id where n.kind='alert' and n.skills && new.required_skills and p.access_kind=new.audience and p.adult_confirmed
 on conflict(record_id,opportunity_id) do nothing;
 return new;
end $$;
revoke all on function fhilo_internal.notify_opportunity() from public,anon,authenticated;
create trigger network_alert_on_opportunity after insert or update of status,required_skills on public.opportunities for each row execute function fhilo_internal.notify_opportunity();
create function fhilo_internal.notify_saved_alert() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.kind<>'alert' then return new;end if;
 delete from public.network_alerts a where a.record_id=new.id and not exists(select 1 from public.opportunities o where o.id=a.opportunity_id and o.required_skills && new.skills);
 insert into public.network_alerts(clerk_user_id,record_id,opportunity_id)
 select new.clerk_user_id,new.id,o.id from public.opportunities o join public.profiles p on p.clerk_user_id=new.clerk_user_id and p.access_kind=o.audience where o.status='published' and o.required_skills && new.skills and p.adult_confirmed order by o.created_at desc limit 50
 on conflict(record_id,opportunity_id) do nothing;
 return new;
end $$;
revoke all on function fhilo_internal.notify_saved_alert() from public,anon,authenticated;
create trigger network_alert_on_save after insert or update of skills on public.network_records for each row execute function fhilo_internal.notify_saved_alert();
create table public.enterprise_briefs(
 id uuid primary key default gen_random_uuid(),enterprise_id uuid not null references public.enterprise_access(id),title text not null check(length(title) between 1 and 120),summary text not null check(length(summary) between 10 and 1500),category text not null check(category in ('Project-based','One-time','Research study')),compensation text not null check(length(compensation) between 1 and 120),location text not null check(length(location) between 1 and 120),required_skills text[] not null check(cardinality(required_skills) between 1 and 6 and required_skills <@ array['AI product testing','Research','Writing','Design','Software development','Data analysis','Education','Creative media','Communication','Problem solving']::text[]),status text not null default 'pending' check(status in ('pending','approved','declined')),created_at timestamptz not null default now()
);
alter table public.enterprise_briefs enable row level security;
revoke all on public.enterprise_briefs from public,anon,authenticated;
grant all on public.enterprise_briefs to service_role;
create function public.enterprise_brief_action(p_hash text,p_action text,p_value jsonb default '{}'::jsonb) returns jsonb language plpgsql security invoker set search_path='' as $$
declare e public.enterprise_access%rowtype; ref uuid; result jsonb;
begin
 update public.enterprise_access set requests=case when window_start<now()-interval '1 hour' then 1 else requests+1 end,window_start=case when window_start<now()-interval '1 hour' then now() else window_start end where token_hash=p_hash and enabled and expires_at>now() and (requests<20 or window_start<now()-interval '1 hour') returning * into e;
 if e.id is null then return jsonb_build_object('error','Not authorised or rate limited');end if;
 if p_action='propose_opportunity' then
 if p_value->>'confirmation' is distinct from 'confirmed' then return jsonb_build_object('error','Confirmation required');end if;
 insert into public.enterprise_briefs(enterprise_id,title,summary,category,compensation,location,required_skills) values(e.id,p_value->>'title',p_value->>'summary',p_value->>'category',p_value->>'compensation',p_value->>'location',array(select jsonb_array_elements_text(p_value->'skills'))) returning id into ref;
 result:=jsonb_build_object('id',ref,'status','pending','note','Submitted for fhilo review. This is not a published opportunity or agreement to fund a project.');
 elsif p_action='list_my_briefs' then
 select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) into result from (select id,title,summary,category,compensation,location,required_skills,status,created_at from public.enterprise_briefs where enterprise_id=e.id order by created_at desc limit 50)r;
 result:=jsonb_build_object('briefs',result);
 else return jsonb_build_object('error','Unsupported action');end if;
 insert into public.enterprise_access_log(enterprise_id,skill,result_count) values(e.id,p_action,1);
 return result;
end $$;
revoke all on function public.enterprise_brief_action(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.enterprise_brief_action(text,text,jsonb) to service_role;
create or replace function public.member_network_action(p_hash text,p_action text,p_value jsonb default '{}'::jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare k public.member_agent_keys%rowtype; p public.profiles%rowtype; result jsonb; ref uuid; record_kind text;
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
 select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) into result from (select o.id,o.title,o.summary,o.category,o.compensation,o.location,o.required_skills,array(select distinct x from unnest(o.required_skills) as x where x=any(p.skills) or exists(select 1 from public.network_records n where n.clerk_user_id=k.clerk_user_id and n.kind in ('alert','intent') and x=any(n.skills))) as matched_skills from public.opportunities o where o.status='published' and o.audience='live' and (o.required_skills && p.skills or exists(select 1 from public.network_records n where n.clerk_user_id=k.clerk_user_id and n.kind in ('alert','intent') and n.skills && o.required_skills)) order by o.created_at desc limit 20)r;
 result:=jsonb_build_object('opportunities',result,'note','Matches reflect self-reported skills and saved alerts, not a suitability score.');
 elsif p_action='save_network_record' then
 if not k.can_edit then return jsonb_build_object('error','Read-only connection');end if;
 if p_value->>'confirmation' is distinct from 'confirmed' then return jsonb_build_object('error','Confirmation required');end if;
 record_kind:=p_value->>'kind';
 if record_kind not in ('agent','intent','evidence','alert') or record_kind is null then return jsonb_build_object('error','Invalid kind');end if;
 if (select count(*) from public.network_records where clerk_user_id=k.clerk_user_id)>=100 then return jsonb_build_object('error','Record limit reached');end if;
 insert into public.network_records(clerk_user_id,kind,title,description,skills) values(k.clerk_user_id,record_kind,p_value->>'title',coalesce(p_value->>'description',''),array(select jsonb_array_elements_text(coalesce(p_value->'skills','[]'::jsonb)))) returning id into ref;
 result:=jsonb_build_object('saved',true,'id',ref,'note','Private member record; evidence is self-reported, not verified.');
 elsif p_action='edit_network_record' then
 if not k.can_edit or p_value->>'confirmation' is distinct from 'confirmed' then return jsonb_build_object('error','Edit scope and confirmation required');end if;
 update public.network_records set title=p_value->>'title',description=coalesce(p_value->>'description',''),skills=array(select jsonb_array_elements_text(coalesce(p_value->'skills','[]'::jsonb))),updated_at=now() where id=(p_value->>'id')::uuid and clerk_user_id=k.clerk_user_id returning id into ref;
 if ref is null then return jsonb_build_object('error','Record unavailable');end if;
 result:=jsonb_build_object('saved',true,'id',ref);
 elsif p_action='remove_network_record' then
 if not k.can_edit or p_value->>'confirmation' is distinct from 'confirmed' then return jsonb_build_object('error','Edit scope and confirmation required');end if;
 delete from public.network_records where id=(p_value->>'id')::uuid and clerk_user_id=k.clerk_user_id returning id into ref;
 if ref is null then return jsonb_build_object('error','Record unavailable');end if;
 result:=jsonb_build_object('removed',true,'id',ref);
 elsif p_action='list_opportunity_alerts' then
 select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) into result from (select a.id,a.created_at,a.read_at,o.title,o.summary,o.category,o.location,o.compensation from public.network_alerts a join public.opportunities o on o.id=a.opportunity_id where a.clerk_user_id=k.clerk_user_id and o.status='published' and o.audience='live' order by a.created_at desc limit 50)r;
 result:=jsonb_build_object('alerts',result);
 elsif p_action='mark_alert_read' then
 if not k.can_edit or p_value->>'confirmation' is distinct from 'confirmed' then return jsonb_build_object('error','Edit scope and confirmation required');end if;
 update public.network_alerts set read_at=now() where id=(p_value->>'id')::uuid and clerk_user_id=k.clerk_user_id returning id into ref;
 if ref is null then return jsonb_build_object('error','Alert unavailable');end if;
 result:=jsonb_build_object('saved',true,'id',ref);
 elsif p_action='find_research_studies' then
 select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) into result from (select id,title,summary,category,compensation,location from public.opportunities where status='published' and audience='live' and category='Research study' order by created_at desc limit 20)r;
 result:=jsonb_build_object('opportunities',result,'note','Participation is voluntary; read the study terms before applying.');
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

