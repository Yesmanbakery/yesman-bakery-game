-- YESMAN BAKERY — idempotent starter inventory
-- New players receive the initial flour stock exactly once.

begin;

create or replace function public.initialize_player_inventory(p_player_id uuid)
returns bigint
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_inserted integer;
  v_quantity bigint;
begin
  if not exists (
    select 1 from public.players p
    where p.id = p_player_id and p.status = 'active'
  ) then
    raise exception 'active player not found' using errcode = 'P0002';
  end if;

  insert into public.player_inventory (player_id, item_code, quantity, unit)
  values (p_player_id, 'WHEAT_FLOUR', 12000, 'grams')
  on conflict (player_id, item_code) do nothing;

  get diagnostics v_inserted = row_count;

  if v_inserted = 1 then
    insert into public.economy_ledger (
      player_id, operation_type, amount_coins, item_code,
      quantity_delta, idempotency_key, reason
    )
    values (
      p_player_id, 'adjustment', 0, 'WHEAT_FLOUR',
      12000, 'starter-flour-v1', 'Initial flour inventory grant'
    );
  end if;

  select i.quantity into v_quantity
  from public.player_inventory i
  where i.player_id = p_player_id
    and i.item_code = 'WHEAT_FLOUR';

  return v_quantity;
end;
$$;

revoke all on public.player_inventory from service_role;
grant select on public.player_inventory to service_role;

revoke all on function public.initialize_player_inventory(uuid)
  from public, anon, authenticated;
grant execute on function public.initialize_player_inventory(uuid) to service_role;

commit;
