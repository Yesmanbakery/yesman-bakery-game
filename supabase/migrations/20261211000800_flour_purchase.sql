-- YESMAN BAKERY — atomic flour purchase
-- Fixed MVP price: 5 game coins per kilogram; maximum 10 kg per request.

begin;

create or replace function public.purchase_flour(
  p_player_id uuid,
  p_kilograms integer,
  p_idempotency_key text
)
returns table (
  ledger_id uuid,
  balance_after bigint,
  flour_after bigint,
  kilograms integer,
  cost_coins bigint
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
  v_balance bigint;
  v_flour bigint;
  v_cost bigint;
  v_grams bigint;
  v_existing public.economy_ledger%rowtype;
  v_ledger_id uuid;
begin
  if p_kilograms is null or p_kilograms not between 1 and 10 then
    raise exception 'flour quantity must be between 1 and 10 kilograms'
      using errcode = '22023';
  end if;

  if p_idempotency_key is null
    or p_idempotency_key !~ '^[A-Za-z0-9._:-]{1,80}$' then
    raise exception 'invalid idempotency key' using errcode = '22023';
  end if;

  v_grams := p_kilograms::bigint * 1000;
  v_cost := p_kilograms::bigint * 5;

  -- Serialize all economic actions for this player before checking idempotency.
  select p.status into v_status
  from public.players p
  where p.id = p_player_id
  for update;

  if not found or v_status <> 'active' then
    raise exception 'active player not found' using errcode = 'P0002';
  end if;

  select w.coins into v_balance
  from public.player_wallets w
  where w.player_id = p_player_id
  for update;

  if not found then
    raise exception 'player wallet not found' using errcode = 'P0002';
  end if;

  select i.quantity into v_flour
  from public.player_inventory i
  where i.player_id = p_player_id
    and i.item_code = 'WHEAT_FLOUR'
    and i.unit = 'grams'
  for update;

  if not found then
    raise exception 'player flour inventory not found' using errcode = 'P0002';
  end if;

  select l.* into v_existing
  from public.economy_ledger l
  where l.player_id = p_player_id
    and l.idempotency_key = p_idempotency_key;

  if found then
    if v_existing.operation_type is distinct from 'purchase'
      or v_existing.amount_coins is distinct from -v_cost
      or v_existing.item_code is distinct from 'WHEAT_FLOUR'
      or v_existing.quantity_delta is distinct from v_grams
      or v_existing.reason is distinct from 'Flour purchase' then
      raise exception 'idempotency key reused with a different purchase'
        using errcode = '22023';
    end if;

    return query select v_existing.id, v_balance, v_flour, p_kilograms, v_cost;
    return;
  end if;

  if v_balance < v_cost then
    raise exception 'insufficient coins' using errcode = '23514';
  end if;

  if v_flour > 9223372036854775807 - v_grams then
    raise exception 'flour inventory limit exceeded' using errcode = '23514';
  end if;

  update public.player_wallets
  set coins = coins - v_cost,
      version = version + 1,
      updated_at = clock_timestamp()
  where player_id = p_player_id
  returning coins into v_balance;

  update public.player_inventory
  set quantity = quantity + v_grams,
      updated_at = clock_timestamp()
  where player_id = p_player_id
    and item_code = 'WHEAT_FLOUR'
    and unit = 'grams'
  returning quantity into v_flour;

  insert into public.economy_ledger (
    player_id, operation_type, amount_coins, item_code,
    quantity_delta, idempotency_key, reason
  )
  values (
    p_player_id, 'purchase', -v_cost, 'WHEAT_FLOUR',
    v_grams, p_idempotency_key, 'Flour purchase'
  )
  returning id into v_ledger_id;

  return query select v_ledger_id, v_balance, v_flour, p_kilograms, v_cost;
end;
$$;

revoke all on function public.purchase_flour(uuid, integer, text)
  from public, anon, authenticated, service_role;
grant execute on function public.purchase_flour(uuid, integer, text)
  to service_role;

commit;
