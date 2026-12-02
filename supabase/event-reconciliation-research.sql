
-- Every successful event crawl records its coverage; absence is not cancellation.
create table if not exists public.event_source_reconciliations (
 id bigint generated always as identity primary key,run_id uuid unique references public.intelligence_runs(id),source_id text not null references public.intelligence_sources(id),
 checked_at timestamptz not null default now(),scope_complete boolean not null,observed_count integer not null,eligible_count integer not null,new_count integer not null,changed_count integer not null,missing_ids uuid[] not null default '{}',coverage_warning text
);
alter table public.event_source_reconciliations enable row level security;
revoke all on public.event_source_reconciliations from public,anon,authenticated;
grant select,insert on public.event_source_reconciliations to service_role;
grant usage,select on sequence public.event_source_reconciliations_id_seq to service_role;
create or replace function public.reconcile_event_capture(p_source text,p_rows jsonb,p_observed integer,p_scope_complete boolean default false)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare result jsonb; prior integer; n integer; fresh integer; changed integer; missing uuid[]; warn text;
begin
 if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows)>1500 or p_observed<jsonb_array_length(p_rows) or exists(select 1 from jsonb_array_elements(p_rows) e where e->>'kind' is distinct from 'event') then raise exception 'Invalid event reconciliation';end if;
 perform 1 from public.intelligence_sources where id=p_source and enabled for update;
 if not found then raise exception 'Unknown or disabled source';end if;
 n:=jsonb_array_length(p_rows);
 select count(*) into prior from public.intelligence_items where source_id=p_source and kind='event' and status='active' and ends_on>=current_date;
 select count(*) into fresh from jsonb_array_elements(p_rows) e where not exists(select 1 from public.intelligence_items i where i.source_id=p_source and i.external_id=e->>'external_id');
 select count(*) into changed from jsonb_array_elements(p_rows) e join public.intelligence_items i on i.source_id=p_source and i.external_id=e->>'external_id' where (i.title,i.summary,i.source_url,i.location,i.starts_on,i.ends_on,i.deadline,i.attributes) is distinct from (e->>'title',coalesce(e->>'summary',''),e->>'source_url',e->>'location',(e->>'starts_on')::date,(e->>'ends_on')::date,(e->>'deadline')::date,coalesce(e->'attributes','{}'::jsonb));
 select coalesce(array_agg(i.id),'{}'::uuid[]) into missing from public.intelligence_items i where i.source_id=p_source and i.kind='event' and i.status='active' and i.ends_on>=current_date and not exists(select 1 from jsonb_array_elements(p_rows) e where e->>'external_id'=i.external_id);
 warn:=case when not p_scope_complete then 'partial_scope_do_not_infer_absence' when prior>0 and n=0 then 'unexpected_empty' when prior>=10 and n<prior*0.6 then 'large_coverage_drop' when cardinality(missing)>0 then 'missing_requires_review' else null end;
 -- Do not retire merely because a listing disappears. Preserve original history.
 result:=public.capture_intelligence(p_source,p_rows,false,null);
 insert into public.event_source_reconciliations(run_id,source_id,scope_complete,observed_count,eligible_count,new_count,changed_count,missing_ids,coverage_warning)
 values((result->>'run_id')::uuid,p_source,p_scope_complete,p_observed,n,fresh,changed,case when p_scope_complete then missing else '{}'::uuid[] end,warn);
 return result||jsonb_build_object('observed',p_observed,'new',fresh,'changed',changed,'missing',case when p_scope_complete then cardinality(missing) else null end,'coverage_warning',warn);
end $$;
revoke all on function public.reconcile_event_capture(text,jsonb,integer,boolean) from public,anon,authenticated;
grant execute on function public.reconcile_event_capture(text,jsonb,integer,boolean) to service_role;

