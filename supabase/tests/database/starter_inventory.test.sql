-- YESMAN BAKERY — starter inventory behavior and permissions

begin;

create extension if not exists pgtap with schema extensions;
select plan(13);

insert into public.players (id, telegram_user_id)
values ('70000000-0000-4000-8000-000000000001', '7000000000000000001');

select ok(
  not has_table_privilege('service_role', 'public.player_inventory', 'INSERT'),
  'service role cannot insert inventory directly'
);

select ok(
  not has_table_privilege('service_role', 'public.player_inventory', 'UPDATE'),
  'service role cannot update inventory directly'
);

select ok(
  not has_table_privilege('service_role', 'public.player_inventory', 'DELETE'),
  'service role cannot delete inventory directly'
);

select ok(
  not has_table_privilege('service_role', 'public.player_inventory', 'TRUNCATE'),
  'service role cannot truncate inventory directly'
);

select lives_ok($$
  select public.initialize_player_inventory(
    '70000000-0000-4000-8000-000000000001'
  );
$$, 'new active player receives starter flour');

select is(
  (select quantity from public.player_inventory
   where player_id = '70000000-0000-4000-8000-000000000001'
     and item_code = 'WHEAT_FLOUR'),
  12000::bigint,
  'starter flour inventory is twelve kilograms'
);

select is(
  (select unit from public.player_inventory
   where player_id = '70000000-0000-4000-8000-000000000001'
     and item_code = 'WHEAT_FLOUR'),
  'grams'::text,
  'starter flour is stored in grams'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '70000000-0000-4000-8000-000000000001'
     and idempotency_key = 'starter-flour-v1'
     and item_code = 'WHEAT_FLOUR'
     and quantity_delta = 12000),
  1,
  'starter flour grant is recorded once in the ledger'
);

update public.player_inventory
set quantity = 8000
where player_id = '70000000-0000-4000-8000-000000000001'
  and item_code = 'WHEAT_FLOUR';

select lives_ok($$
  select public.initialize_player_inventory(
    '70000000-0000-4000-8000-000000000001'
  );
$$, 'reinitializing starter inventory succeeds');

select is(
  (select quantity from public.player_inventory
   where player_id = '70000000-0000-4000-8000-000000000001'
     and item_code = 'WHEAT_FLOUR'),
  8000::bigint,
  'reinitialization does not overwrite flour already consumed'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '70000000-0000-4000-8000-000000000001'
     and idempotency_key = 'starter-flour-v1'),
  1,
  'reinitialization does not duplicate starter ledger entry'
);

select throws_ok($$
  select public.initialize_player_inventory(
    '70000000-0000-4000-8000-000000000099'
  );
$$, 'P0002', null, 'inventory cannot be initialized for a missing player');

set local role service_role;

select throws_ok($$
  insert into public.player_inventory (player_id, item_code, quantity, unit)
  values (
    '70000000-0000-4000-8000-000000000001',
    'DIRECT_TEST', 1, 'units'
  );
$$, '42501', null, 'service role cannot bypass trusted inventory function');

reset role;

select * from finish();
rollback;
