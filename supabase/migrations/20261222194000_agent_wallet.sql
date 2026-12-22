-- Promotional API credits only. One USD = 1,000,000 micros.
-- Only the three invoker RPCs below are exposed through the Data API.
create schema fhilo_wallet;
revoke all on schema fhilo_wallet from public, anon, authenticated, service_role;
grant usage on schema fhilo_wallet to authenticated, service_role;

create table fhilo_wallet.accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  promo_micros integer not null default 1000000 check (promo_micros >= 0),
  created_at timestamptz not null default now()
);
create table fhilo_wallet.calls (
  user_id uuid not null references fhilo_wallet.accounts(user_id) on delete cascade,
  key uuid not null,
  target text not null check (length(btrim(target)) between 1 and 2048),
  amount_micros integer not null check (amount_micros > 0),
  state text not null default 'pending' check (state in ('pending','done','failed')),
  result jsonb,
  created_at timestamptz not null default clock_timestamp(),
  primary key (user_id, key),
  check ((state = 'done') = (result is not null))
);
create index wallet_activity on fhilo_wallet.calls (user_id, created_at desc);
alter table fhilo_wallet.accounts enable row level security;
alter table fhilo_wallet.calls enable row level security;
revoke all on all tables in schema fhilo_wallet from public, anon, authenticated, service_role;

-- Lock the account before reading or changing any of its calls. Deriving
-- available credit from the ledger makes double refunds impossible.
create function fhilo_wallet.lock_balance(p_user uuid) returns bigint
language plpgsql set search_path = '' as $$
declare
  promo integer;
begin
  if p_user is null then
    raise exception 'Sign in required' using errcode = '42501';
  end if;
  insert into fhilo_wallet.accounts(user_id) values (p_user) on conflict do nothing;
  select promo_micros into strict promo from fhilo_wallet.accounts
    where user_id = p_user for update;
  update fhilo_wallet.calls set state = 'failed'
    where user_id = p_user and state = 'pending'
      and created_at < clock_timestamp() - interval '5 minutes';
  return promo - (select coalesce(sum(amount_micros),0) from fhilo_wallet.calls
    where user_id = p_user and state in ('pending','done'));
end;
$$;

create function fhilo_wallet.status() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  available bigint := fhilo_wallet.lock_balance(uid);
begin
  return jsonb_build_object('balance_micros', available, 'activity', (
    select coalesce(jsonb_agg(a order by a.created_at desc), '[]'::jsonb)
    from (
      select key, target, state, created_at,
        case when state = 'failed' then 0 else amount_micros end as amount_micros
      from fhilo_wallet.calls where user_id = uid order by created_at desc limit 20
    ) a
  ));
end;
$$;

create function fhilo_wallet.reserve(p_user uuid, p_key uuid, p_target text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  price constant integer := 5000;
  available bigint := fhilo_wallet.lock_balance(p_user);
  prior fhilo_wallet.calls%rowtype;
begin
  select * into prior from fhilo_wallet.calls where user_id = p_user and key = p_key;
  if found then
    if prior.target is distinct from p_target then
      return jsonb_build_object('state','conflict');
    end if;
    return jsonb_build_object('state', prior.state, 'result', prior.result, 'balance_micros',available);
  end if;
  if available < price then
    return jsonb_build_object('state','insufficient','balance_micros',available);
  end if;
  insert into fhilo_wallet.calls(user_id,key,target,amount_micros)
    values (p_user,p_key,p_target,price);
  return jsonb_build_object('state','reserved','balance_micros',available-price);
end;
$$;

create function fhilo_wallet.finish(p_user uuid, p_key uuid, p_result jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  available bigint := fhilo_wallet.lock_balance(p_user);
  prior fhilo_wallet.calls%rowtype;
  payload jsonb := nullif(p_result,'null'::jsonb);
begin
  select * into prior from fhilo_wallet.calls where user_id = p_user and key = p_key;
  if not found then
    return jsonb_build_object('state','conflict');
  end if;
  if prior.state = 'pending' then
    if payload is null then
      available := available + prior.amount_micros;
    end if;
    update fhilo_wallet.calls
      set state = case when payload is null then 'failed' else 'done' end, result = payload
      where user_id = p_user and key = p_key returning * into prior;
  end if;
  return jsonb_build_object('state', prior.state, 'result', prior.result, 'balance_micros', available);
end;
$$;

revoke execute on all functions in schema fhilo_wallet from public, anon, authenticated, service_role;
grant execute on function fhilo_wallet.status() to authenticated;
grant execute on function fhilo_wallet.reserve(uuid,uuid,text), fhilo_wallet.finish(uuid,uuid,jsonb) to service_role;

create function public.wallet_status() returns jsonb
language sql security invoker set search_path = '' as $$ select fhilo_wallet.status() $$;
create function public.wallet_reserve(p_user uuid,p_key uuid,p_target text) returns jsonb
language sql security invoker set search_path = '' as $$ select fhilo_wallet.reserve(p_user,p_key,p_target) $$;
create function public.wallet_finish(p_user uuid,p_key uuid,p_result jsonb) returns jsonb
language sql security invoker set search_path = '' as $$ select fhilo_wallet.finish(p_user,p_key,p_result) $$;

revoke execute on function public.wallet_status(), public.wallet_reserve(uuid,uuid,text),
  public.wallet_finish(uuid,uuid,jsonb) from public, anon, authenticated, service_role;
grant execute on function public.wallet_status() to authenticated;
grant execute on function public.wallet_reserve(uuid,uuid,text), public.wallet_finish(uuid,uuid,jsonb) to service_role;