-- Versioned, evidence-backed research annotations. Historical snapshots already hold every normalized capture.
-- Annotations do not overwrite original evidence and no guest or participant data is collected.
create table if not exists public.event_research_observations (
 id bigint generated always as identity primary key,item_id uuid not null references public.intelligence_items(id),
 snapshot_id bigint references public.intelligence_snapshots(id), observed_at timestamptz not null default now(),
 dimension text not null check(dimension in ('industry','theme','skill','tool','sponsor','challenge','deliverable','outcome','judging_criterion')),
 label text not null check(length(label) between 1 and 300),
 evidence_url text not null check(evidence_url like 'https://%'), evidence_note text not null check(length(evidence_note)<=1000),
 method text not null check(method in ('explicit_source','inferred_keyword','human_review')),
 unique(item_id,snapshot_id,dimension,label,method)
);
alter table public.event_research_observations enable row level security;
revoke all on public.event_research_observations from public,anon,authenticated;
grant select,insert,update on public.event_research_observations to service_role;
grant usage,select on sequence public.event_research_observations_id_seq to service_role;
create index if not exists event_research_dimension on public.event_research_observations(dimension,label,item_id);
create or replace function public.annotate_event_snapshot()
returns trigger language plpgsql security invoker set search_path='' as $$
declare d record; v text; corpus text; label_name text;
begin
 if new.payload->>'kind' is distinct from 'event' then return new;end if;
 for d in select * from (values ('industry','industries'),('theme','themes'),('skill','skills'),('tool','tools'),('sponsor','sponsors'),('challenge','challenges'),('deliverable','deliverables'),('outcome','outcomes'),('judging_criterion','judging_criteria')) as x(dim,key_name) loop
  for v in select jsonb_array_elements_text(case when jsonb_typeof(new.payload->'attributes'->d.key_name)='array' then new.payload->'attributes'->d.key_name else '[]'::jsonb end) loop
   if length(trim(v)) between 1 and 300 then insert into public.event_research_observations(item_id,snapshot_id,observed_at,dimension,label,evidence_url,evidence_note,method) values(new.item_id,new.id,new.captured_at,d.dim,trim(v),new.payload->>'source_url','Structured field in captured listing; check linked source','explicit_source') on conflict do nothing;end if;
  end loop;
 end loop;
 corpus:=lower(coalesce(new.payload->>'title','')||' '||coalesce(new.payload->>'summary',''));
 for d in select * from (values
 ('Creative media','film|cinema|generative media|video generation|storytelling|music|animation|advertising|creative'),
 ('Healthcare','healthcare|health care|medical|medicine|biotech|drug discovery|clinical|neuroscience|wellness'),
 ('Climate and energy','climate|sustainab|energy|cleantech|waste industry|earth observation'),
 ('Education','education|learning|school|student|teaching'),
 ('Finance','finance|financial|banking|fintech|insurance|payments'),
 ('Robotics and manufacturing','robot|manufactur|physical ai|hardware|industrial'),
 ('Cybersecurity','cybersecurity|security|red.team|threat model|vulnerability'),
 ('Civic and social impact','social impact|public sector|government|charity|consumer rights|civic'),
 ('Retail and commerce','retail|shopping|commerce|consumer packaged goods|sales'),
 ('Agriculture','agri|farming|food systems')
 ) as x(label,pattern) loop
 if corpus~d.pattern then insert into public.event_research_observations(item_id,snapshot_id,observed_at,dimension,label,evidence_url,evidence_note,method) values(new.item_id,new.id,new.captured_at,'industry',d.label,new.payload->>'source_url','Keyword match in listing title or summary; not an organiser-confirmed industry','inferred_keyword') on conflict do nothing;end if;
 end loop;
 return new;
end $$;
revoke all on function public.annotate_event_snapshot() from public,anon,authenticated;
grant execute on function public.annotate_event_snapshot() to service_role;
drop trigger if exists annotate_event_snapshot on public.intelligence_snapshots;
create trigger annotate_event_snapshot after insert on public.intelligence_snapshots for each row execute function public.annotate_event_snapshot();
-- Backfill inferred industries from historical normalized snapshots without touching or duplicating snapshots.
insert into public.event_research_observations(item_id,snapshot_id,observed_at,dimension,label,evidence_url,evidence_note,method)
select s.item_id,s.id,s.captured_at,'industry',x.label,s.payload->>'source_url','Keyword match in listing title or summary; not an organiser-confirmed industry','inferred_keyword'
from public.intelligence_snapshots s cross join (values ('Creative media','film|cinema|generative media|video generation|storytelling|music|animation|advertising|creative'),('Healthcare','healthcare|health care|medical|medicine|biotech|drug discovery|clinical|neuroscience|wellness'),('Climate and energy','climate|sustainab|energy|cleantech|waste industry|earth observation'),('Education','education|learning|school|student|teaching'),('Finance','finance|financial|banking|fintech|insurance|payments'),('Robotics and manufacturing','robot|manufactur|physical ai|hardware|industrial'),('Cybersecurity','cybersecurity|security|red.team|threat model|vulnerability'),('Civic and social impact','social impact|public sector|government|charity|consumer rights|civic'),('Retail and commerce','retail|shopping|commerce|consumer packaged goods|sales'),('Agriculture','agri|farming|food systems')) x(label,pattern)
where s.payload->>'kind'='event' and lower(coalesce(s.payload->>'title','')||' '||coalesce(s.payload->>'summary',''))~x.pattern
on conflict do nothing;
create or replace function public.event_research_summary()
returns table(dimension text,label text,method text,event_count bigint) language sql stable security invoker set search_path='' as $$
select o.dimension,o.label,o.method,count(distinct o.item_id) from public.event_research_observations o group by o.dimension,o.label,o.method order by count(distinct o.item_id) desc,o.dimension,o.label
$$;
revoke all on function public.event_research_summary() from public,anon,authenticated;
grant execute on function public.event_research_summary() to service_role;
