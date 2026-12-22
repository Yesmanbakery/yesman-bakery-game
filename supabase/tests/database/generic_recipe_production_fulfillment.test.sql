-- YESMAN BAKERY — integrated generic recipe production-to-order fulfillment
-- Uses a synthetic cookie recipe and order; exercises real server functions end to end.
-- The test advances only the processing timestamps, never the job status or output inventory.

begin;

create extension if not exists pgtap with schema extensions;
select plan(25);

insert into public.players (id, telegram_user_id, status)
values ('82000000-0000-4000-8000-000000000001', '8200000000000000001', 'active');

insert into public.player_wallets (player_id, coins)
values ('82000000-0000-4000-8000-000000000001', 100);

insert into public.recipe_versions (
  recipe_code, version, output_item_code, output_quantity,
  flour_grams, operating_cost_coins, duration_seconds, enabled
)
values ('TEST_COOKIE_FLOW', 1, 'TEST_COOKIE_FLOW', 12, 0, 8, 3600, true);

insert into public.recipe_ingredients (
  recipe_code, recipe_version, item_code, quantity, unit
)
values
  ('TEST_COOKIE_FLOW', 1, 'COOKIE_BUTTER', 100, 'grams'),
  ('TEST_COOKIE_FLOW', 1, 'COOKIE_SUGAR', 250, 'grams');

insert into public.player_inventory (player_id, item_code, quantity, unit)
values
  ('82000000-0000-4000-8000-000000000001', 'COOKIE_BUTTER', 200, 'grams'),
  ('82000000-0000-4000-8000-000000000001', 'COOKIE_SUGAR', 500, 'grams');

select lives_ok($test$
  select * from public.enqueue_production(
    '82000000-0000-4000-8000-000000000001',
    'TEST_COOKIE_FLOW', 1, 'cookie-flow-production'
  );
$test$, 'multi-ingredient cookie batch is enqueued through the production RPC');

select is(
  (select status from public.production_jobs
   where player_id = '82000000-0000-4000-8000-000000000001'
     and idempotency_key = 'cookie-flow-production'),
  'processing'::text,
  'new cookie batch starts processing through the production queue'
);

select is(
  (select count(*)::integer from public.production_job_inputs i
   join public.production_jobs j on j.id = i.job_id
   where j.player_id = '82000000-0000-4000-8000-000000000001'
     and j.idempotency_key = 'cookie-flow-production'),
  2,
  'both recipe ingredients are attached to the production job'
);

select is(
  (select quantity from public.player_inventory
   where player_id = '82000000-0000-4000-8000-000000000001'
     and item_code = 'COOKIE_BUTTER'),
  100::bigint,
  'butter is reserved once at enqueue'
);

select is(
  (select quantity from public.player_inventory
   where player_id = '82000000-0000-4000-8000-000000000001'
     and item_code = 'COOKIE_SUGAR'),
  250::bigint,
  'sugar is reserved once at enqueue'
);

select is(
  (select coins from public.player_wallets
   where player_id = '82000000-0000-4000-8000-000000000001'),
  92::bigint,
  'operating cost is charged once at enqueue'
);

-- Simulate elapsed time while preserving the processing state.
-- refresh_bakery_state must perform the actual completion and output credit.
update public.production_jobs
set started_at = clock_timestamp() - interval '2 minutes',
    ready_at = clock_timestamp() - interval '1 minute'
where player_id = '82000000-0000-4000-8000-000000000001'
  and idempotency_key = 'cookie-flow-production'
  and status = 'processing';

select is(
  public.refresh_bakery_state('82000000-0000-4000-8000-000000000001'),
  1,
  'server refresh completes the elapsed cookie batch'
);

select is(
  (select status from public.production_jobs
   where player_id = '82000000-0000-4000-8000-000000000001'
     and idempotency_key = 'cookie-flow-production'),
  'completed'::text,
  'server refresh marks the production job completed'
);

select is(
  (select quantity from public.player_inventory
   where player_id = '82000000-0000-4000-8000-000000000001'
     and item_code = 'TEST_COOKIE_FLOW'),
  12::bigint,
  'server refresh credits the twelve finished cookies to inventory'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '82000000-0000-4000-8000-000000000001'
     and reference_id = (
       select id from public.production_jobs
       where player_id = '82000000-0000-4000-8000-000000000001'
         and idempotency_key = 'cookie-flow-production'
     )
     and item_code = 'TEST_COOKIE_FLOW'
     and operation_type = 'adjustment'
     and quantity_delta = 12),
  1,
  'production output is recorded once in the economy ledger'
);

