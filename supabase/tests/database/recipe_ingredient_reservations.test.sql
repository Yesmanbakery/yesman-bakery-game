-- YESMAN BAKERY — generic recipe ingredient reservation schema

begin;

create extension if not exists pgtap with schema extensions;
select plan(19);

select has_table('public', 'recipe_ingredients',
  'generic recipe ingredient table exists');
select has_table('public', 'production_job_inputs',
  'per-production-job input reservation table exists');

select ok(
  (select relrowsecurity from pg_class where oid = 'public.recipe_ingredients'::regclass),
  'recipe ingredients have row level security enabled'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.production_job_inputs'::regclass),
  'production job inputs have row level security enabled'
);

select ok(
  has_table_privilege('service_role', 'public.recipe_ingredients', 'SELECT')
  and not has_table_privilege('service_role', 'public.recipe_ingredients', 'INSERT')
  and not has_table_privilege('service_role', 'public.recipe_ingredients', 'UPDATE')
  and has_table_privilege('service_role', 'public.production_job_inputs', 'SELECT')
  and not has_table_privilege('service_role', 'public.production_job_inputs', 'INSERT')
  and not has_table_privilege('service_role', 'public.production_job_inputs', 'UPDATE'),
  'service role can read but cannot directly mutate ingredient records'
);

select is(
  (select count(*)::integer from public.recipe_ingredients
   where recipe_code = 'BREAD_HOUSE' and recipe_version = 1
     and item_code = 'WHEAT_FLOUR' and quantity = 2000 and unit = 'grams'),
  1,
  'legacy bread flour requirement is backfilled as a generic ingredient'
);

insert into public.players (id, telegram_user_id, status)
values ('81000000-0000-4000-8000-000000000001', '8100000000000000001', 'active');
insert into public.player_wallets (player_id, coins)
values ('81000000-0000-4000-8000-000000000001', 100);
insert into public.player_inventory (player_id, item_code, quantity, unit)
values ('81000000-0000-4000-8000-000000000001', 'WHEAT_FLOUR', 4000, 'grams');

select lives_ok($test$
  select * from public.enqueue_production(
    '81000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 'generic-input-backfill'
  );
$test$, 'existing bread production continues to work after additive migration');

select is(
  (select count(*)::integer from public.production_job_inputs i
   join public.production_jobs j on j.id = i.job_id
   where j.player_id = '81000000-0000-4000-8000-000000000001'
     and j.idempotency_key = 'generic-input-backfill'
     and i.item_code = 'WHEAT_FLOUR' and i.quantity = 2000 and i.unit = 'grams'),
  1,
  'new legacy-compatible production job receives its migrated flour reservation record'
);

select throws_ok($test$
  insert into public.recipe_ingredients
    (recipe_code, recipe_version, item_code, quantity, unit)
  values ('BREAD_HOUSE', 1, 'INVALID_ZERO', 0, 'grams');
$test$, '23514', null, 'ingredient quantity must be positive');

select throws_ok($test$
  insert into public.production_job_inputs
    (job_id, item_code, quantity, unit)
  values (
    (select id from public.production_jobs
     where idempotency_key = 'generic-input-backfill'
     limit 1),
    'INVALID_UNIT', 1, 'litres'
  );
$test$, '23514', null, 'reservation unit must be supported');

-- A recipe with two non-flour ingredients proves that all inputs are reserved.
insert into public.recipe_versions (
  recipe_code, version, output_item_code, output_quantity,
  flour_grams, operating_cost_coins, duration_seconds, enabled
)
values ('TEST_MULTI_INPUT', 1, 'TEST_COOKIE', 12, 0, 8, 60, true);

insert into public.recipe_ingredients (
  recipe_code, recipe_version, item_code, quantity, unit
)
values
  ('TEST_MULTI_INPUT', 1, 'COOKIE_BUTTER', 100, 'grams'),
  ('TEST_MULTI_INPUT', 1, 'COOKIE_SUGAR', 250, 'grams');

insert into public.player_inventory (player_id, item_code, quantity, unit)
values
  ('81000000-0000-4000-8000-000000000001', 'COOKIE_BUTTER', 200, 'grams'),
  ('81000000-0000-4000-8000-000000000001', 'COOKIE_SUGAR', 500, 'grams');

select lives_ok($test$
  select * from public.enqueue_production(
    '81000000-0000-4000-8000-000000000001',
    'TEST_MULTI_INPUT', 1, 'generic-two-inputs'
  );
$test$, 'generic recipe can reserve two non-flour ingredients');

select is(
  (select quantity from public.player_inventory
   where player_id = '81000000-0000-4000-8000-000000000001'
     and item_code = 'COOKIE_SUGAR'),
  250::bigint,
  'sugar inventory is reduced by the configured recipe amount'
);

select is(
  (select quantity from public.player_inventory
   where player_id = '81000000-0000-4000-8000-000000000001'
     and item_code = 'COOKIE_BUTTER'),
  100::bigint,
  'butter inventory is reduced by the configured recipe amount'
);

select is(
  (select count(*)::integer from public.production_job_inputs i
   join public.production_jobs j on j.id = i.job_id
   where j.player_id = '81000000-0000-4000-8000-000000000001'
     and j.idempotency_key = 'generic-two-inputs'),
  2,
  'both generic input reservations are recorded against the production job'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '81000000-0000-4000-8000-000000000001'
     and operation_type = 'ingredient_reservation'
     and item_code in ('COOKIE_BUTTER', 'COOKIE_SUGAR')
     and quantity_delta < 0),
  2,
  'each generic ingredient reservation is recorded in the economy ledger'
);

insert into public.players (id, telegram_user_id, status)
values ('81000000-0000-4000-8000-000000000002', '8100000000000000002', 'active');
insert into public.player_wallets (player_id, coins)
values ('81000000-0000-4000-8000-000000000002', 100);
-- Butter sorts before sugar. The second ingredient is deliberately absent,
-- so the test verifies rollback of the first ingredient reservation.
insert into public.player_inventory (player_id, item_code, quantity, unit)
values ('81000000-0000-4000-8000-000000000002', 'COOKIE_BUTTER', 100, 'grams');

select throws_ok($test$
  select * from public.enqueue_production(
    '81000000-0000-4000-8000-000000000002',
    'TEST_MULTI_INPUT', 1, 'missing-second-input'
  );
$test$, '23514', null, 'generic production rejects a missing later ingredient');

select is(
  (select quantity from public.player_inventory
   where player_id = '81000000-0000-4000-8000-000000000002'
     and item_code = 'COOKIE_BUTTER'),
  100::bigint,
  'failed multi-ingredient reservation rolls back the earlier ingredient deduction'
);

select is(
  (select count(*)::integer from public.production_jobs
   where player_id = '81000000-0000-4000-8000-000000000002'
     and idempotency_key = 'missing-second-input'),
  0,
  'failed generic ingredient reservation leaves no production job behind'
);

select is(
  (select coins from public.player_wallets
   where player_id = '81000000-0000-4000-8000-000000000002'),
  100::bigint,
  'failed generic ingredient reservation does not charge operating coins'
);

select * from finish();
rollback;
