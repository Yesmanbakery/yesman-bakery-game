-- YESMAN BAKERY — marketplace cancellation idempotency
-- Persist and validate the cancellation key per seller/listing.
-- Additive migration; no remote database is changed by committing this file.

begin;

alter table public.marketplace_listings
  add column cancel_idempotency_key text;

alter table public.marketplace_listings
  add constraint marketplace_listings_cancel_key_check
  check (
    cancel_idempotency_key is null
    or length(cancel_idempotency_key) between 1 and 128
  );

create unique index marketplace_listings_cancel_key_uidx
  on public.marketplace_listings(seller_player_id, cancel_idempotency_key)
  where cancel_idempotency_key is not null;

create or replace function public.marketplace_cancel(
  p_seller_player_id uuid,
  p_listing_id uuid,
  p_idempotency_key text
)
returns table (listing_id uuid, status text)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_listing public.marketplace_listings%rowtype;
  v_player_status text;
  v_key_listing_id uuid;
begin
  if p_idempotency_key is null
    or length(p_idempotency_key) not between 1 and 128 then
    raise exception 'invalid idempotency key' using errcode = '22023';
  end if;

  -- Serialize this seller's cancellation operations, including key reuse checks.
  select p.status into v_player_status
  from public.players p
  where p.id = p_seller_player_id
  for update;
  if not found or v_player_status <> 'active' then
    raise exception 'active seller not found' using errcode = 'P0002';
  end if;

  select l.* into v_listing
  from public.marketplace_listings l
  where l.id = p_listing_id
    and l.seller_player_id = p_seller_player_id
  for update;
  if not found then
    raise exception 'listing not found' using errcode = 'P0002';
  end if;

  if v_listing.status = 'cancelled' then
    if v_listing.cancel_idempotency_key is distinct from p_idempotency_key then
      raise exception 'cancellation idempotency key does not match original request'
        using errcode = '22023';
    end if;
    return query select v_listing.id, v_listing.status;
    return;
  end if;

  if v_listing.status <> 'active' then
    raise exception 'listing is not active' using errcode = '23514';
  end if;

  -- A key belongs to exactly one cancellation for this seller.
  select l.id into v_key_listing_id
  from public.marketplace_listings l
  where l.seller_player_id = p_seller_player_id
    and l.cancel_idempotency_key = p_idempotency_key
  for update;
  if found and v_key_listing_id <> p_listing_id then
    raise exception 'cancellation idempotency key already used for another listing'
      using errcode = '22023';
  end if;

  insert into public.player_inventory (player_id, item_code, quantity, unit)
  values (p_seller_player_id, v_listing.item_code, v_listing.quantity, v_listing.unit)
  on conflict (player_id, item_code) do update
    set quantity = public.player_inventory.quantity + excluded.quantity,
        updated_at = clock_timestamp()
    where public.player_inventory.unit = excluded.unit;

  if not found then
    raise exception 'inventory unit mismatch' using errcode = '23514';
  end if;

  update public.marketplace_listings
  set status = 'cancelled',
      cancelled_at = clock_timestamp(),
      cancel_idempotency_key = p_idempotency_key
  where id = p_listing_id
    and seller_player_id = p_seller_player_id
    and status = 'active';

  if not found then
    raise exception 'listing state changed during cancellation' using errcode = '23514';
  end if;

  insert into public.economy_ledger (
    player_id, operation_type, amount_coins, item_code, quantity_delta,
    reference_id, idempotency_key, reason
  )
  values (
    p_seller_player_id, 'adjustment', 0, v_listing.item_code, v_listing.quantity,
    p_listing_id, 'marketplace:listing:' || p_listing_id::text || ':return',
    'Cancelled marketplace listing returned to inventory'
  );

  return query select p_listing_id, 'cancelled'::text;
end;
$$;

revoke all on function public.marketplace_cancel(uuid, uuid, text)
  from public, anon, authenticated, service_role;
grant execute on function public.marketplace_cancel(uuid, uuid, text)
  to service_role;

commit;
