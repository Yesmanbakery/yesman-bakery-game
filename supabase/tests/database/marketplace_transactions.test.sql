-- YESMAN BAKERY — marketplace transactional behavior tests
-- Synthetic fixtures only. Run on a local disposable Supabase test database.
-- The enclosing transaction is rolled back; no player data is retained.

begin;

create extension if not exists pgtap with schema extensions;
select plan(37);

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
 ('91000000-0000-4000-8000-000000000001','WHEAT_FLOUR',5000,'grams');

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

select * from finish();
rollback;
