-- YESMAN BAKERY — atomic order fulfillment and coin ledger
-- Server-only RPCs. All money changes and order fulfillment are transactional.

begin;

alter table public.customer_orders
  add column fulfilled_job_id uuid
    references public.production_jobs(id) on delete restrict,
  add column fulfillment_idempotency_key text;

create unique index customer_orders_fulfilled_job_uidx
  on public.customer_orders(fulfilled_job_id)
  where fulfilled_job_id is not null;

create unique index customer_orders_fulfillment_key_uidx
  on public.customer_orders(player_id, fulfillment_idempotency_key)
  where fulfillment_idempotency_key is not null;

alter table public.customer_orders
  add constraint customer_orders_fulfillment_link_check
  check (
    (status = 'open'
      and fulfilled_at is null
      and fulfilled_job_id is null
      and fulfillment_idempotency_key is null)
    or
    (status = 'fulfilled'
      and fulfilled_at is not null
      and fulfilled_job_id is not null
      and fulfillment_idempotency_key is not null
      and length(fulfillment_idempotency_key) between 1 and 128)
  );

alter table public.economy_ledger
  add constraint economy_ledger_amount_sign_check
  check (
    (operation_type in ('starter_grant', 'sale_revenue', 'reward') and amount_coins >= 0)
    or (operation_type in ('ingredient_reservation', 'operating_cost', 'purchase') and amount_coins <= 0)
    or operation_type = 'adjustment'
  );

-- The ledger is append-only. Corrections must be compensating entries, never edits.
create or replace function public.reject_economy_ledger_mutation()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  raise exception 'economy_ledger is append-only; create a compensating entry instead'
    using errcode = '55000';
end;
$$;

create trigger economy_ledger_no_update_delete
before update or delete on public.economy_ledger
for each row execute function public.reject_economy_ledger_mutation();

-- Only trusted SECURITY DEFINER functions may write balances, ledger entries, or fulfill orders.
revoke insert, update, delete, truncate on public.economy_ledger from service_role;
revoke insert, update, delete on public.player_wallets from service_role;
revoke update, delete on public.customer_orders from service_role;

-- Internal helper. It serializes coin changes per player, checks idempotency payloads,
-- prevents negative balances, and commits wallet + ledger together.
create or replace function public.apply_coin_transaction_internal(
  p_player_id uuid,
  p_operation_type text,
  p_amount_coins bigint,
  p_idempotency_key text,
  p_reference_id uuid default null,
  p_reason text default null
)
returns table (ledger_id uuid, balance_after bigint)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_balance bigint;
  v_existing public.economy_ledger%rowtype;
  v_ledger_id uuid;
begin
  if p_idempotency_key is null or length(p_idempotency_key) not between 1 and 128 then
    raise exception 'invalid idempotency key' using errcode = '22023';
  end if;

  select w.coins into v_balance
  from public.player_wallets w
  where w.player_id = p_player_id
  for update;

  if not found then
    raise exception 'wallet not found' using errcode = 'P0002';
  end if;

  select l.* into v_existing
  from public.economy_ledger l
  where l.player_id = p_player_id
    and l.idempotency_key = p_idempotency_key;

  if found then
    if v_existing.operation_type is distinct from p_operation_type
      or v_existing.amount_coins is distinct from p_amount_coins
      or v_existing.reference_id is distinct from p_reference_id
      or v_existing.reason is distinct from p_reason then
      raise exception 'idempotency key reused with a different transaction'
        using errcode = '22023';
    end if;
    return query select v_existing.id, v_balance;
    return;
  end if;

  if p_operation_type not in (
    'starter_grant', 'ingredient_reservation', 'operating_cost',
    'sale_revenue', 'purchase', 'reward', 'adjustment'
  ) then
    raise exception 'unsupported coin operation' using errcode = '22023';
  end if;

  if (p_operation_type in ('starter_grant', 'sale_revenue', 'reward') and p_amount_coins < 0)
    or (p_operation_type in ('ingredient_reservation', 'operating_cost', 'purchase') and p_amount_coins > 0) then
    raise exception 'coin amount sign does not match operation type' using errcode = '22023';
  end if;

  if v_balance + p_amount_coins < 0 then
    raise exception 'insufficient coins' using errcode = '23514';
  end if;

  update public.player_wallets
  set coins = coins + p_amount_coins,
      version = version + 1,
      updated_at = now()
  where player_id = p_player_id
  returning coins into v_balance;

  insert into public.economy_ledger (
    player_id, operation_type, amount_coins, reference_id,
    idempotency_key, reason
  )
  values (
    p_player_id, p_operation_type, p_amount_coins, p_reference_id,
    p_idempotency_key, p_reason
  )
  returning id into v_ledger_id;

  return query select v_ledger_id, v_balance;
end;
$$;

-- New player wallets start at zero; the initial grant is always recorded in the ledger.
alter table public.player_wallets alter column coins set default 0;

