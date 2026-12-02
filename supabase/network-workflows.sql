create or replace function public.member_network_action(p_hash text,p_action text,p_value jsonb default '{}'::jsonb)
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

-- Build an unranked pool for complementary skills; do not assemble or select a team automatically.
create function public.enterprise_team_pool(p_hash text,p_skills text[])
returns jsonb language plpgsql security invoker set search_path='' as $$
declare e public.enterprise_access%rowtype; result jsonb;
begin
 if p_skills is null or cardinality(p_skills) not between 1 and 4 or not (p_skills <@ array['AI product testing','Research','Writing','Design','Software development','Data analysis','Education','Creative media','Communication','Problem solving']::text[]) then return jsonb_build_object('error','Invalid skills');end if;
 update public.enterprise_access set requests=case when window_start<now()-interval '1 hour' then 1 else requests+1 end,window_start=case when window_start<now()-interval '1 hour' then now() else window_start end where token_hash=p_hash and enabled and expires_at>now() and (requests<20 or window_start<now()-interval '1 hour') returning * into e;
 if e.id is null then return jsonb_build_object('error','Not authorised or rate limited');end if;
 select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) into result from (select candidate_ref,skills,experience,array(select unnest(skills) intersect select unnest(p_skills)) as matched_skills from public.profiles where adult_confirmed and discoverable and access_kind='live' and skills && p_skills order by candidate_ref limit 10)r;
 insert into public.enterprise_access_log(enterprise_id,skill,result_count) values(e.id,'team pool: '||array_to_string(p_skills,', '),jsonb_array_length(result));
 return jsonb_build_object('candidates',result,'requested_skills',to_jsonb(p_skills),'note','Unranked candidates with one or more requested self-reported skills. Human review and separate introductions are required.');
end $$;
revoke all on function public.enterprise_team_pool(text,text[]) from public,anon,authenticated;
grant execute on function public.enterprise_team_pool(text,text[]) to service_role;
