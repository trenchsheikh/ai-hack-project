-- Private content-addressed research archive, compressed UTF-8 JSON with capture observations.
create table if not exists public.intelligence_feed_archive (
 source_id text not null references public.intelligence_sources(id),digest text not null,
 part integer not null,parts integer not null,payload text not null,
 created_at timestamptz not null default now(),primary key(source_id,digest,part),
 check(part>=0 and parts between 1 and 200 and part<parts),
 check(length(payload)<=200000),check(digest ~ '^[0-9a-f]{64}$')
);
create table if not exists public.intelligence_feed_observations (
 source_id text not null references public.intelligence_sources(id),capture_id uuid not null,
 request_url text not null,digest text not null,parts integer not null,
 encoding text not null default 'gzip+base64',captured_at timestamptz not null default now(),
 primary key(source_id,capture_id),check(parts between 1 and 200),check(digest ~ '^[0-9a-f]{64}$')
);
alter table public.intelligence_feed_archive enable row level security;
alter table public.intelligence_feed_observations enable row level security;
revoke all on public.intelligence_feed_archive,public.intelligence_feed_observations from public,anon,authenticated;
grant select,insert on public.intelligence_feed_archive,public.intelligence_feed_observations to service_role;
create index if not exists intelligence_feed_observations_source_time_idx on public.intelligence_feed_observations(source_id,captured_at desc);
create or replace function public.archive_intelligence_feed_chunk(p_source text,p_capture uuid,p_url text,p_digest text,p_part integer,p_parts integer,p_payload text)
returns void language plpgsql security invoker set search_path='' as $$
begin
 insert into public.intelligence_feed_archive(source_id,digest,part,parts,payload)
 values(p_source,p_digest,p_part,p_parts,p_payload) on conflict(source_id,digest,part) do nothing;
 insert into public.intelligence_feed_observations(source_id,capture_id,request_url,digest,parts)
 values(p_source,p_capture,p_url,p_digest,p_parts) on conflict(source_id,capture_id) do nothing;
end;
$$;
revoke all on function public.archive_intelligence_feed_chunk(text,uuid,text,text,integer,integer,text) from public,anon,authenticated;
grant execute on function public.archive_intelligence_feed_chunk(text,uuid,text,text,integer,integer,text) to service_role;
insert into public.intelligence_sources(id,name,source_url,mode,enabled) values ('hackclub-research-feed','Hack Club Hackathons (research candidates)','https://hackathons.hackclub.com/api/events/upcoming/','automatic',true) on conflict(id) do nothing;