create or replace function public.initialize_player_wallet(p_player_id uuid)
returns table (ledger_id uuid, balance_after bigint)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.player_wallets (player_id, coins)
  values (p_player_id, 0)
  on conflict (player_id) do nothing;

  return query
    select * from public.apply_coin_transaction_internal(
      p_player_id,
      'starter_grant',
      120,
      'starter-grant-v1',
      null,
      'Initial player balance'
    );
end;
$$;

-- Public server RPC for ordinary debits/credits. Sales must go through order fulfillment.
create or replace function public.apply_coin_transaction(
  p_player_id uuid,
  p_operation_type text,
  p_amount_coins bigint,
  p_idempotency_key text,
  p_reference_id uuid default null,
  p_reason text default null
)
returns table (ledger_id uuid, balance_after bigint)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if p_operation_type = 'sale_revenue' then
    raise exception 'sale revenue must be issued by order fulfillment'
      using errcode = '22023';
  end if;
  return query
    select * from public.apply_coin_transaction_internal(
      p_player_id, p_operation_type, p_amount_coins,
      p_idempotency_key, p_reference_id, p_reason
    );
end;
$$;

-- A customer order can be paid only once, against one completed job belonging to the same player.
create or replace function public.fulfill_customer_order(
  p_player_id uuid,
  p_order_id uuid,
  p_production_job_id uuid,
  p_idempotency_key text
)
returns table (order_id uuid, ledger_id uuid, balance_after bigint)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.customer_orders%rowtype;
  v_job public.production_jobs%rowtype;
  v_recipe public.recipe_versions%rowtype;
  v_ledger_id uuid;
  v_balance bigint;
begin
  select o.* into v_order
  from public.customer_orders o
  where o.id = p_order_id
    and o.player_id = p_player_id
  for update;

  if not found then
    raise exception 'customer order not found for player' using errcode = 'P0002';
  end if;

  if v_order.status = 'fulfilled' then
    if v_order.fulfilled_job_id is distinct from p_production_job_id
      or v_order.fulfillment_idempotency_key is distinct from p_idempotency_key then
      raise exception 'customer order has already been fulfilled'
        using errcode = '23505';
    end if;

    select l.id into v_ledger_id
    from public.economy_ledger l
    where l.player_id = p_player_id
      and l.idempotency_key = p_idempotency_key
      and l.operation_type = 'sale_revenue'
      and l.reference_id = p_order_id;

    if not found then
      raise exception 'fulfilled order has no matching ledger entry'
        using errcode = '23514';
    end if;

    select w.coins into v_balance
    from public.player_wallets w
    where w.player_id = p_player_id;

    return query select p_order_id, v_ledger_id, v_balance;
    return;
  end if;

  select j.* into v_job
  from public.production_jobs j
  where j.id = p_production_job_id
    and j.player_id = p_player_id
  for update;

  if not found or v_job.status <> 'completed' then
    raise exception 'completed production job for this player is required'
      using errcode = '23514';
  end if;

  select r.* into v_recipe
  from public.recipe_versions r
  where r.recipe_code = v_job.recipe_code
    and r.version = v_job.recipe_version;

  if v_recipe.output_item_code is distinct from v_order.product_code
    or v_recipe.output_quantity < v_order.quantity then
    raise exception 'completed production output does not match customer order'
      using errcode = '23514';
  end if;

  select x.ledger_id, x.balance_after
    into v_ledger_id, v_balance
  from public.apply_coin_transaction_internal(
    p_player_id,
    'sale_revenue',
    v_order.reward_coins,
    p_idempotency_key,
    p_order_id,
    'Customer order fulfillment'
  ) x;

  update public.customer_orders
  set status = 'fulfilled',
      fulfilled_at = now(),
      fulfilled_job_id = p_production_job_id,
      fulfillment_idempotency_key = p_idempotency_key
  where id = p_order_id
    and player_id = p_player_id;

  return query select p_order_id, v_ledger_id, v_balance;
end;
$$;

revoke all on function public.reject_economy_ledger_mutation() from public, anon, authenticated, service_role;
revoke all on function public.apply_coin_transaction_internal(uuid, text, bigint, text, uuid, text) from public, anon, authenticated, service_role;
revoke all on function public.initialize_player_wallet(uuid) from public, anon, authenticated;
revoke all on function public.apply_coin_transaction(uuid, text, bigint, text, uuid, text) from public, anon, authenticated;
revoke all on function public.fulfill_customer_order(uuid, uuid, uuid, text) from public, anon, authenticated;

grant execute on function public.initialize_player_wallet(uuid) to service_role;
grant execute on function public.apply_coin_transaction(uuid, text, bigint, text, uuid, text) to service_role;
grant execute on function public.fulfill_customer_order(uuid, uuid, uuid, text) to service_role;

commit;
