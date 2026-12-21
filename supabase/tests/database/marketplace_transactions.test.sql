-- YESMAN BAKERY — marketplace transactional behavior tests
-- Synthetic fixtures only. Run on a local disposable Supabase test database.
-- The enclosing transaction is rolled back; no player data is retained.

begin;

create extension if not exists pgtap with schema extensions;
select plan(53);

-- The marketplace RPCs are backend-only: PUBLIC, anon and authenticated must
-- not execute them; service_role must retain explicit EXECUTE permission.
select ok((
  select bool_and(not has_function_privilege('anon', f.oid, 'EXECUTE'))
  from unnest(array[
    'public.marketplace_publish(uuid,text,bigint,bigint,text)'::regprocedure,
    'public.marketplace_cancel(uuid,uuid,text)'::regprocedure,
    'public.marketplace_buy(uuid,uuid,text)'::regprocedure
  ]) as f(oid)
), 'anon cannot execute marketplace RPCs');

select ok((
  select bool_and(not has_function_privilege('authenticated', f.oid, 'EXECUTE'))
  from unnest(array[
    'public.marketplace_publish(uuid,text,bigint,bigint,text)'::regprocedure,
    'public.marketplace_cancel(uuid,uuid,text)'::regprocedure,
    'public.marketplace_buy(uuid,uuid,text)'::regprocedure
  ]) as f(oid)
), 'authenticated cannot execute marketplace RPCs');

select ok((
  select bool_and(has_function_privilege('service_role', f.oid, 'EXECUTE'))
  from unnest(array[
    'public.marketplace_publish(uuid,text,bigint,bigint,text)'::regprocedure,
    'public.marketplace_cancel(uuid,uuid,text)'::regprocedure,
    'public.marketplace_buy(uuid,uuid,text)'::regprocedure
  ]) as f(oid)
), 'service_role retains EXECUTE on marketplace RPCs');

select ok((
  select bool_and(not exists (
    select 1
    from pg_catalog.aclexplode(
      coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))
    ) as acl
    where acl.grantee = 0
      and acl.privilege_type = 'EXECUTE'
  ))
  from pg_catalog.pg_proc p
  where p.oid in (
    'public.marketplace_publish(uuid,text,bigint,bigint,text)'::regprocedure,
    'public.marketplace_cancel(uuid,uuid,text)'::regprocedure,
    'public.marketplace_buy(uuid,uuid,text)'::regprocedure
  )
), 'PUBLIC has no EXECUTE grant on marketplace RPCs');

insert into public.players (id, telegram_user_id, status)
values
 ('91000000-0000-4000-8000-000000000001','9100000000000000001','active'),
 ('91000000-0000-4000-8000-000000000002','9100000000000000002','active'),
 ('91000000-0000-4000-8000-000000000003','9100000000000000003','active');

insert into public.player_wallets (player_id, coins)
values
 ('91000000-0000-4000-8000-000000000001',100),
 ('91000000-0000-4000-8000-000000000002',100),
 ('91000000-0000-4000-8000-000000000003',10);

insert into public.player_inventory (player_id, item_code, quantity, unit)
values
 ('91000000-0000-4000-8000-000000000001','BREAD_HOUSE',10,'units'),
 ('91000000-0000-4000-8000-000000000001','WHEAT_FLOUR',5000,'grams'),
 ('91000000-0000-4000-8000-000000000003','BREAD_HOUSE',1,'units');

select lives_ok($q$
  select * from public.marketplace_publish(
    '91000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 3, 40, 'market-test-listing-1'
  );
$q$, 'seller can publish an enabled finished product');

select is(
  (select quantity from public.player_inventory
   where player_id='91000000-0000-4000-8000-000000000001' and item_code='BREAD_HOUSE'),
  7::bigint,
  'publishing reserves the listed quantity from seller inventory'
);

select is(
  (select count(*)::integer from public.marketplace_listings
   where seller_player_id='91000000-0000-4000-8000-000000000001' and status='active'),
  1,
  'published listing appears as active'
);

select throws_ok($q$
  select * from public.marketplace_publish(
    '91000000-0000-4000-8000-000000000001',
    'WHEAT_FLOUR', 100, 10, 'market-test-flour'
  );
$q$, '23514', null, 'non-tradeable ingredients cannot be listed');