select lives_ok($test$
  insert into public.customer_orders (
    id, player_id, product_code, quantity, reward_coins
  )
  values (
    '83000000-0000-4000-8000-000000000001',
    '82000000-0000-4000-8000-000000000001',
    'TEST_COOKIE_FLOW', 12, 25
  );
$test$, 'synthetic matching cookie order is created for generic fulfillment');

select lives_ok($test$
  select * from public.fulfill_customer_order(
    '82000000-0000-4000-8000-000000000001',
    '83000000-0000-4000-8000-000000000001',
    (select id from public.production_jobs
     where player_id = '82000000-0000-4000-8000-000000000001'
       and idempotency_key = 'cookie-flow-production'),
    'cookie-flow-fulfillment'
  );
$test$, 'completed production fulfills the matching cookie order');

select is(
  (select status from public.customer_orders
   where id = '83000000-0000-4000-8000-000000000001'),
  'fulfilled'::text,
  'cookie order is closed as fulfilled'
);

select is(
  (select quantity from public.player_inventory
   where player_id = '82000000-0000-4000-8000-000000000001'
     and item_code = 'TEST_COOKIE_FLOW'),
  0::bigint,
  'fulfillment consumes exactly the twelve ordered cookies'
);

select is(
  (select coins from public.player_wallets
   where player_id = '82000000-0000-4000-8000-000000000001'),
  117::bigint,
  'wallet reflects one operating debit and one order reward'
);

select is(
  (select total_xp from public.player_progress
   where player_id = '82000000-0000-4000-8000-000000000001'),
  10::bigint,
  'fulfilled cookie order awards the configured XP'
);

select is(
  (select count(*)::integer from public.player_xp_events
   where player_id = '82000000-0000-4000-8000-000000000001'
     and source_id = '83000000-0000-4000-8000-000000000001'),
  1,
  'one XP event is recorded for the cookie order'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '82000000-0000-4000-8000-000000000001'
     and idempotency_key = 'cookie-flow-fulfillment'
     and operation_type = 'sale_revenue'
     and amount_coins = 25),
  1,
  'one sale reward is recorded for the cookie order'
);

select lives_ok($test$
  select * from public.fulfill_customer_order(
    '82000000-0000-4000-8000-000000000001',
    '83000000-0000-4000-8000-000000000001',
    (select id from public.production_jobs
     where player_id = '82000000-0000-4000-8000-000000000001'
       and idempotency_key = 'cookie-flow-production'),
    'cookie-flow-fulfillment'
  );
$test$, 'identical fulfillment retry returns the original result');

select is(
  (select coins from public.player_wallets
   where player_id = '82000000-0000-4000-8000-000000000001'),
  117::bigint,
  'fulfillment retry does not credit the reward twice'
);

select is(
  (select total_xp from public.player_progress
   where player_id = '82000000-0000-4000-8000-000000000001'),
  10::bigint,
  'fulfillment retry does not award XP twice'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '82000000-0000-4000-8000-000000000001'
     and operation_type = 'sale_revenue'
     and reference_id = '83000000-0000-4000-8000-000000000001'),
  1,
  'fulfillment retry does not duplicate the sale ledger entry'
);

select is(
  public.refresh_bakery_state('82000000-0000-4000-8000-000000000001'),
  0,
  'a second server refresh does not complete the same job again'
);

select is(
  (select quantity from public.player_inventory
   where player_id = '82000000-0000-4000-8000-000000000001'
     and item_code = 'TEST_COOKIE_FLOW'),
  0::bigint,
  'a second server refresh does not recreate already delivered cookies'
);

select is(
  (select count(*)::integer from public.production_job_inputs i
   join public.production_jobs j on j.id = i.job_id
   where j.player_id = '82000000-0000-4000-8000-000000000001'
     and j.idempotency_key = 'cookie-flow-production'),
  2,
  'both ingredient reservation records remain attached to the completed job'
);

select * from finish();
rollback;
