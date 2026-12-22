-- YESMAN BAKERY — explicit recipe enablement guard

begin;

create extension if not exists pgtap with schema extensions;
select plan(8);

select has_column('public', 'recipe_versions', 'enabled',
  'recipe versions have an explicit enablement flag');

select is(
  (select enabled from public.recipe_versions
   where recipe_code = 'BREAD_HOUSE' and version = 1),
  true,
  'existing house bread remains enabled'
);

select ok(
  not has_function_privilege(
    'anon',
    'public.enforce_enabled_recipe_before_production()',
    'EXECUTE'
  )
  and not has_function_privilege(
    'authenticated',
    'public.enforce_enabled_recipe_before_production()',
    'EXECUTE'
  )
  and not has_function_privilege(
    'service_role',
    'public.enforce_enabled_recipe_before_production()',
    'EXECUTE'
  ),
  'trigger guard cannot be invoked as a public RPC'
);

insert into public.players (id, telegram_user_id, status)
values ('84000000-0000-4000-8000-000000000001', '8400000000000000001', 'active');

insert into public.recipe_versions (
  recipe_code, version, output_item_code, output_quantity,
  flour_grams, operating_cost_coins, duration_seconds
)
values ('TEST_DISABLED_RECIPE', 1, 'TEST_DISABLED_PRODUCT', 1, 0, 0, 60);

select is(
  (select enabled from public.recipe_versions
   where recipe_code = 'TEST_DISABLED_RECIPE' and version = 1),
  false,
  'new recipe versions default to disabled'
);

select throws_ok($test$
  select * from public.enqueue_production(
    '84000000-0000-4000-8000-000000000001',
    'TEST_DISABLED_RECIPE', 1, 'disabled-recipe-attempt'
  );
$test$, '23514', null,
'disabled recipe version cannot create a production job');

select is(
  (select count(*)::integer from public.production_jobs
   where player_id = '84000000-0000-4000-8000-000000000001'),
  0,
  'rejected disabled recipe leaves no production job'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '84000000-0000-4000-8000-000000000001'),
  0,
  'rejected disabled recipe does not touch the economy ledger'
);

select is(
  (select count(*)::integer from public.player_inventory
   where player_id = '84000000-0000-4000-8000-000000000001'),
  0,
  'rejected disabled recipe does not change player inventory'
);

select * from finish();
rollback;
