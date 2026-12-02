alter table public.enterprise_briefs add column published_opportunity_id uuid unique references public.opportunities(id);
create function public.review_enterprise_brief(p_id uuid,p_decision text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare b public.enterprise_briefs%rowtype; ref uuid;
begin
 if p_decision is null or p_decision not in ('approved','declined') then return jsonb_build_object('error','Invalid decision');end if;
 select * into b from public.enterprise_briefs where id=p_id and status='pending' for update;
 if not found then return jsonb_build_object('error','Pending brief unavailable');end if;
 if p_decision='approved' then
 insert into public.opportunities(title,summary,category,compensation,location,status,audience,required_skills) values(b.title,b.summary,b.category,b.compensation,b.location,'published','live',b.required_skills) returning id into ref;
 end if;
 update public.enterprise_briefs set status=p_decision,published_opportunity_id=ref where id=p_id;
 return jsonb_build_object('status',p_decision,'opportunity_id',ref);
end $$;
revoke all on function public.review_enterprise_brief(uuid,text) from public,anon,authenticated;
grant execute on function public.review_enterprise_brief(uuid,text) to service_role;
create or replace function public.enterprise_brief_action(p_hash text,p_action text,p_value jsonb default '{}'::jsonb) returns jsonb language plpgsql security invoker set search_path='' as $$
declare e public.enterprise_access%rowtype; ref uuid; result jsonb;
begin
 update public.enterprise_access set requests=case when window_start<now()-interval '1 hour' then 1 else requests+1 end,window_start=case when window_start<now()-interval '1 hour' then now() else window_start end where token_hash=p_hash and enabled and expires_at>now() and (requests<20 or window_start<now()-interval '1 hour') returning * into e;
 if e.id is null then return jsonb_build_object('error','Not authorised or rate limited');end if;
 if p_action='propose_opportunity' then
 if p_value->>'confirmation' is distinct from 'confirmed' then return jsonb_build_object('error','Confirmation required');end if;
 insert into public.enterprise_briefs(enterprise_id,title,summary,category,compensation,location,required_skills) values(e.id,p_value->>'title',p_value->>'summary',p_value->>'category',p_value->>'compensation',p_value->>'location',array(select jsonb_array_elements_text(p_value->'skills'))) returning id into ref;
 result:=jsonb_build_object('id',ref,'status','pending','note','Submitted for fhilo review. This is not a published opportunity or agreement to fund a project.');
 elsif p_action='list_my_briefs' then
 select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) into result from (select id,title,summary,category,compensation,location,required_skills,status,published_opportunity_id,created_at from public.enterprise_briefs where enterprise_id=e.id order by created_at desc limit 50)r;
 result:=jsonb_build_object('briefs',result);
 elsif p_action='list_my_introductions' then
 select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) into result from (select id,purpose,status,created_at from public.network_introductions where enterprise_id=e.id order by created_at desc limit 50)r;
 result:=jsonb_build_object('introductions',result,'note','Accepted requests await human-reviewed follow-up. No private member contact details are returned.');
 else return jsonb_build_object('error','Unsupported action');end if;
 insert into public.enterprise_access_log(enterprise_id,skill,result_count) values(e.id,p_action,1);
 return result;
end $$;
revoke all on function public.enterprise_brief_action(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.enterprise_brief_action(text,text,jsonb) to service_role;
