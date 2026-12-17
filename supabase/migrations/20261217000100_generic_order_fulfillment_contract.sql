-- YESMAN BAKERY — product-generic order fulfillment response
-- Preserve bread_after for older clients while returning the delivered product and its stock.
-- Inventory deduction, ledger entry, reward, and order closure remain one transaction.

begin;

drop function if exists public.fulfill_customer_order(uuid, uuid, uuid, text);

create function public.fulfill_customer_order(
  p_player_id uuid,
  p_order_id uuid,
  p_production_job_id uuid,
  p_idempotency_key text
)
returns table (
  order_id uuid,
  ledger_id uuid,
  balance_after bigint,
  product_code text,
  quantity_after bigint,
  bread_after bigint
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.customer_orders%rowtype;
  v_job public.production_jobs%rowtype;
  v_recipe public.recipe_versions%rowtype;
  v_ledger_id uuid;
  v_balance bigint;
  v_quantity_after bigint;
  v_bread_after bigint;
begin
  if p_idempotency_key is null
    or p_idempotency_key !~ '^[A-Za-z0-9._:-]{1,80}$' then
    raise exception 'invalid idempotency key' using errcode = '22023';
  end if;

  perform 1 from public.players p
  where p.id = p_player_id and p.status = 'active'
  for update;
  if not found then
    raise exception 'active player not found' using errcode = 'P0002';
  end if;

  select o.* into v_order
  from public.customer_orders o
  where o.id = p_order_id and o.player_id = p_player_id
  for update;
  if not found then
    raise exception 'customer order not found for player' using errcode = 'P0002';
  end if;

  if v_order.status = 'fulfilled' then
    if v_order.fulfilled_job_id is distinct from p_production_job_id
      or v_order.fulfillment_idempotency_key is distinct from p_idempotency_key then
      raise exception 'customer order has already been fulfilled' using errcode = '23505';
    end if;

    select l.id into v_ledger_id
    from public.economy_ledger l
    where l.player_id = p_player_id
      and l.idempotency_key = p_idempotency_key
      and l.operation_type = 'sale_revenue'
      and l.reference_id = p_order_id;
    if not found then
      raise exception 'fulfilled order has no matching ledger entry' using errcode = '23514';
    end if;

    select w.coins into v_balance
    from public.player_wallets w where w.player_id = p_player_id;

    select i.quantity into v_quantity_after
    from public.player_inventory i
    where i.player_id = p_player_id
      and i.item_code = v_order.product_code
      and i.unit = 'units';

    select i.quantity into v_bread_after
    from public.player_inventory i
    where i.player_id = p_player_id
      and i.item_code = 'BREAD_HOUSE'
      and i.unit = 'units';

    return query select
      p_order_id, v_ledger_id, v_balance, v_order.product_code,
      coalesce(v_quantity_after, 0), coalesce(v_bread_after, 0);
    return;
  end if;

  select j.* into v_job
  from public.production_jobs j
  where j.id = p_production_job_id and j.player_id = p_player_id
  for update;
  if not found or v_job.status <> 'completed' then
    raise exception 'completed production job for this player is required' using errcode = '23514';
  end if;

  select r.* into v_recipe
  from public.recipe_versions r
  where r.recipe_code = v_job.recipe_code and r.version = v_job.recipe_version;
  if not found
    or v_recipe.output_item_code is distinct from v_order.product_code
    or v_recipe.output_quantity < v_order.quantity then
    raise exception 'completed production output does not match customer order' using errcode = '23514';
  end if;

  update public.player_inventory i
  set quantity = i.quantity - v_order.quantity,
      updated_at = clock_timestamp()
  where i.player_id = p_player_id
    and i.item_code = v_order.product_code
    and i.unit = 'units'
    and i.quantity >= v_order.quantity
  returning i.quantity into v_quantity_after;
  if not found then
    raise exception 'insufficient finished product inventory' using errcode = '23514';
  end if;

  insert into public.economy_ledger (
    player_id, operation_type, amount_coins, item_code,
    quantity_delta, reference_id, idempotency_key, reason
  )
  values (
    p_player_id, 'adjustment', 0, v_order.product_code,
    -v_order.quantity, p_order_id,
    'order:' || p_order_id::text || ':inventory',
    'Finished product delivered for customer order'
  );

  select x.ledger_id, x.balance_after
    into v_ledger_id, v_balance
  from public.apply_coin_transaction_internal(
    p_player_id, 'sale_revenue', v_order.reward_coins,
    p_idempotency_key, p_order_id, 'Customer order fulfillment'
  ) x;

  update public.customer_orders
  set status = 'fulfilled',
      fulfilled_at = clock_timestamp(),
      fulfilled_job_id = p_production_job_id,
      fulfillment_idempotency_key = p_idempotency_key
  where id = p_order_id and player_id = p_player_id;

  select i.quantity into v_bread_after
  from public.player_inventory i
  where i.player_id = p_player_id
    and i.item_code = 'BREAD_HOUSE'
    and i.unit = 'units';

  return query select
    p_order_id, v_ledger_id, v_balance, v_order.product_code,
    v_quantity_after, coalesce(v_bread_after, 0);
end;
$$;

revoke all on function public.fulfill_customer_order(uuid, uuid, uuid, text)
  from public, anon, authenticated, service_role;
grant execute on function public.fulfill_customer_order(uuid, uuid, uuid, text)
  to service_role;

commit;
