-- YESMAN BAKERY — economic and marketplace RPC privilege tests
-- Synthetic/local CI verification only. No hosted database changes.
begin;

create extension if not exists pgtap with schema extensions;
select plan(30);

-- Public server RPCs: callable only by the trusted service role.
select ok(not has_function_privilege('anon',
  'public.marketplace_publish(uuid,text,bigint,bigint,text)', 'EXECUTE'),
  'anon cannot execute marketplace_publish');
select ok(not has_function_privilege('authenticated',
  'public.marketplace_publish(uuid,text,bigint,bigint,text)', 'EXECUTE'),
  'authenticated cannot execute marketplace_publish');
select ok(has_function_privilege('service_role',
  'public.marketplace_publish(uuid,text,bigint,bigint,text)', 'EXECUTE'),
  'service_role can execute marketplace_publish');

select ok(not has_function_privilege('anon',
  'public.marketplace_cancel(uuid,uuid,text)', 'EXECUTE'),
  'anon cannot execute marketplace_cancel');
select ok(not has_function_privilege('authenticated',
  'public.marketplace_cancel(uuid,uuid,text)', 'EXECUTE'),
  'authenticated cannot execute marketplace_cancel');
select ok(has_function_privilege('service_role',
  'public.marketplace_cancel(uuid,uuid,text)', 'EXECUTE'),
  'service_role can execute marketplace_cancel');

select ok(not has_function_privilege('anon',
  'public.marketplace_buy(uuid,uuid,text)', 'EXECUTE'),
  'anon cannot execute marketplace_buy');
select ok(not has_function_privilege('authenticated',
  'public.marketplace_buy(uuid,uuid,text)', 'EXECUTE'),
  'authenticated cannot execute marketplace_buy');
select ok(has_function_privilege('service_role',
  'public.marketplace_buy(uuid,uuid,text)', 'EXECUTE'),
  'service_role can execute marketplace_buy');

select ok(not has_function_privilege('anon',
  'public.apply_coin_transaction(uuid,text,bigint,text,uuid,text)', 'EXECUTE'),
  'anon cannot execute apply_coin_transaction');
select ok(not has_function_privilege('authenticated',
  'public.apply_coin_transaction(uuid,text,bigint,text,uuid,text)', 'EXECUTE'),
  'authenticated cannot execute apply_coin_transaction');
select ok(has_function_privilege('service_role',
  'public.apply_coin_transaction(uuid,text,bigint,text,uuid,text)', 'EXECUTE'),
  'service_role can execute apply_coin_transaction');

select ok(not has_function_privilege('anon',
  'public.initialize_player_wallet(uuid)', 'EXECUTE'),
  'anon cannot execute initialize_player_wallet');
select ok(not has_function_privilege('authenticated',
  'public.initialize_player_wallet(uuid)', 'EXECUTE'),
  'authenticated cannot execute initialize_player_wallet');
select ok(has_function_privilege('service_role',
  'public.initialize_player_wallet(uuid)', 'EXECUTE'),
  'service_role can execute initialize_player_wallet');

select ok(not has_function_privilege('anon',
  'public.fulfill_customer_order(uuid,uuid,uuid,text)', 'EXECUTE'),
  'anon cannot execute fulfill_customer_order');
select ok(not has_function_privilege('authenticated',
  'public.fulfill_customer_order(uuid,uuid,uuid,text)', 'EXECUTE'),
  'authenticated cannot execute fulfill_customer_order');
select ok(has_function_privilege('service_role',
  'public.fulfill_customer_order(uuid,uuid,uuid,text)', 'EXECUTE'),
  'service_role can execute fulfill_customer_order');

select ok(not has_function_privilege('anon',
  'public.enqueue_production(uuid,text,integer,text)', 'EXECUTE'),
  'anon cannot execute enqueue_production');
select ok(not has_function_privilege('authenticated',
  'public.enqueue_production(uuid,text,integer,text)', 'EXECUTE'),
  'authenticated cannot execute enqueue_production');
select ok(has_function_privilege('service_role',
  'public.enqueue_production(uuid,text,integer,text)', 'EXECUTE'),
  'service_role can execute enqueue_production');

select ok(not has_function_privilege('anon',
  'public.refresh_bakery_state(uuid)', 'EXECUTE'),
  'anon cannot execute refresh_bakery_state');
select ok(not has_function_privilege('authenticated',
  'public.refresh_bakery_state(uuid)', 'EXECUTE'),
  'authenticated cannot execute refresh_bakery_state');
select ok(has_function_privilege('service_role',
  'public.refresh_bakery_state(uuid)', 'EXECUTE'),
  'service_role can execute refresh_bakery_state');

-- Internal helpers and trigger functions remain unavailable to every API role.
select ok(not has_function_privilege('anon',
  'public.apply_coin_transaction_internal(uuid,text,bigint,text,uuid,text)', 'EXECUTE'),
  'anon cannot execute internal coin transaction helper');
select ok(not has_function_privilege('authenticated',
  'public.apply_coin_transaction_internal(uuid,text,bigint,text,uuid,text)', 'EXECUTE'),
  'authenticated cannot execute internal coin transaction helper');
select ok(not has_function_privilege('service_role',
  'public.apply_coin_transaction_internal(uuid,text,bigint,text,uuid,text)', 'EXECUTE'),
  'service_role cannot call internal coin transaction helper directly');

select ok(not has_function_privilege('anon',
  'public.reject_economy_ledger_mutation()', 'EXECUTE'),
  'anon cannot execute ledger trigger function');
select ok(not has_function_privilege('authenticated',
  'public.reject_economy_ledger_mutation()', 'EXECUTE'),
  'authenticated cannot execute ledger trigger function');
select ok(not has_function_privilege('service_role',
  'public.reject_economy_ledger_mutation()', 'EXECUTE'),
  'service_role cannot call ledger trigger function directly');

select * from finish();
rollback;
