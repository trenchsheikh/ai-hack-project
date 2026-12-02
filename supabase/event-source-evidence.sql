
-- Immutable versions of public event facts from sources that permit reuse.
-- Excludes guest/attendee records, private venue details and account data.
create table if not exists public.event_source_evidence (
 id bigint generated always as identity primary key,
 source_id text not null references public.intelligence_sources(id),
 run_id uuid not null references public.intelligence_runs(id),
 upstream_id text not null check(length(upstream_id) between 1 and 300),
 observed_at timestamptz not null default now(),
 payload jsonb not null,
 content_digest text generated always as (md5(payload::text)) stored,
 unique(source_id,upstream_id,content_digest)
);
alter table public.event_source_evidence enable row level security;
revoke all on public.event_source_evidence from public,anon,authenticated;
grant select,insert on public.event_source_evidence to service_role;
grant usage,select on sequence public.event_source_evidence_id_seq to service_role;
-- Existing editorial AgentConfs identities are kept when matched to a unique upstream event.
create or replace function public.reconcile_event_feed(p_source text,p_rows jsonb,p_evidence jsonb,p_observed integer,p_scope_complete boolean default false)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare result jsonb; mapped jsonb; n_evidence integer;
begin
 if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_typeof(p_evidence) is distinct from 'array'
 or jsonb_array_length(p_rows)>1500 or jsonb_array_length(p_evidence)>1500
 or octet_length(p_evidence::text)>6000000 then raise exception 'Invalid event evidence batch';end if;
 perform 1 from public.intelligence_sources where id=p_source and enabled for update;
 if not found then raise exception 'Unknown or disabled source';end if;
 if p_source='agentconfs-editorial' then
  -- Stable IDs first; uniquely matched earlier title/date/region/city second. Do not collapse different city editions.
  select coalesce(jsonb_agg(e.value||jsonb_build_object('external_id',coalesce(m.external_id,e.value->>'external_id'))),'[]'::jsonb)
  into mapped from jsonb_array_elements(p_rows) e
  left join lateral (
   select i.external_id from public.intelligence_items i where i.source_id=p_source and i.kind='event'
   and (i.external_id=e.value->>'external_id' or i.attributes->>'upstream_id'=e.value->>'external_id'
    or (i.starts_on=(e.value->>'starts_on')::date and i.region=e.value->>'region'
      and regexp_replace(lower(i.title),'[^a-z0-9]+','','g')=regexp_replace(lower(e.value->>'title'),'[^a-z0-9]+','','g')
      and regexp_replace(lower(split_part(coalesce(i.location,''),',',1)),'[^a-z0-9]+','','g')=regexp_replace(lower(split_part(coalesce(e.value->>'location',''),',',1)),'[^a-z0-9]+','','g')))
   order by (i.external_id=e.value->>'external_id') desc,(i.attributes->>'upstream_id'=e.value->>'external_id') desc nulls last,i.id limit 1
  ) m on true;
 else mapped:=p_rows;end if;
 -- No duplicate upstream or mapped identity may silently overwrite a record.
 if (select count(distinct e->>'external_id') from jsonb_array_elements(mapped) e)<>jsonb_array_length(mapped) then raise exception 'Duplicate event identities require review';end if;
 result:=public.reconcile_event_capture(p_source,mapped,p_observed,p_scope_complete);
 insert into public.event_source_evidence(source_id,run_id,upstream_id,payload)
 select p_source,(result->>'run_id')::uuid,left(e->>'upstream_id',300),e
 from jsonb_array_elements(p_evidence) e where jsonb_typeof(e)='object' and length(e->>'upstream_id') between 1 and 300
 on conflict(source_id,upstream_id,content_digest) do nothing;
 get diagnostics n_evidence=row_count;
 return result||jsonb_build_object('new_evidence_versions',n_evidence);
end $$;
revoke all on function public.reconcile_event_feed(text,jsonb,jsonb,integer,boolean) from public,anon,authenticated;
grant execute on function public.reconcile_event_feed(text,jsonb,jsonb,integer,boolean) to service_role;
create or replace function public.event_coverage_backlog()
returns table(item_id uuid,source_id text,title text,source_url text,reason text,last_seen_at timestamptz)
language sql stable security invoker set search_path='' as $$
with latest as (select distinct on(source_id) source_id,missing_ids from public.event_source_reconciliations where scope_complete order by source_id,checked_at desc)
select i.id,i.source_id,i.title,i.source_url,case when i.id=any(coalesce(l.missing_ids,'{}'::uuid[])) then 'missing_from_latest_complete_feed' else 'editorial_recheck_due' end,i.last_seen_at
from public.intelligence_items i join public.intelligence_sources s on s.id=i.source_id left join latest l on l.source_id=i.source_id
where i.kind='event' and i.status='active' and i.ends_on>=current_date and (i.id=any(coalesce(l.missing_ids,'{}'::uuid[])) or (s.mode='editorial' and i.last_seen_at<now()-interval '28 days'))
$$;
revoke all on function public.event_coverage_backlog() from public,anon,authenticated;
grant execute on function public.event_coverage_backlog() to service_role;


update public.intelligence_sources set mode = 'automatic' where id = 'agentconfs-editorial';
