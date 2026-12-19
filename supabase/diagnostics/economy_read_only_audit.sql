-- YESMAN BAKERY — read-only economy reconciliation diagnostics
-- Run only against a LOCAL disposable Supabase development database.
-- This file contains SELECT statements only; it does not modify game data.
-- Do not point this script at production or a live player database without explicit approval.

begin;
set transaction read only;

-- 1. Wallet balance versus the sum of monetary ledger entries.
select
  p.id as player_id,
  coalesce(w.coins, 0) as wallet_coins,
  coalesce(sum(l.amount_coins), 0) as ledger_coins,
  coalesce(w.coins, 0) - coalesce(sum(l.amount_coins), 0) as difference
from public.players p
left join public.player_wallets w on w.player_id = p.id
left join public.economy_ledger l on l.player_id = p.id
group by p.id, w.coins
having coalesce(w.coins, 0) <> coalesce(sum(l.amount_coins), 0)
order by p.id;

-- 2. Monetary ledger totals by operation type.
-- Inventory-only movements normally have amount_coins = 0.
select
  operation_type,
  count(*) as entries,
  sum(amount_coins) as net_coins,
  sum(quantity_delta) filter (where quantity_delta is not null) as net_item_quantity_delta
from public.economy_ledger
group by operation_type
order by operation_type;

-- 3. Inventory quantity versus the sum of ledger quantity deltas by item.
-- Any returned row needs investigation before treating the inventory as reconciled.
select
  i.player_id,
  i.item_code,
  i.unit,
  i.quantity as inventory_quantity,
  coalesce(sum(l.quantity_delta), 0) as ledger_quantity,
  i.quantity - coalesce(sum(l.quantity_delta), 0) as difference
from public.player_inventory i
left join public.economy_ledger l
  on l.player_id = i.player_id
 and l.item_code = i.item_code
group by i.player_id, i.item_code, i.unit, i.quantity
having i.quantity <> coalesce(sum(l.quantity_delta), 0)
order by i.player_id, i.item_code;

-- 4. Ledger item balances for items that have ledger activity but no inventory row.
select
  l.player_id,
  l.item_code,
  sum(l.quantity_delta) as ledger_quantity,
  count(*) as entries
from public.economy_ledger l
left join public.player_inventory i
  on i.player_id = l.player_id
 and i.item_code = l.item_code
where l.item_code is not null
  and i.player_id is null
group by l.player_id, l.item_code
having sum(l.quantity_delta) <> 0
order by l.player_id, l.item_code;

-- 5. Fulfilled orders versus their sale-revenue ledger entries.
select
  o.id as order_id,
  o.player_id,
  o.reward_coins,
  count(l.id) as sale_entries,
  coalesce(sum(l.amount_coins), 0) as recorded_sale_coins
from public.customer_orders o
left join public.economy_ledger l
  on l.player_id = o.player_id
 and l.reference_id = o.id
 and l.operation_type = 'sale_revenue'
where o.status = 'fulfilled'
group by o.id, o.player_id, o.reward_coins
having count(l.id) <> 1
    or coalesce(sum(l.amount_coins), 0) <> o.reward_coins
order by o.player_id, o.id;

-- 6. Production jobs versus their operating-cost ledger entries.
select
  j.id as job_id,
  j.player_id,
  j.reserved_operating_cost_coins,
  count(l.id) as operating_entries,
  coalesce(sum(l.amount_coins), 0) as recorded_operating_coins
from public.production_jobs j
left join public.economy_ledger l
  on l.player_id = j.player_id
 and l.reference_id = j.id
 and l.operation_type = 'operating_cost'
where j.status in ('queued', 'processing', 'completed', 'cancelled')
group by j.id, j.player_id, j.reserved_operating_cost_coins
having count(l.id) <> 1
    or coalesce(sum(l.amount_coins), 0) <> -j.reserved_operating_cost_coins
order by j.player_id, j.id;

-- 7. Production job input reservations versus their ingredient ledger entries.
select
  j.id as job_id,
  j.player_id,
  i.item_code,
  i.unit,
  i.quantity as recorded_input_quantity,
  coalesce(sum(l.quantity_delta), 0) as ledger_input_quantity
from public.production_jobs j
join public.production_job_inputs i on i.job_id = j.id
left join public.economy_ledger l
  on l.player_id = j.player_id
 and l.reference_id = j.id
 and l.item_code = i.item_code
 and l.operation_type = 'ingredient_reservation'
group by j.id, j.player_id, i.item_code, i.unit, i.quantity
having coalesce(sum(l.quantity_delta), 0) <> -i.quantity
order by j.player_id, j.id, i.item_code;