select throws_ok($q$
  select * from public.marketplace_publish(
    '91000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 8, 10, 'market-test-overstock'
  );
$q$, '23514', null, 'seller cannot list more items than available');

select lives_ok($q$
  select * from public.marketplace_publish(
    '91000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 2, 25, 'market-test-listing-2'
  );
$q$, 'seller can create a second active listing');

select lives_ok($q$
  select * from public.marketplace_publish(
    '91000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 15, 'market-test-listing-3'
  );
$q$, 'seller can create a third active listing');

select lives_ok($q$
  select * from public.marketplace_publish(
    '91000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 15, 'market-test-listing-4'
  );
$q$, 'seller can create a fourth active listing');

select lives_ok($q$
  select * from public.marketplace_publish(
    '91000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 15, 'market-test-listing-5'
  );
$q$, 'seller can create a fifth active listing');

select throws_ok($q$
  select * from public.marketplace_publish(
    '91000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 15, 'market-test-listing-6'
  );
$q$, '23514', null, 'seller cannot exceed five active listings');

select throws_ok($q$
  select * from public.marketplace_buy(
    '91000000-0000-4000-8000-000000000001',
    (select id from public.marketplace_listings where idempotency_key='market-test-listing-1'),
    'market-test-self-buy'
  );
$q$, '22023', null, 'seller cannot buy own listing');

select lives_ok($q$
  select * from public.marketplace_buy(
    '91000000-0000-4000-8000-000000000002',
    (select id from public.marketplace_listings where idempotency_key='market-test-listing-1'),
    'market-test-purchase-1'
  );
$q$, 'another player can buy an active listing');

select is(
  (select coins from public.player_wallets where player_id='91000000-0000-4000-8000-000000000002'),
  60::bigint,
  'buyer is debited the exact listing price'
);

select is(
  (select coins from public.player_wallets where player_id='91000000-0000-4000-8000-000000000001'),
  140::bigint,
  'seller receives the exact listing price'
);

select is(
  (select quantity from public.player_inventory
   where player_id='91000000-0000-4000-8000-000000000002' and item_code='BREAD_HOUSE'),
  3::bigint,
  'buyer receives the listed quantity'
);

select is(
  (select status from public.marketplace_listings where idempotency_key='market-test-listing-1'),
  'sold'::text,
  'purchased listing becomes sold'
);

select lives_ok($q$
  select * from public.marketplace_buy(
    '91000000-0000-4000-8000-000000000002',
    (select id from public.marketplace_listings where idempotency_key='market-test-listing-1'),
    'market-test-purchase-1'
  );
$q$, 'identical purchase retry returns the original purchase');

select is(
  (select coins from public.player_wallets where player_id='91000000-0000-4000-8000-000000000002'),
  60::bigint,
  'purchase retry does not debit buyer twice'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where reference_id=(select id from public.marketplace_purchases where idempotency_key='market-test-purchase-1')
     and operation_type in ('marketplace_purchase','marketplace_sale')),
  2,
  'completed purchase has exactly one buyer debit and one seller credit ledger entry'
);

select throws_ok($q$
  select * from public.marketplace_buy(
    '91000000-0000-4000-8000-000000000003',
    (select id from public.marketplace_listings where idempotency_key='market-test-listing-2'),
    'market-test-insufficient-funds'
  );
$q$, '23514', null, 'buyer with insufficient coins cannot purchase');

select lives_ok($q$
  select * from public.marketplace_cancel(
    '91000000-0000-4000-8000-000000000001',
    (select id from public.marketplace_listings where idempotency_key='market-test-listing-2'),
    'market-test-cancel-2'
  );
$q$, 'seller can cancel an active listing');

select is(
  (select quantity from public.player_inventory
   where player_id='91000000-0000-4000-8000-000000000001' and item_code='BREAD_HOUSE'),
  4::bigint,
  'cancellation returns reserved items to seller inventory'
);

