-- YESMAN BAKERY — atomic flour purchase behavior and permissions

begin;

create extension if not exists pgtap with schema extensions;
select plan(19);

insert into public.players (id, telegram_user_id)
values
  ('81000000-0000-4000-8000-000000000001', '8100000000000000001'),
  ('81000000-0000-4000-8000-000000000002', '8100000000000000002'),
  ('81000000-0000-4000-8000-000000000003', '8100000000000000003');

insert into public.player_wallets (player_id, coins)
values
  ('81000000-0000-4000-8000-000000000001', 100),
  ('81000000-0000-4000-8000-000000000002', 4),
  ('81000000-0000-4000-8000-000000000003', 100);

insert into public.player_inventory (player_id, item_code, quantity, unit)
values ('81000000-0000-4000-8000-000000000001', 'WHEAT_FLOUR', 2000, 'grams'),
       ('81000000-0000-4000-8000-000000000002', 'WHEAT_FLOUR', 1000, 'grams');

select ok(
  not has_function_privilege('anon', 'public.purchase_flour(uuid, integer, text)', 'EXECUTE'),
  'anonymous clients cannot execute flour purchases'
);

select ok(
  has_function_privilege('service_role', 'public.purchase_flour(uuid, integer, text)', 'EXECUTE'),
  'trusted server role can execute flour purchases'
);

select lives_ok($$
  select * from public.purchase_flour(
    '81000000-0000-4000-8000-000000000001', 2, 'flour-buy-001'
  );
$$, 'valid two-kilogram flour purchase succeeds');

select is(
  (select coins from public.player_wallets
   where player_id = '81000000-0000-4000-8000-000000000001'),
  90::bigint,
  'purchase deducts five coins per kilogram'
);

select is(
  (select quantity from public.player_inventory
   where player_id = '81000000-0000-4000-8000-000000000001'
     and item_code = 'WHEAT_FLOUR'),
  4000::bigint,
  'purchase credits the requested flour quantity in grams'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '81000000-0000-4000-8000-000000000001'
     and idempotency_key = 'flour-buy-001'),
  1,
  'purchase creates exactly one ledger entry'
);

select is(
  (select amount_coins from public.economy_ledger
   where player_id = '81000000-0000-4000-8000-000000000001'
     and idempotency_key = 'flour-buy-001'),
  -10::bigint,
  'ledger records the exact coin debit'
);

select is(
  (select quantity_delta from public.economy_ledger
   where player_id = '81000000-0000-4000-8000-000000000001'
     and idempotency_key = 'flour-buy-001'),
  2000::bigint,
  'ledger records the exact flour credit'
);

select lives_ok($$
  select * from public.purchase_flour(
    '81000000-0000-4000-8000-000000000001', 2, 'flour-buy-001'
  );
$$, 'identical purchase retry is accepted');

select is(
  (select coins from public.player_wallets
   where player_id = '81000000-0000-4000-8000-000000000001'),
  90::bigint,
  'identical retry does not debit coins twice'
);

select is(
  (select quantity from public.player_inventory
   where player_id = '81000000-0000-4000-8000-000000000001'
     and item_code = 'WHEAT_FLOUR'),
  4000::bigint,
  'identical retry does not credit flour twice'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '81000000-0000-4000-8000-000000000001'
     and idempotency_key = 'flour-buy-001'),
  1,
  'identical retry does not duplicate the ledger entry'
);

select throws_ok($$
  select * from public.purchase_flour(
    '81000000-0000-4000-8000-000000000001', 3, 'flour-buy-001'
  );
$$, '22023', null, 'reusing a key for a different quantity is rejected');

select throws_ok($$
  select * from public.purchase_flour(
    '81000000-0000-4000-8000-000000000002', 1, 'flour-buy-insufficient'
  );
$$, '23514', null, 'purchase is rejected when the player lacks coins');

select is(
  (select coins from public.player_wallets
   where player_id = '81000000-0000-4000-8000-000000000002'),
  4::bigint,
  'insufficient-funds failure leaves wallet unchanged'
);

select is(
  (select quantity from public.player_inventory
   where player_id = '81000000-0000-4000-8000-000000000002'
     and item_code = 'WHEAT_FLOUR'),
  1000::bigint,
  'insufficient-funds failure leaves flour unchanged'
);

select throws_ok($$
  select * from public.purchase_flour(
    '81000000-0000-4000-8000-000000000003', 1, 'flour-buy-no-inventory'
  );
$$, 'P0002', null, 'purchase is rejected if flour inventory has not been initialized');

select throws_ok($$
  select * from public.purchase_flour(
    '81000000-0000-4000-8000-000000000001', 0, 'flour-buy-invalid-quantity'
  );
$$, '22023', null, 'zero-kilogram purchases are rejected');

select throws_ok($$
  select * from public.purchase_flour(
    '81000000-0000-4000-8000-000000000001', 1, 'invalid key with spaces'
  );
$$, '22023', null, 'malformed idempotency keys are rejected');

select * from finish();
rollback;