-- 9. Marketplace listing reservation/return ledger must match listing state.
-- Active and sold listings retain the reservation; cancelled listings also have one return.
select
  l.id as listing_id,
  l.seller_player_id,
  l.item_code,
  l.quantity,
  l.status,
  count(*) filter (
    where e.idempotency_key = 'marketplace:listing:' || l.id::text || ':reserve'
      and e.quantity_delta = -l.quantity
  ) as reserve_entries,
  count(*) filter (
    where e.idempotency_key = 'marketplace:listing:' || l.id::text || ':return'
      and e.quantity_delta = l.quantity
  ) as return_entries
from public.marketplace_listings l
left join public.economy_ledger e
  on e.player_id = l.seller_player_id
 and e.reference_id = l.id
 and e.operation_type = 'adjustment'
 and e.item_code = l.item_code
group by l.id, l.seller_player_id, l.item_code, l.quantity, l.status
having count(*) filter (
         where e.idempotency_key = 'marketplace:listing:' || l.id::text || ':reserve'
           and e.quantity_delta = -l.quantity
       ) <> 1
    or count(*) filter (
         where e.idempotency_key = 'marketplace:listing:' || l.id::text || ':return'
           and e.quantity_delta = l.quantity
       ) <> case when l.status = 'cancelled' then 1 else 0 end
order by l.seller_player_id, l.id;

-- 10. Every marketplace purchase must have exactly one matching buyer debit
-- and one seller credit for the exact purchase price.
select
  p.id as purchase_id,
  p.buyer_player_id,
  p.seller_player_id,
  p.price_coins,
  count(e.id) filter (
    where e.player_id = p.buyer_player_id
      and e.operation_type = 'marketplace_purchase'
      and e.amount_coins = -p.price_coins
  ) as buyer_debits,
  count(e.id) filter (
    where e.player_id = p.seller_player_id
      and e.operation_type = 'marketplace_sale'
      and e.amount_coins = p.price_coins
  ) as seller_credits
from public.marketplace_purchases p
left join public.economy_ledger e
  on e.reference_id = p.id
 and e.operation_type in ('marketplace_purchase', 'marketplace_sale')
group by p.id, p.buyer_player_id, p.seller_player_id, p.price_coins
having count(e.id) filter (
         where e.player_id = p.buyer_player_id
           and e.operation_type = 'marketplace_purchase'
           and e.amount_coins = -p.price_coins
       ) <> 1
    or count(e.id) filter (
         where e.player_id = p.seller_player_id
           and e.operation_type = 'marketplace_sale'
           and e.amount_coins = p.price_coins
       ) <> 1
order by p.id;

-- 11. Every purchase must have exactly one buyer item credit and one seller
-- reservation-consumption marker; the seller marker is zero because the item
-- was already removed from inventory when the listing was published.
select
  p.id as purchase_id,
  p.buyer_player_id,
  p.seller_player_id,
  p.item_code,
  p.quantity,
  count(e.id) filter (
    where e.player_id = p.buyer_player_id
      and e.quantity_delta = p.quantity
      and e.idempotency_key = 'marketplace:purchase:' || p.id::text || ':buyer-stock'
  ) as buyer_item_credits,
  count(e.id) filter (
    where e.player_id = p.seller_player_id
      and e.quantity_delta = 0
      and e.idempotency_key = 'marketplace:purchase:' || p.id::text || ':seller-stock'
  ) as seller_reservation_markers
from public.marketplace_purchases p
left join public.economy_ledger e
  on e.reference_id = p.id
 and e.operation_type = 'adjustment'
 and e.item_code = p.item_code
group by p.id, p.buyer_player_id, p.seller_player_id, p.item_code, p.quantity
having count(e.id) filter (
         where e.player_id = p.buyer_player_id
           and e.quantity_delta = p.quantity
           and e.idempotency_key = 'marketplace:purchase:' || p.id::text || ':buyer-stock'
       ) <> 1
    or count(e.id) filter (
         where e.player_id = p.seller_player_id
           and e.quantity_delta = 0
           and e.idempotency_key = 'marketplace:purchase:' || p.id::text || ':seller-stock'
       ) <> 1
order by p.id;

-- 8. Idempotency key collisions should be impossible under the current unique constraint.
-- This query is a defensive check in case constraints changed or data was imported.
select player_id, idempotency_key, count(*) as entries
from public.economy_ledger
group by player_id, idempotency_key
having count(*) > 1
order by player_id, idempotency_key;

rollback;