select lives_ok($q$
  select * from public.marketplace_cancel(
    '91000000-0000-4000-8000-000000000001',
    (select id from public.marketplace_listings where idempotency_key='market-test-listing-2'),
    'market-test-cancel-2'
  );
$q$, 'retry with the original cancellation key returns the cancelled listing');

select is(
  (select quantity from public.player_inventory
   where player_id='91000000-0000-4000-8000-000000000001' and item_code='BREAD_HOUSE'),
  4::bigint,
  'cancellation retry does not return inventory twice'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where reference_id=(select id from public.marketplace_listings where idempotency_key='market-test-listing-2')
     and idempotency_key='marketplace:listing:' ||
       (select id::text from public.marketplace_listings where idempotency_key='market-test-listing-2') || ':return'),
  1,
  'cancellation retry creates only one inventory-return ledger entry'
);

select is(
  (select cancel_idempotency_key
   from public.marketplace_listings where idempotency_key='market-test-listing-2'),
  'market-test-cancel-2',
  'listing persists its original cancellation key'
);

select throws_ok($q$
  select * from public.marketplace_cancel(
    '91000000-0000-4000-8000-000000000001',
    (select id from public.marketplace_listings where idempotency_key='market-test-listing-2'),
    'market-test-cancel-different'
  );
$q$, '22023', null, 'cancelled listing rejects a different retry key');

select throws_ok($q$
  select * from public.marketplace_cancel(
    '91000000-0000-4000-8000-000000000001',
    (select id from public.marketplace_listings where idempotency_key='market-test-listing-3'),
    'market-test-cancel-2'
  );
$q$, '22023', null, 'seller cannot reuse a cancellation key for another listing');

select is(
  (select status from public.marketplace_listings where idempotency_key='market-test-listing-3'),
  'active'::text,
  'rejected cancellation key reuse leaves the other listing active'
);

-- Force a failure after purchase creation and wallet updates, at the ledger write.
-- The RPC must roll the complete settlement back atomically.
create function public.marketplace_test_force_ledger_failure()
returns trigger
language plpgsql
as $$
begin
  if new.operation_type = 'marketplace_purchase' then
    raise exception 'forced marketplace rollback test failure'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger marketplace_test_force_ledger_failure
before insert on public.economy_ledger
for each row execute function public.marketplace_test_force_ledger_failure();

select lives_ok($q$
  select * from public.marketplace_publish(
    '91000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 20, 'market-test-rollback-listing'
  );
$q$, 'rollback fixture listing is published');

select throws_ok($q$
  select * from public.marketplace_buy(
    '91000000-0000-4000-8000-000000000002',
    (select id from public.marketplace_listings where idempotency_key='market-test-rollback-listing'),
    'market-test-rollback-purchase'
  );
$q$, 'P0001', null, 'forced ledger failure aborts the marketplace purchase');

select is(
  (select coins from public.player_wallets where player_id='91000000-0000-4000-8000-000000000002'),
  60::bigint,
  'rollback restores the buyer wallet balance'
);

select is(
  (select coins from public.player_wallets where player_id='91000000-0000-4000-8000-000000000001'),
  140::bigint,
  'rollback restores the seller wallet balance'
);

select is(
  (select status from public.marketplace_listings where idempotency_key='market-test-rollback-listing'),
  'active'::text,
  'rollback leaves the listing available'
);

select is(
  (select count(*)::integer from public.marketplace_purchases
   where idempotency_key='market-test-rollback-purchase'),
  0,
  'rollback removes the partially created purchase record'
);

select is(
  (select quantity from public.player_inventory
   where player_id='91000000-0000-4000-8000-000000000002' and item_code='BREAD_HOUSE'),
  3::bigint,
  'rollback prevents the buyer from receiving the item'
);

select is(
  (select quantity from public.player_inventory
   where player_id='91000000-0000-4000-8000-000000000001' and item_code='BREAD_HOUSE'),
  3::bigint,
  'rollback preserves the seller stock reservation'
);

drop trigger marketplace_test_force_ledger_failure on public.economy_ledger;
drop function public.marketplace_test_force_ledger_failure();


-- Exercise the same marketplace reconciliation predicates used by the read-only
-- diagnostic. First verify the valid fixtures produce no marketplace anomalies.
select is((
  select count(*)::integer from (
    select l.id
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
  ) anomalies
), 0, 'reconciliation section 9 accepts consistent listing reservations and returns');

