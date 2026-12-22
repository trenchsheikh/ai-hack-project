-- Counters only. No form questions, model responses, access tokens or profile contents.
create table fhilo_wallet.agent_usage(
 day date not null,
 bucket text not null,
 total int not null default 0,
 primary key(day,bucket)
);
alter table fhilo_wallet.agent_usage enable row level security;
revoke all on fhilo_wallet.agent_usage from public,anon,authenticated;
grant select,insert,update,delete on fhilo_wallet.agent_usage to service_role;
create function public.reserve_sophia_run(p_user uuid) returns boolean
language plpgsql security invoker set search_path='' as $$
declare
 d date := (now() at time zone 'UTC')::date;
 group_key text := case when p_user is null then 'public' else 'private' end;
 used integer;
begin
 delete from fhilo_wallet.agent_usage where day<d-7;
 insert into fhilo_wallet.agent_usage(day,bucket) values(d,group_key) on conflict do nothing;
 select total into used from fhilo_wallet.agent_usage where day=d and bucket=group_key for update;
 if used >= (case when p_user is null then 5 else 15 end) then return false; end if;
 if p_user is not null then
   insert into fhilo_wallet.agent_usage(day,bucket,total) values(d,p_user::text,1)
   on conflict(day,bucket) do update set total=fhilo_wallet.agent_usage.total+1 where fhilo_wallet.agent_usage.total<3;
   if not found then return false; end if;
 end if;
 update fhilo_wallet.agent_usage set total=total+1 where day=d and bucket=group_key;
 return true;
end;
$$;
revoke execute on function public.reserve_sophia_run(uuid) from public,anon,authenticated;
grant execute on function public.reserve_sophia_run(uuid) to service_role;
