create or replace function public.fhilo_analytics_snapshot()
returns jsonb language sql stable security invoker set search_path='' as $$
select jsonb_build_object(
 'generated_at',now(),
 'catalogue',coalesce((select jsonb_agg(to_jsonb(t) order by t.kind,t.region,t.status) from (select kind,region,status,count(*)::int as count,count(*) filter(where first_seen_at>=now()-interval '7 days')::int as new_7d,count(*) filter(where last_seen_at>=now()-interval '7 days')::int as seen_7d from public.intelligence_items group by kind,region,status)t),'[]'::jsonb),
 'sources',coalesce((select jsonb_agg(to_jsonb(t) order by t.enabled desc,t.name) from (select s.id,s.name,s.enabled,s.last_success_at, r.status as last_run_status,r.captured_at as last_run_at,r.row_count as last_run_rows,(select count(*)::int from public.intelligence_items i where i.source_id=s.id and i.status='active') as active_items from public.intelligence_sources s left join lateral(select status,captured_at,row_count from public.intelligence_runs where source_id=s.id order by captured_at desc limit 1)r on true)t),'[]'::jsonb),
 'runs_30d',coalesce((select jsonb_agg(to_jsonb(t) order by t.day,t.status) from (select (captured_at at time zone 'UTC')::date as day,status,count(*)::int as count from public.intelligence_runs where captured_at>=now()-interval '30 days' group by 1,2)t),'[]'::jsonb),
 'snapshot_count',(select count(*) from public.intelligence_snapshots),
 'subscribers',(select count(*) from public.community_subscribers where withdrawn_at is null),
 'subscribers_7d',(select count(*) from public.community_subscribers where withdrawn_at is null and consented_at>=now()-interval '7 days'),
 'enquiries_30d',(select count(*) from public.organisation_enquiries where created_at>=now()-interval '30 days')
);
$$;
revoke all on function public.fhilo_analytics_snapshot() from public,anon,authenticated;
grant execute on function public.fhilo_analytics_snapshot() to service_role;