select is((
  select count(*)::integer from (
    select p.id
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
  ) anomalies
), 0, 'reconciliation section 10 accepts balanced purchase debit and credit');

select is((
  select count(*)::integer from (
    select p.id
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
  ) anomalies
), 0, 'reconciliation section 11 accepts complete buyer and seller inventory markers');

-- Add one deliberately incomplete synthetic listing/purchase. No ledger rows
-- are created for it, so each relevant diagnostic must report the anomaly.
insert into public.marketplace_listings (
  id, seller_player_id, item_code, quantity, unit, price_coins, status, idempotency_key
) values (
  '91999999-0000-4000-8000-000000000001',
  '91000000-0000-4000-8000-000000000001',
  'BREAD_HOUSE', 1, 'units', 10, 'active', 'market-test-corrupt-listing'
);

insert into public.marketplace_purchases (
  id, listing_id, buyer_player_id, seller_player_id,
  item_code, quantity, price_coins, idempotency_key
) values (
  '92999999-0000-4000-8000-000000000001',
  '91999999-0000-4000-8000-000000000001',
  '91000000-0000-4000-8000-000000000002',
  '91000000-0000-4000-8000-000000000001',
  'BREAD_HOUSE', 1, 10, 'market-test-corrupt-purchase'
);

select is((
  select count(*)::integer from (
    select l.id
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
  ) anomalies
), 1, 'reconciliation section 9 detects a listing with no reservation ledger');

select is((
  select count(*)::integer from (
    select p.id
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
  ) anomalies
), 1, 'reconciliation section 10 detects a purchase without monetary settlement');

select is((
  select count(*)::integer from (
    select p.id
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
  ) anomalies
), 1, 'reconciliation section 11 detects missing buyer and seller inventory markers');


-- Force a failure at the cancellation ledger write. Inventory restoration,
-- listing state, idempotency key and ledger must all roll back together.
select lives_ok($q$
  select * from public.marketplace_publish(
    '91000000-0000-4000-8000-000000000003',
    'BREAD_HOUSE', 1, 20, 'market-test-cancel-rollback-listing'
  );
$q$, 'cancellation rollback fixture listing is published');

create function public.marketplace_test_force_cancel_ledger_failure()
returns trigger
language plpgsql
as $$
begin
  if new.reason = 'Cancelled marketplace listing returned to inventory' then
    raise exception 'forced marketplace cancellation rollback test failure'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger marketplace_test_force_cancel_ledger_failure
before insert on public.economy_ledger
for each row execute function public.marketplace_test_force_cancel_ledger_failure();

select throws_ok($q$
  select * from public.marketplace_cancel(
    '91000000-0000-4000-8000-000000000003',
    (select id from public.marketplace_listings
     where idempotency_key='market-test-cancel-rollback-listing'),
    'market-test-cancel-rollback'
  );
$q$, 'P0001', null, 'forced cancellation ledger failure aborts the cancellation');

select is(
  (select quantity from public.player_inventory
   where player_id='91000000-0000-4000-8000-000000000003' and item_code='BREAD_HOUSE'),
  0::bigint,
  'failed cancellation rolls back the inventory return'
);

select is(
  (select status from public.marketplace_listings
   where idempotency_key='market-test-cancel-rollback-listing'),
  'active'::text,
  'failed cancellation leaves the listing active'
);

select is(
  (select cancel_idempotency_key from public.marketplace_listings
   where idempotency_key='market-test-cancel-rollback-listing'),
  null::text,
  'failed cancellation does not persist its idempotency key'
);


select is(
  (select count(*)::integer from public.economy_ledger
   where reference_id=(select id from public.marketplace_listings
     where idempotency_key='market-test-cancel-rollback-listing')
     and reason='Cancelled marketplace listing returned to inventory'),
  0,
  'failed cancellation creates no inventory-return ledger entry'
);

drop trigger marketplace_test_force_cancel_ledger_failure on public.economy_ledger;
drop function public.marketplace_test_force_cancel_ledger_failure();

select * from finish();
rollback;
