-- YESMAN BAKERY — player-to-player marketplace foundation
-- Design implementation v0.1: internal coins only; no PAN or cash-out.
-- Apply only to a dedicated development database after review.

begin;

create table public.marketplace_tradeable_items (
  item_code text primary key,
  display_name text not null check (length(btrim(display_name)) between 1 and 80),
  unit text not null check (unit in ('grams', 'units')),
  is_enabled boolean not null default false,
  created_at timestamptz not null default now()
);

-- Only finished bread is enabled initially. Ingredients and currencies are not tradable.
insert into public.marketplace_tradeable_items (item_code, display_name, unit, is_enabled)
values ('BREAD_HOUSE', 'Pan de la casa', 'units', true)
on conflict (item_code) do update
set display_name = excluded.display_name,
    unit = excluded.unit,
    is_enabled = excluded.is_enabled;

create table public.marketplace_purchases (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null,
  buyer_player_id uuid not null references public.players(id) on delete restrict,
  seller_player_id uuid not null references public.players(id) on delete restrict,
  item_code text not null references public.marketplace_tradeable_items(item_code) on delete restrict,
  quantity bigint not null check (quantity > 0),
  price_coins bigint not null check (price_coins > 0),
  created_at timestamptz not null default now(),
  unique (buyer_player_id, idempotency_key)
);

-- Add idempotency after table creation for clarity.
alter table public.marketplace_purchases
  add column idempotency_key text not null
    check (length(idempotency_key) between 1 and 128);

create table public.marketplace_listings (
  id uuid primary key default gen_random_uuid(),
  seller_player_id uuid not null references public.players(id) on delete restrict,
  item_code text not null references public.marketplace_tradeable_items(item_code) on delete restrict,
  quantity bigint not null check (quantity > 0),
  unit text not null check (unit in ('grams', 'units')),
  price_coins bigint not null check (price_coins > 0),
  status text not null default 'active'
    check (status in ('active', 'sold', 'cancelled')),
  idempotency_key text not null check (length(idempotency_key) between 1 and 128),
  purchase_id uuid references public.marketplace_purchases(id) on delete restrict,
  created_at timestamptz not null default now(),
  sold_at timestamptz,
  cancelled_at timestamptz,
  unique (seller_player_id, idempotency_key),
  check (
    (status = 'active' and purchase_id is null and sold_at is null and cancelled_at is null)
    or (status = 'sold' and purchase_id is not null and sold_at is not null and cancelled_at is null)
    or (status = 'cancelled' and purchase_id is null and sold_at is null and cancelled_at is not null)
  )
);

alter table public.marketplace_purchases
  add constraint marketplace_purchases_listing_fk
  foreign key (listing_id) references public.marketplace_listings(id) on delete restrict;

create index marketplace_listings_active_created_idx
  on public.marketplace_listings(created_at desc)
  where status = 'active';

alter table public.marketplace_tradeable_items enable row level security;
alter table public.marketplace_listings enable row level security;
alter table public.marketplace_purchases enable row level security;

revoke all on public.marketplace_tradeable_items, public.marketplace_listings,
  public.marketplace_purchases from public, anon, authenticated, service_role;
grant select on public.marketplace_tradeable_items to service_role;
grant select on public.marketplace_listings, public.marketplace_purchases to service_role;

alter table public.economy_ledger drop constraint economy_ledger_operation_type_check;
alter table public.economy_ledger
  add constraint economy_ledger_operation_type_check
  check (operation_type in (
    'starter_grant', 'ingredient_reservation', 'operating_cost',
    'sale_revenue', 'purchase', 'reward', 'adjustment',
    'marketplace_purchase', 'marketplace_sale'
  ));

alter table public.economy_ledger drop constraint economy_ledger_amount_sign_check;
alter table public.economy_ledger
  add constraint economy_ledger_amount_sign_check
  check (
    (operation_type in ('starter_grant', 'sale_revenue', 'reward', 'marketplace_sale') and amount_coins >= 0)
    or (operation_type in ('ingredient_reservation', 'operating_cost', 'purchase', 'marketplace_purchase') and amount_coins <= 0)
    or operation_type = 'adjustment'
  );

