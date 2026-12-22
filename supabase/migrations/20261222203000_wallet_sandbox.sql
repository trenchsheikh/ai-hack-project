-- Isolated simulation. No exchange, grants or debit path to spendable credits.
create schema fhilo_wallet_sandbox;
revoke all on schema fhilo_wallet_sandbox from public, anon, authenticated;
grant usage on schema fhilo_wallet_sandbox to service_role;

create table fhilo_wallet_sandbox.accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance_micros integer not null default 1000000 check (balance_micros between 0 and 1000000)
);
create table fhilo_wallet_sandbox.calls (
  user_id uuid not null references fhilo_wallet_sandbox.accounts(user_id) on delete cascade,
  key uuid not null,
  state text not null check (state in ('done','failed')),
  amount_micros integer generated always as (case when state='done' then 5000 else 0 end) stored,
  created_at timestamptz not null default clock_timestamp(),
  primary key(user_id,key)
);
create index sandbox_activity on fhilo_wallet_sandbox.calls(user_id,created_at desc);
alter table fhilo_wallet_sandbox.accounts enable row level security;
alter table fhilo_wallet_sandbox.calls enable row level security;
revoke all on all tables in schema fhilo_wallet_sandbox from public, anon, authenticated, service_role;
grant select,insert,update on fhilo_wallet_sandbox.accounts to service_role;
grant select,insert on fhilo_wallet_sandbox.calls to service_role;

-- The server resolves p_user from a verified session. Supabase service_role
-- bypasses RLS, so no privileged definer function or client policies are needed.
create function public.wallet_sandbox(p_user uuid,p_key uuid,p_scenario text) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare
  balance integer;
  charged integer := 0;
  outcome text := 'status';
  requested text := case when p_scenario = 'success' then 'done' else 'failed' end;
  replayed boolean := false;
begin
  if p_user is null or p_scenario is null or p_scenario not in ('status','success','failure')
      or (p_key is null) <> (p_scenario = 'status') then
    raise exception 'Invalid sandbox request' using errcode='22023';
  end if;
  insert into fhilo_wallet_sandbox.accounts(user_id) values (p_user) on conflict do nothing;
  select balance_micros into strict balance from fhilo_wallet_sandbox.accounts
    where user_id = p_user for update;
  if p_scenario <> 'status' then
    select state into outcome from fhilo_wallet_sandbox.calls where user_id = p_user and key = p_key;
    if found then
      if outcome = requested then
        replayed := true;
      else
        outcome := 'conflict';
      end if;
    elsif requested = 'failed' and (select count(*) from fhilo_wallet_sandbox.calls where user_id=p_user and state='failed') >= 200 then
      outcome := 'limit';
    elsif requested = 'done' and balance < 5000 then
      outcome := 'insufficient';
    else
      outcome := requested;
      insert into fhilo_wallet_sandbox.calls(user_id,key,state) values (p_user,p_key,outcome)
        returning amount_micros into charged;
      if charged > 0 then
        update fhilo_wallet_sandbox.accounts set balance_micros = balance_micros - charged
          where user_id = p_user returning balance_micros into balance;
      end if;
    end if;
  end if;
  return jsonb_build_object('state',outcome,'balance_micros',balance,'charged_micros',charged,
    'replayed',replayed,'activity',(
      select coalesce(jsonb_agg(a order by a.created_at desc),'[]'::jsonb) from (
        select key,state,amount_micros,created_at from fhilo_wallet_sandbox.calls
        where user_id = p_user order by created_at desc limit 20
      ) a
    ));
end;
$$;
revoke execute on function public.wallet_sandbox(uuid,uuid,text) from public, anon, authenticated;
grant execute on function public.wallet_sandbox(uuid,uuid,text) to service_role;

-- One sandbox-only agent capability per user. Rotation invalidates the old key.
create table fhilo_wallet_sandbox.connections (
 user_id uuid primary key references auth.users(id) on delete cascade,
 digest text not null unique check (digest ~ '^[a-f0-9]{64}$'),
 expires_at timestamptz not null
);
alter table fhilo_wallet_sandbox.connections enable row level security;
revoke all on fhilo_wallet_sandbox.connections from public,anon,authenticated;
grant select,insert,update,delete on fhilo_wallet_sandbox.connections to service_role;
create function public.wallet_connection(p_user uuid,p_action text,p_digest text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare expiry timestamptz;
begin
 if p_action='resolve' and p_user is null then
  return (select jsonb_build_object('id',user_id) from fhilo_wallet_sandbox.connections
    where digest=p_digest and expires_at>now());
 end if;
 if p_user is null then raise exception 'Missing user'; end if;
 if p_action='revoke' then
   delete from fhilo_wallet_sandbox.connections where user_id=p_user;
 elsif p_action='issue' then
   insert into fhilo_wallet_sandbox.connections(user_id,digest,expires_at)
    values(p_user,p_digest,now()+interval '24 hours')
    on conflict(user_id) do update set digest=excluded.digest,expires_at=excluded.expires_at;
 elsif p_action is distinct from 'status' then raise exception 'Unknown action'; end if;
 select expires_at into expiry from fhilo_wallet_sandbox.connections where user_id=p_user and expires_at>now();
 return jsonb_build_object('expires_at',expiry);
end;
$$;
revoke execute on function public.wallet_connection(uuid,text,text) from public,anon,authenticated;
grant execute on function public.wallet_connection(uuid,text,text) to service_role;
