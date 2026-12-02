create function public.enterprise_candidate_match(p_token_hash text,p_skills text[])
returns jsonb language plpgsql security invoker set search_path='' as $$
declare account_id uuid; results jsonb;
begin
 if p_skills is null or cardinality(p_skills) not between 1 and 4 or not (p_skills <@ array['AI product testing','Research','Writing','Design','Software development','Data analysis','Education','Creative media','Communication','Problem solving']::text[]) then return jsonb_build_object('error','invalid_skills');end if;
 update public.enterprise_access set requests=case when window_start<now()-interval '1 hour' then 1 else requests+1 end,window_start=case when window_start<now()-interval '1 hour' then now() else window_start end where token_hash=p_token_hash and enabled and expires_at>now() and (requests<20 or window_start<now()-interval '1 hour') returning id into account_id;
 if account_id is null then return jsonb_build_object('error','not_authorised_or_rate_limited');end if;
 select coalesce(jsonb_agg(to_jsonb(c)),'[]'::jsonb) into results from (select candidate_ref,skills,experience from public.profiles where access_kind='live' and adult_confirmed and discoverable and skills @> p_skills order by candidate_ref limit 10)c;
 insert into public.enterprise_access_log(enterprise_id,skill,result_count) values(account_id,array_to_string(p_skills,', '),jsonb_array_length(results));
 return jsonb_build_object('candidates',results,'requested_skills',to_jsonb(p_skills),'note','All requested skills are self-reported. Results are not ranked or hiring recommendations. Ask fhilo for a consent-based human-reviewed introduction.');
end $$;
revoke all on function public.enterprise_candidate_match(text,text[]) from public,anon,authenticated;
grant execute on function public.enterprise_candidate_match(text,text[]) to service_role;
