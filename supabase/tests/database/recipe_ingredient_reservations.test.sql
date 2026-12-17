-- YESMAN BAKERY — generic recipe ingredient reservation schema

begin;

create extension if not exists pgtap with schema extensions;
select plan(10);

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
  );\n$test$, 'existing bread production continues to work after additive migration');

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

select * from finish();
rollback;
