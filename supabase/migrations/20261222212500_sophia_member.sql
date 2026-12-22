-- Only the MCP server can supply the verified Supabase subject.
create table public.sophia_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('task', 'capability')),
  request_id text not null check (length(request_id) between 8 and 100),
  label text not null check (length(btrim(label)) between 1 and 1000),
  status text not null check (status in ('running','completed','failed','self_reported')),
  result jsonb check (jsonb_typeof(result) = 'object' and octet_length(result::text) <= 131072),
  created_at timestamptz not null default now(),
  unique (user_id,request_id)
);
create index sophia_recent_records on public.sophia_records(user_id,kind,created_at desc);
create table public.sophia_write_limits (
  user_id uuid primary key references auth.users(id) on delete cascade,
  utc_day date not null,
  writes integer not null check (writes between 1 and 30)
);
alter table public.sophia_records enable row level security;
alter table public.sophia_write_limits enable row level security;
revoke all on public.sophia_records, public.sophia_write_limits from public, anon, authenticated;
grant select, insert, update, delete on public.sophia_records, public.sophia_write_limits to service_role;

create or replace function public.sophia_member_action(p_user uuid, p_action text, p_value jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  rec public.sophia_records%rowtype;
  profile jsonb;
  reused boolean := false;
  today date := (now() at time zone 'UTC')::date;
begin
  if p_user is null then raise exception 'Missing member'; end if;
  if p_action in ('context','profile') then
    select jsonb_object_agg(k,v) into profile
    from public.discovery_profiles d, lateral jsonb_each(d.answers) as fields(k,v)
    where d.user_id = p_user and k in ('goal','stage','location','format','skills','interests','team');
    if p_action = 'profile' then return jsonb_build_object('profile',coalesce(profile,'{}'::jsonb)); end if;
    return jsonb_build_object('profile',coalesce(profile,'{}'::jsonb),
      'tasks',coalesce((select jsonb_agg(t order by t.created_at desc) from (
        select id as task_id,left(label,160) as objective,
          case when status='running' and created_at < now()-interval '5 minutes' then 'failed' else status end as status,
          created_at from public.sophia_records where user_id=p_user and kind='task'
          order by created_at desc limit 10
      ) t),'[]'::jsonb),
      'capabilities',coalesce((select jsonb_agg(c order by c.created_at desc) from (
        select id as task_id,label as capability,result->>'evidence' as evidence,status,created_at
          from public.sophia_records where user_id=p_user and kind='capability'
          order by created_at desc limit 10
      ) c),'[]'::jsonb));
  elsif p_action in ('start','record') then
    perform pg_advisory_xact_lock(hashtextextended('sophia:'||p_user::text,0));
    select * into rec from public.sophia_records
      where user_id=p_user and request_id=p_value->>'request_id';
    if found then
      if rec.label is distinct from p_value->>'label' or
        (rec.kind='task') <> (p_action='start') or
        (p_action='record' and rec.result->>'evidence' is distinct from p_value->>'evidence') then
        return jsonb_build_object('error','Request ID already in use. Choose a fresh ID.');
      end if;
      reused := true;
    else
      insert into public.sophia_write_limits as l(user_id,utc_day,writes)
        values(p_user,today,1) on conflict(user_id) do update
        set utc_day=today,writes=case when l.utc_day=today then l.writes+1 else 1 end
        where l.utc_day<>today or l.writes<30;
      if not found then return jsonb_build_object('error','Daily record limit reached. Retry after midnight UTC.'); end if;
      insert into public.sophia_records(user_id,kind,request_id,label,status,result)
        values(p_user,case when p_action='start' then 'task' else 'capability' end,
          p_value->>'request_id',p_value->>'label',
          case when p_action='start' then 'running' else 'self_reported' end,
          case when p_action='record' then jsonb_build_object('evidence',p_value->>'evidence') end)
        returning * into rec;
    end if;
  elsif p_action='finish' then
    update public.sophia_records set status=p_value->>'status',result=p_value->'result'
      where id=(p_value->>'task_id')::uuid and user_id=p_user and kind='task' and status='running'
        and created_at>=now()-interval '5 minutes' and p_value->>'status' in ('completed','failed')
      returning * into rec;
  elsif p_action='status' then
    select * into rec from public.sophia_records where user_id=p_user and id=(p_value->>'task_id')::uuid;
  elsif p_action='delete' then
    delete from public.sophia_records where user_id=p_user and id=(p_value->>'task_id')::uuid;
    return jsonb_build_object('deleted',found);
  else
    raise exception 'Unknown action';
  end if;
  if rec.id is null then return jsonb_build_object('error','Record unavailable.'); end if;
  if rec.status='running' and rec.created_at<now()-interval '5 minutes' then rec.status:='failed'; end if;
  return jsonb_build_object('task_id',rec.id,'kind',rec.kind,'status',rec.status,'label',rec.label,
    'result',rec.result,'created_at',rec.created_at,'reused',reused);
end;
$$;
revoke all on function public.sophia_member_action(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.sophia_member_action(uuid,text,jsonb) to service_role;
