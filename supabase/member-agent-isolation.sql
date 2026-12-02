alter table public.member_agent_keys add column issuer text not null;
create or replace function public.member_agent_action(p_hash text,p_action text,p_value jsonb default '{}'::jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare k public.member_agent_keys%rowtype; p public.profiles%rowtype; data jsonb;
begin
 update public.member_agent_keys set requests=case when window_start<now()-interval '1 hour' then 1 else requests+1 end,
 window_start=case when window_start<now()-interval '1 hour' then now() else window_start end
 where token_hash=p_hash and revoked_at is null and expires_at>now() and (requests<60 or window_start<now()-interval '1 hour') returning * into k;
 if k.id is null then return jsonb_build_object('error','not_authorised_or_rate_limited'); end if;
 select * into p from public.profiles where clerk_user_id=k.clerk_user_id and access_kind='live' and adult_confirmed and exists(select 1 from public.member_issuers i where i.enabled and i.issuer=k.issuer);
 if not found then return jsonb_build_object('error','Profile unavailable'); end if;
 if p_action='get_my_profile' then
 data:=jsonb_build_object('profile',jsonb_build_object('name',p.display_name,'stage',p.stage,'experience',p.experience,'skills',p.skills,'interests',p.interests,'discoverable',p.discoverable));
 elsif p_action='update_my_profile' then
 if not k.can_edit then return jsonb_build_object('error','Read-only connection'); end if;
 if jsonb_typeof(p_value) <> 'object' or p_value='{}'::jsonb or exists(select 1 from jsonb_object_keys(p_value) as x(key) where key not in ('name','stage','experience','skills','interests')) then return jsonb_build_object('error','Invalid profile changes'); end if;
 update public.profiles set display_name=case when p_value?'name' then p_value->>'name' else display_name end,
 stage=case when p_value?'stage' then p_value->>'stage' else stage end,
 experience=case when p_value?'experience' then p_value->>'experience' else experience end,
 skills=case when p_value?'skills' then array(select jsonb_array_elements_text(p_value->'skills')) else skills end,
 interests=case when p_value?'interests' then array(select jsonb_array_elements_text(p_value->'interests')) else interests end,
 updated_at=now() where clerk_user_id=k.clerk_user_id returning * into p;
 data:=jsonb_build_object('profile',jsonb_build_object('name',p.display_name,'stage',p.stage,'experience',p.experience,'skills',p.skills,'interests',p.interests,'discoverable',p.discoverable),'updated',true);
 elsif p_action='find_opportunities' then
 select coalesce(jsonb_agg(to_jsonb(o)),'[]'::jsonb) into data from (select id,title,summary,category,compensation,location from public.opportunities where status='published' and audience='live' order by created_at desc limit 50)o;
 data:=jsonb_build_object('opportunities',data);
 elsif p_action='get_my_applications' then
 select coalesce(jsonb_agg(to_jsonb(a)),'[]'::jsonb) into data from (select a.id,o.title,a.status,a.created_at from public.applications a join public.opportunities o on o.id=a.opportunity_id where a.clerk_user_id=k.clerk_user_id order by a.created_at desc limit 50)a;
 data:=jsonb_build_object('applications',data);
 else return jsonb_build_object('error','Unsupported action'); end if;
 insert into public.member_agent_audit(key_id,action) values(k.id,p_action);
 return data;
end $$;
revoke all on function public.member_agent_action(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.member_agent_action(text,text,jsonb) to service_role;
