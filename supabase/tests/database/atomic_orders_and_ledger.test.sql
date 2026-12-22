-- YESMAN BAKERY — atomic order and ledger behavior tests

begin;

create extension if not exists pgtap with schema extensions;
select plan(34);

insert into public.players (id, telegram_user_id)
values
  ('30000000-0000-4000-8000-000000000001', '3000000000000000001'),
  ('30000000-0000-4000-8000-000000000002', '3000000000000000002'),
  ('30000000-0000-4000-8000-000000000003', '3000000000000000003');

insert into public.player_inventory (player_id, item_code, quantity, unit)
values ('30000000-0000-4000-8000-000000000001', 'TEST_BREAD', 2, 'units');
insert into public.player_inventory (player_id, item_code, quantity, unit)
values ('30000000-0000-4000-8000-000000000001', 'BREAD_HOUSE', 1, 'units');
insert into public.player_inventory (player_id, item_code, quantity, unit)
values ('30000000-0000-4000-8000-000000000001', 'TEST_COOKIE', 2, 'units');

insert into public.player_wallets (player_id, coins)
values
  ('30000000-0000-4000-8000-000000000001', 100),
  ('30000000-0000-4000-8000-000000000002', 50);

insert into public.recipe_versions (
  recipe_code, version, output_item_code, flour_grams,
  operating_cost_coins, duration_seconds, enabled
)
values
  ('TEST_BREAD', 1, 'TEST_BREAD', 2000, 8, 300, true),
  ('TEST_COOKIE', 1, 'TEST_COOKIE', 1000, 5, 300, true);

insert into public.production_jobs (
  id, player_id, recipe_code, recipe_version, status,
  started_at, ready_at, completed_at,
  reserved_flour_grams, reserved_operating_cost_coins, idempotency_key
)
values (
  '40000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000001',
  'TEST_BREAD', 1, 'completed',
  '2026-01-01 10:00:00+00', '2026-01-01 10:05:00+00', '2026-01-01 10:05:01+00',
  2000, 8, 'atomic-test-completed-job'
),
(
  '40000000-0000-4000-8000-000000000002',
  '30000000-0000-4000-8000-000000000001',
  'TEST_COOKIE', 1, 'completed',
  '2026-01-01 11:00:00+00', '2026-01-01 11:05:00+00', '2026-01-01 11:05:01+00',
  1000, 5, 'atomic-test-cookie-job'
);

insert into public.customer_orders (id, player_id, product_code, reward_coins)
values
  ('50000000-0000-4000-8000-000000000001',
   '30000000-0000-4000-8000-000000000001', 'TEST_BREAD', 25),
  ('50000000-0000-4000-8000-000000000002',
   '30000000-0000-4000-8000-000000000001', 'TEST_BREAD', 25),
  ('50000000-0000-4000-8000-000000000003',
   '30000000-0000-4000-8000-000000000001', 'TEST_BREAD', 25),
  ('50000000-0000-4000-8000-000000000004',
   '30000000-0000-4000-8000-000000000001', 'TEST_COOKIE', 30);

-- Ordinary coin movement: wallet and ledger change exactly once.
select lives_ok($$
  select * from public.apply_coin_transaction(
    '30000000-0000-4000-8000-000000000001',
    'operating_cost', -8, 'atomic-debit-1', null, 'test operating cost'
  );
$$, 'valid debit succeeds');

select is(
  (select coins from public.player_wallets where player_id = '30000000-0000-4000-8000-000000000001'),
  92::bigint,
  'wallet reflects the debit'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '30000000-0000-4000-8000-000000000001'
     and idempotency_key = 'atomic-debit-1'),
  1,
  'debit creates exactly one ledger entry'
);

select lives_ok($$
  select * from public.apply_coin_transaction(
    '30000000-0000-4000-8000-000000000001',
    'operating_cost', -8, 'atomic-debit-1', null, 'test operating cost'
  );
$$, 'identical retry is accepted idempotently');

select is(
  (select coins from public.player_wallets where player_id = '30000000-0000-4000-8000-000000000001'),
  92::bigint,
  'identical retry does not debit twice'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '30000000-0000-4000-8000-000000000001'
     and idempotency_key = 'atomic-debit-1'),
  1,
  'identical retry does not duplicate ledger entry'
);

select throws_ok($$
  select * from public.apply_coin_transaction(
    '30000000-0000-4000-8000-000000000001',
    'operating_cost', -9, 'atomic-debit-1', null, 'different payload'
  );
$$, '22023', null, 'reusing an idempotency key with different data is rejected');

select throws_ok($$
  select * from public.apply_coin_transaction(
    '30000000-0000-4000-8000-000000000001',
    'purchase', -1000, 'atomic-insufficient-funds', null, 'too expensive'
  );
$$, '23514', null, 'debit that would make wallet negative is rejected');

select is(
  (select coins from public.player_wallets where player_id = '30000000-0000-4000-8000-000000000001'),
  92::bigint,
  'failed debit leaves wallet unchanged'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '30000000-0000-4000-8000-000000000001'
     and idempotency_key = 'atomic-insufficient-funds'),
  0,
  'failed debit leaves no ledger entry'
);

select throws_ok($$
  select * from public.apply_coin_transaction(
    '30000000-0000-4000-8000-000000000001',
    'sale_revenue', 25, 'bypass-sale-rpc', null, 'must use order fulfillment'
  );
$$, '22023', null, 'sale revenue cannot bypass order fulfillment');

-- Fulfillment requires a completed job belonging to the player and pays only once.
select lives_ok($$
  select * from public.fulfill_customer_order(
    '30000000-0000-4000-8000-000000000001',
    '50000000-0000-4000-8000-000000000001',
    '40000000-0000-4000-8000-000000000001',
    'atomic-order-fulfillment-1'
  );
$$, 'completed job fulfills its customer order');