create or replace function public.marketplace_publish(
  p_seller_player_id uuid,
  p_item_code text,
  p_quantity bigint,
  p_price_coins bigint,
  p_idempotency_key text
)
returns table (listing_id uuid, status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_player_status text;
  v_item public.marketplace_tradeable_items%rowtype;
  v_existing public.marketplace_listings%rowtype;
  v_listing_id uuid;
  v_available bigint;
  v_active_count integer;
begin
  if p_quantity is null or p_quantity <= 0
    or p_price_coins is null or p_price_coins <= 0
    or p_idempotency_key is null or length(p_idempotency_key) not between 1 and 128 then
    raise exception 'invalid listing parameters' using errcode = '22023';
  end if;

  select p.status into v_player_status
  from public.players p
  where p.id = p_seller_player_id
  for update;
  if not found or v_player_status <> 'active' then
    raise exception 'active seller not found' using errcode = 'P0002';
  end if;

  select l.* into v_existing
  from public.marketplace_listings l
  where l.seller_player_id = p_seller_player_id
    and l.idempotency_key = p_idempotency_key
  for update;
  if found then
    if v_existing.item_code is distinct from p_item_code
      or v_existing.quantity is distinct from p_quantity
      or v_existing.price_coins is distinct from p_price_coins then
      raise exception 'listing idempotency key reused with different parameters'
        using errcode = '22023';
    end if;
    return query select v_existing.id, v_existing.status;
    return;
  end if;

  select t.* into v_item
  from public.marketplace_tradeable_items t
  where t.item_code = p_item_code and t.is_enabled
  for share;
  if not found then
    raise exception 'item is not tradeable' using errcode = '23514';
  end if;

  select count(*)::integer into v_active_count
  from public.marketplace_listings l
  where l.seller_player_id = p_seller_player_id and l.status = 'active';
  if v_active_count >= 5 then
    raise exception 'active listing limit reached' using errcode = '23514';
  end if;

  select i.quantity into v_available
  from public.player_inventory i
  where i.player_id = p_seller_player_id
    and i.item_code = p_item_code
    and i.unit = v_item.unit
  for update;
  if not found or v_available < p_quantity then
    raise exception 'insufficient available item quantity' using errcode = '23514';
  end if;

  update public.player_inventory
  set quantity = quantity - p_quantity,
      updated_at = clock_timestamp()
  where player_id = p_seller_player_id
    and item_code = p_item_code
    and quantity >= p_quantity;
  if not found then
    raise exception 'insufficient available item quantity' using errcode = '23514';
  end if;

  insert into public.marketplace_listings (
    seller_player_id, item_code, quantity, unit, price_coins, idempotency_key
  )
  values (
    p_seller_player_id, p_item_code, p_quantity, v_item.unit, p_price_coins, p_idempotency_key
  )
  returning id into v_listing_id;

  insert into public.economy_ledger (
    player_id, operation_type, amount_coins, item_code, quantity_delta,
    reference_id, idempotency_key, reason
  )
  values (
    p_seller_player_id, 'adjustment', 0, p_item_code, -p_quantity,
    v_listing_id, 'marketplace:listing:' || v_listing_id::text || ':reserve',
    'Item reserved for marketplace listing'
  );

  return query select v_listing_id, 'active'::text;
end;
$$;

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
declare
  v_listing public.marketplace_listings%rowtype;
  v_player_status text;
begin
  if p_idempotency_key is null or length(p_idempotency_key) not between 1 and 128 then
    raise exception 'invalid idempotency key' using errcode = '22023';
  end if;

  select p.status into v_player_status
  from public.players p
  where p.id = p_seller_player_id
  for update;
  if not found or v_player_status <> 'active' then
    raise exception 'active seller not found' using errcode = 'P0002';
  end if;

  select l.* into v_listing
  from public.marketplace_listings l
  where l.id = p_listing_id and l.seller_player_id = p_seller_player_id
  for update;
  if not found then
    raise exception 'listing not found' using errcode = 'P0002';
  end if;

  if v_listing.status = 'cancelled' then
    return query select v_listing.id, v_listing.status;
    return;
  end if;
  if v_listing.status <> 'active' then
    raise exception 'listing is not active' using errcode = '23514';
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
  set status = 'cancelled', cancelled_at = clock_timestamp()
  where id = p_listing_id and status = 'active';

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

create or replace function public.marketplace_buy(
  p_buyer_player_id uuid,
  p_listing_id uuid,
  p_idempotency_key text
)
returns table (purchase_id uuid, balance_after bigint, item_code text, quantity bigint)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_buyer_status text;
  v_listing public.marketplace_listings%rowtype;
  v_existing public.marketplace_purchases%rowtype;
  v_purchase_id uuid;
  v_buyer_balance bigint;
  v_item public.marketplace_tradeable_items%rowtype;
  v_locked_wallet uuid;
begin
  if p_idempotency_key is null or length(p_idempotency_key) not between 1 and 128 then
    raise exception 'invalid idempotency key' using errcode = '22023';
  end if;

  select p.status into v_buyer_status
  from public.players p
  where p.id = p_buyer_player_id
  for update;
  if not found or v_buyer_status <> 'active' then
    raise exception 'active buyer not found' using errcode = 'P0002';
  end if;

  select x.* into v_existing
  from public.marketplace_purchases x
  where x.buyer_player_id = p_buyer_player_id
    and x.idempotency_key = p_idempotency_key;
  if found then
    if v_existing.listing_id is distinct from p_listing_id then
      raise exception 'purchase idempotency key reused for a different listing'
        using errcode = '22023';
    end if;
    select w.coins into v_buyer_balance
    from public.player_wallets w where w.player_id = p_buyer_player_id;
    return query select v_existing.id, v_buyer_balance, v_existing.item_code, v_existing.quantity;
    return;
  end if;

  select l.* into v_listing
  from public.marketplace_listings l
  where l.id = p_listing_id
  for update;
  if not found or v_listing.status <> 'active' then
    raise exception 'active listing not found' using errcode = 'P0002';
  end if;
  if v_listing.seller_player_id = p_buyer_player_id then
    raise exception 'seller cannot buy own listing' using errcode = '22023';
  end if;

  select p.status into v_buyer_status
  from public.players p
  where p.id = v_listing.seller_player_id;
  if not found or v_buyer_status <> 'active' then
    raise exception 'active seller not found' using errcode = 'P0002';
  end if;

  -- Lock both wallets in deterministic UUID order.
  for v_locked_wallet in
    select w.player_id
    from public.player_wallets w
    where w.player_id in (p_buyer_player_id, v_listing.seller_player_id)
    order by w.player_id
    for update
  loop
    null;
  end loop;

  if (select count(*) from public.player_wallets w
      where w.player_id in (p_buyer_player_id, v_listing.seller_player_id)) <> 2 then
    raise exception 'buyer or seller wallet not found' using errcode = 'P0002';
  end if;

  select w.coins into v_buyer_balance
  from public.player_wallets w where w.player_id = p_buyer_player_id;

  if v_buyer_balance < v_listing.price_coins then
    raise exception 'insufficient coins' using errcode = '23514';
  end if;

  select t.* into v_item
  from public.marketplace_tradeable_items t
  where t.item_code = v_listing.item_code and t.is_enabled
  for share;
  if not found or v_item.unit is distinct from v_listing.unit then
    raise exception 'listed item is no longer tradeable' using errcode = '23514';
  end if;

  insert into public.marketplace_purchases (
    listing_id, buyer_player_id, seller_player_id,
    item_code, quantity, price_coins, idempotency_key
  )
  values (
    p_listing_id, p_buyer_player_id, v_listing.seller_player_id,
    v_listing.item_code, v_listing.quantity, v_listing.price_coins, p_idempotency_key
  )
  returning id into v_purchase_id;

  update public.player_wallets
  set coins = coins - v_listing.price_coins,
      version = version + 1,
      updated_at = clock_timestamp()
  where player_id = p_buyer_player_id
    and coins >= v_listing.price_coins
  returning coins into v_buyer_balance;
  if not found then
    raise exception 'insufficient coins' using errcode = '23514';
  end if;

  update public.player_wallets
  set coins = coins + v_listing.price_coins,
      version = version + 1,
      updated_at = clock_timestamp()
  where player_id = v_listing.seller_player_id;

  insert into public.economy_ledger (
    player_id, operation_type, amount_coins, reference_id, idempotency_key, reason
  )
  values
    (p_buyer_player_id, 'marketplace_purchase', -v_listing.price_coins,
     v_purchase_id, 'marketplace:purchase:' || v_purchase_id::text || ':buyer',
     'Purchase from another player'),
    (v_listing.seller_player_id, 'marketplace_sale', v_listing.price_coins,
     v_purchase_id, 'marketplace:purchase:' || v_purchase_id::text || ':seller',
     'Sale to another player');

  insert into public.player_inventory (player_id, item_code, quantity, unit)
  values (p_buyer_player_id, v_listing.item_code, v_listing.quantity, v_listing.unit)
  on conflict (player_id, item_code) do update
    set quantity = public.player_inventory.quantity + excluded.quantity,
        updated_at = clock_timestamp()
    where public.player_inventory.unit = excluded.unit;
  if not found then
    raise exception 'buyer inventory unit mismatch' using errcode = '23514';
  end if;

  insert into public.economy_ledger (
    player_id, operation_type, amount_coins, item_code, quantity_delta,
    reference_id, idempotency_key, reason
  )
  values (
    v_listing.seller_player_id, 'adjustment', 0, v_listing.item_code, 0,
    v_purchase_id, 'marketplace:purchase:' || v_purchase_id::text || ':seller-stock',
    'Marketplace item transferred from reserved listing'
  ),
  (
    p_buyer_player_id, 'adjustment', 0, v_listing.item_code, v_listing.quantity,
    v_purchase_id, 'marketplace:purchase:' || v_purchase_id::text || ':buyer-stock',
    'Marketplace item received from seller'
  );

  update public.marketplace_listings
  set status = 'sold', purchase_id = v_purchase_id, sold_at = clock_timestamp()
  where id = p_listing_id and status = 'active';
  if not found then
    raise exception 'listing state changed during purchase' using errcode = '23514';
  end if;

  return query select v_purchase_id, v_buyer_balance, v_listing.item_code, v_listing.quantity;
end;
$$;

revoke all on function public.marketplace_publish(uuid, text, bigint, bigint, text)
  from public, anon, authenticated, service_role;
revoke all on function public.marketplace_cancel(uuid, uuid, text)
  from public, anon, authenticated, service_role;
revoke all on function public.marketplace_buy(uuid, uuid, text)
  from public, anon, authenticated, service_role;

grant execute on function public.marketplace_publish(uuid, text, bigint, bigint, text) to service_role;
grant execute on function public.marketplace_cancel(uuid, uuid, text) to service_role;
grant execute on function public.marketplace_buy(uuid, uuid, text) to service_role;

commit;