select is(
  (select status from public.customer_orders where id = '50000000-0000-4000-8000-000000000001'),
  'fulfilled'::text,
  'fulfilled order status is stored'
);

select is(
  (select coins from public.player_wallets where player_id = '30000000-0000-4000-8000-000000000001'),
  117::bigint,
  'order reward is credited to wallet'
);

select is(
  (select quantity from public.player_inventory
   where player_id = '30000000-0000-4000-8000-000000000001'
     and item_code = 'TEST_BREAD'),
  1::bigint,
  'fulfillment consumes the finished product from inventory'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '30000000-0000-4000-8000-000000000001'
     and idempotency_key = 'atomic-order-fulfillment-1'
     and operation_type = 'sale_revenue'),
  1,
  'fulfillment creates one sale ledger entry'
);

select lives_ok($$
  select * from public.fulfill_customer_order(
    '30000000-0000-4000-8000-000000000001',
    '50000000-0000-4000-8000-000000000001',
    '40000000-0000-4000-8000-000000000001',
    'atomic-order-fulfillment-1'
  );
$$, 'identical fulfillment retry returns existing result');

select is(
  (select coins from public.player_wallets where player_id = '30000000-0000-4000-8000-000000000001'),
  117::bigint,
  'fulfillment retry does not pay twice'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '30000000-0000-4000-8000-000000000001'
     and operation_type = 'sale_revenue'
     and reference_id = '50000000-0000-4000-8000-000000000001'),
  1,
  'one order has exactly one sale ledger entry'
);

select is(
  (select bread_after from public.fulfill_customer_order(
    '30000000-0000-4000-8000-000000000001',
    '50000000-0000-4000-8000-000000000001',
    '40000000-0000-4000-8000-000000000001',
    'atomic-order-fulfillment-1'
  )),
  1::bigint,
  'legacy BREAD_HOUSE balance field remains available on an idempotent retry'
);

select is(
  (select product_code from public.fulfill_customer_order(
    '30000000-0000-4000-8000-000000000001',
    '50000000-0000-4000-8000-000000000004',
    '40000000-0000-4000-8000-000000000002',
    'atomic-cookie-fulfillment-1'
  )),
  'TEST_COOKIE'::text,
  'generic fulfillment response identifies the delivered product'
);

select is(
  (select quantity_after from public.fulfill_customer_order(
    '30000000-0000-4000-8000-000000000001',
    '50000000-0000-4000-8000-000000000004',
    '40000000-0000-4000-8000-000000000002',
    'atomic-cookie-fulfillment-1'
  )),
  1::bigint,
  'generic fulfillment response returns the remaining product quantity'
);

select is(
  (select quantity from public.player_inventory
   where player_id = '30000000-0000-4000-8000-000000000001'
     and item_code = 'TEST_COOKIE'),
  1::bigint,
  'generic fulfillment consumes exactly the ordered product quantity'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '30000000-0000-4000-8000-000000000001'
     and idempotency_key = 'order:50000000-0000-4000-8000-000000000004:inventory'
     and item_code = 'TEST_COOKIE'
     and quantity_delta = -1),
  1,
  'generic fulfillment records one inventory delivery ledger entry'
);

select throws_ok($$
  select * from public.fulfill_customer_order(
    '30000000-0000-4000-8000-000000000001',
    '50000000-0000-4000-8000-000000000002',
    '40000000-0000-4000-8000-000000000001',
    'atomic-order-fulfillment-2'
  );
$$, '23505', null, 'one completed production job cannot fulfill two orders');

select is(
  (select status from public.customer_orders where id = '50000000-0000-4000-8000-000000000002'),
  'open'::text,
  'failed second fulfillment leaves the other order open'
);

select throws_ok($$
  update public.economy_ledger
  set reason = 'tampered'
  where player_id = '30000000-0000-4000-8000-000000000001'
    and idempotency_key = 'atomic-debit-1';
$$, '55000', null, 'ledger entries cannot be updated');

select throws_ok($$
  delete from public.economy_ledger
  where player_id = '30000000-0000-4000-8000-000000000001'
    and idempotency_key = 'atomic-debit-1';
$$, '55000', null, 'ledger entries cannot be deleted');

-- Starter balance is provisioned through the same ledger-backed idempotent path.
select lives_ok($$
  select * from public.initialize_player_wallet(
    '30000000-0000-4000-8000-000000000003'
  );
$$, 'new wallet receives its starter grant through the trusted function');

select lives_ok($$
  select * from public.initialize_player_wallet(
    '30000000-0000-4000-8000-000000000003'
  );
$$, 'repeated wallet initialization is idempotent');

select is(
  (select coins from public.player_wallets where player_id = '30000000-0000-4000-8000-000000000003'),
  120::bigint,
  'starter grant is credited exactly once'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '30000000-0000-4000-8000-000000000003'
     and idempotency_key = 'starter-grant-v1'),
  1,
  'starter grant creates one ledger entry'
);

select throws_ok($$
  select * from public.fulfill_customer_order(
    '30000000-0000-4000-8000-000000000001',
    '50000000-0000-4000-8000-000000000003',
    '40000000-0000-4000-8000-000000000002',
    'atomic-order-wrong-product'
  );
$$, '23514', null, 'production of a different product cannot fulfill the order');

select is(
  (select status from public.customer_orders where id = '50000000-0000-4000-8000-000000000003'),
  'open'::text,
  'product mismatch leaves the customer order open'
);

select * from finish();
rollback;
