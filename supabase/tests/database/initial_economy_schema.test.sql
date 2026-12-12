-- YESMAN BAKERY — initial economy schema smoke/security tests
-- Run against a disposable local Supabase database after applying migrations:
--   supabase test db
-- Requires the pgTAP extension supplied by the Supabase local test environment.

begin;

create extension if not exists pgtap with schema extensions;
select plan(88);

-- 1–8: all expected tables exist.
select has_table('public', 'players', 'players table exists');
select has_table('public', 'player_wallets', 'player_wallets table exists');
select has_table('public', 'player_inventory', 'player_inventory table exists');
select has_table('public', 'recipe_versions', 'recipe_versions table exists');
select has_table('public', 'production_jobs', 'production_jobs table exists');
select has_table('public', 'bakery_order_state', 'bakery_order_state table exists');
select has_table('public', 'customer_orders', 'customer_orders table exists');
select has_table('public', 'economy_ledger', 'economy_ledger table exists');

-- 9–16: row-level security is enabled on every economic table.
select ok((select c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relname = 'players'), 'RLS enabled on players');
select ok((select c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relname = 'player_wallets'), 'RLS enabled on player_wallets');
select ok((select c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relname = 'player_inventory'), 'RLS enabled on player_inventory');
select ok((select c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relname = 'recipe_versions'), 'RLS enabled on recipe_versions');
select ok((select c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relname = 'production_jobs'), 'RLS enabled on production_jobs');
select ok((select c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relname = 'bakery_order_state'), 'RLS enabled on bakery_order_state');
select ok((select c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relname = 'customer_orders'), 'RLS enabled on customer_orders');
select ok((select c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relname = 'economy_ledger'), 'RLS enabled on economy_ledger');

-- 17–32: browser-facing Supabase roles cannot read economic tables directly.
-- Access will be granted later only through reviewed, trusted server operations.
select ok(not has_table_privilege('anon', 'public.players', 'SELECT'), 'anon cannot read players');
select ok(not has_table_privilege('authenticated', 'public.players', 'SELECT'), 'authenticated cannot read players');
select ok(not has_table_privilege('anon', 'public.player_wallets', 'SELECT'), 'anon cannot read player_wallets');
select ok(not has_table_privilege('authenticated', 'public.player_wallets', 'SELECT'), 'authenticated cannot read player_wallets');
select ok(not has_table_privilege('anon', 'public.player_inventory', 'SELECT'), 'anon cannot read player_inventory');
select ok(not has_table_privilege('authenticated', 'public.player_inventory', 'SELECT'), 'authenticated cannot read player_inventory');
select ok(not has_table_privilege('anon', 'public.recipe_versions', 'SELECT'), 'anon cannot read recipe_versions');
select ok(not has_table_privilege('authenticated', 'public.recipe_versions', 'SELECT'), 'authenticated cannot read recipe_versions');
select ok(not has_table_privilege('anon', 'public.production_jobs', 'SELECT'), 'anon cannot read production_jobs');
select ok(not has_table_privilege('authenticated', 'public.production_jobs', 'SELECT'), 'authenticated cannot read production_jobs');
select ok(not has_table_privilege('anon', 'public.bakery_order_state', 'SELECT'), 'anon cannot read bakery_order_state');
select ok(not has_table_privilege('authenticated', 'public.bakery_order_state', 'SELECT'), 'authenticated cannot read bakery_order_state');
select ok(not has_table_privilege('anon', 'public.customer_orders', 'SELECT'), 'anon cannot read customer_orders');
select ok(not has_table_privilege('authenticated', 'public.customer_orders', 'SELECT'), 'authenticated cannot read customer_orders');
select ok(not has_table_privilege('anon', 'public.economy_ledger', 'SELECT'), 'anon cannot read economy_ledger');
select ok(not has_table_privilege('authenticated', 'public.economy_ledger', 'SELECT'), 'authenticated cannot read economy_ledger');


-- 33–80: browser-facing roles cannot mutate economic tables directly.
select ok(not has_table_privilege('anon', 'public.players', 'INSERT'), 'anon cannot insert players');
select ok(not has_table_privilege('anon', 'public.players', 'UPDATE'), 'anon cannot update players');
select ok(not has_table_privilege('anon', 'public.players', 'DELETE'), 'anon cannot delete players');
select ok(not has_table_privilege('authenticated', 'public.players', 'INSERT'), 'authenticated cannot insert players');
select ok(not has_table_privilege('authenticated', 'public.players', 'UPDATE'), 'authenticated cannot update players');
select ok(not has_table_privilege('authenticated', 'public.players', 'DELETE'), 'authenticated cannot delete players');
select ok(not has_table_privilege('anon', 'public.player_wallets', 'INSERT'), 'anon cannot insert player_wallets');
select ok(not has_table_privilege('anon', 'public.player_wallets', 'UPDATE'), 'anon cannot update player_wallets');
select ok(not has_table_privilege('anon', 'public.player_wallets', 'DELETE'), 'anon cannot delete player_wallets');
select ok(not has_table_privilege('authenticated', 'public.player_wallets', 'INSERT'), 'authenticated cannot insert player_wallets');
select ok(not has_table_privilege('authenticated', 'public.player_wallets', 'UPDATE'), 'authenticated cannot update player_wallets');
select ok(not has_table_privilege('authenticated', 'public.player_wallets', 'DELETE'), 'authenticated cannot delete player_wallets');
select ok(not has_table_privilege('anon', 'public.player_inventory', 'INSERT'), 'anon cannot insert player_inventory');
select ok(not has_table_privilege('anon', 'public.player_inventory', 'UPDATE'), 'anon cannot update player_inventory');
select ok(not has_table_privilege('anon', 'public.player_inventory', 'DELETE'), 'anon cannot delete player_inventory');
select ok(not has_table_privilege('authenticated', 'public.player_inventory', 'INSERT'), 'authenticated cannot insert player_inventory');
select ok(not has_table_privilege('authenticated', 'public.player_inventory', 'UPDATE'), 'authenticated cannot update player_inventory');
select ok(not has_table_privilege('authenticated', 'public.player_inventory', 'DELETE'), 'authenticated cannot delete player_inventory');
select ok(not has_table_privilege('anon', 'public.recipe_versions', 'INSERT'), 'anon cannot insert recipe_versions');
select ok(not has_table_privilege('anon', 'public.recipe_versions', 'UPDATE'), 'anon cannot update recipe_versions');
select ok(not has_table_privilege('anon', 'public.recipe_versions', 'DELETE'), 'anon cannot delete recipe_versions');
select ok(not has_table_privilege('authenticated', 'public.recipe_versions', 'INSERT'), 'authenticated cannot insert recipe_versions');
select ok(not has_table_privilege('authenticated', 'public.recipe_versions', 'UPDATE'), 'authenticated cannot update recipe_versions');
select ok(not has_table_privilege('authenticated', 'public.recipe_versions', 'DELETE'), 'authenticated cannot delete recipe_versions');
select ok(not has_table_privilege('anon', 'public.production_jobs', 'INSERT'), 'anon cannot insert production_jobs');
select ok(not has_table_privilege('anon', 'public.production_jobs', 'UPDATE'), 'anon cannot update production_jobs');
select ok(not has_table_privilege('anon', 'public.production_jobs', 'DELETE'), 'anon cannot delete production_jobs');
select ok(not has_table_privilege('authenticated', 'public.production_jobs', 'INSERT'), 'authenticated cannot insert production_jobs');
select ok(not has_table_privilege('authenticated', 'public.production_jobs', 'UPDATE'), 'authenticated cannot update production_jobs');
select ok(not has_table_privilege('authenticated', 'public.production_jobs', 'DELETE'), 'authenticated cannot delete production_jobs');
select ok(not has_table_privilege('anon', 'public.bakery_order_state', 'INSERT'), 'anon cannot insert bakery_order_state');
select ok(not has_table_privilege('anon', 'public.bakery_order_state', 'UPDATE'), 'anon cannot update bakery_order_state');
select ok(not has_table_privilege('anon', 'public.bakery_order_state', 'DELETE'), 'anon cannot delete bakery_order_state');
select ok(not has_table_privilege('authenticated', 'public.bakery_order_state', 'INSERT'), 'authenticated cannot insert bakery_order_state');
select ok(not has_table_privilege('authenticated', 'public.bakery_order_state', 'UPDATE'), 'authenticated cannot update bakery_order_state');
select ok(not has_table_privilege('authenticated', 'public.bakery_order_state', 'DELETE'), 'authenticated cannot delete bakery_order_state');
select ok(not has_table_privilege('anon', 'public.customer_orders', 'INSERT'), 'anon cannot insert customer_orders');
select ok(not has_table_privilege('anon', 'public.customer_orders', 'UPDATE'), 'anon cannot update customer_orders');
select ok(not has_table_privilege('anon', 'public.customer_orders', 'DELETE'), 'anon cannot delete customer_orders');
select ok(not has_table_privilege('authenticated', 'public.customer_orders', 'INSERT'), 'authenticated cannot insert customer_orders');
select ok(not has_table_privilege('authenticated', 'public.customer_orders', 'UPDATE'), 'authenticated cannot update customer_orders');
select ok(not has_table_privilege('authenticated', 'public.customer_orders', 'DELETE'), 'authenticated cannot delete customer_orders');
select ok(not has_table_privilege('anon', 'public.economy_ledger', 'INSERT'), 'anon cannot insert economy_ledger');
select ok(not has_table_privilege('anon', 'public.economy_ledger', 'UPDATE'), 'anon cannot update economy_ledger');
select ok(not has_table_privilege('anon', 'public.economy_ledger', 'DELETE'), 'anon cannot delete economy_ledger');
select ok(not has_table_privilege('authenticated', 'public.economy_ledger', 'INSERT'), 'authenticated cannot insert economy_ledger');
select ok(not has_table_privilege('authenticated', 'public.economy_ledger', 'UPDATE'), 'authenticated cannot update economy_ledger');
select ok(not has_table_privilege('authenticated', 'public.economy_ledger', 'DELETE'), 'authenticated cannot delete economy_ledger');


-- 81–83: production job timestamps must follow a valid lifecycle.
select ok(exists (
  select 1 from pg_constraint c
  join pg_class r on r.oid = c.conrelid
  join pg_namespace n on n.oid = r.relnamespace
  where n.nspname = 'public'
    and r.relname = 'production_jobs'
    and c.conname = 'production_jobs_state_timestamps_check'
    and pg_get_constraintdef(c.oid) ilike '%started_at IS NOT NULL%'
), 'production job lifecycle requires a start timestamp for active/completed work');
select ok(exists (
  select 1 from pg_constraint c
  join pg_class r on r.oid = c.conrelid
  join pg_namespace n on n.oid = r.relnamespace
  where n.nspname = 'public'
    and r.relname = 'production_jobs'
    and c.conname = 'production_jobs_state_timestamps_check'
    and pg_get_constraintdef(c.oid) ilike '%ready_at >= started_at%'
), 'production job ready time cannot precede its start');
select ok(exists (
  select 1 from pg_constraint c
  join pg_class r on r.oid = c.conrelid
  join pg_namespace n on n.oid = r.relnamespace
  where n.nspname = 'public'
    and r.relname = 'production_jobs'
    and c.conname = 'production_jobs_state_timestamps_check'
    and pg_get_constraintdef(c.oid) ilike '%completed_at >= ready_at%'
), 'production job cannot complete before it is ready');

-- 84–86: balance, ledger, and order state writes are reserved for trusted RPCs.
select ok(not has_table_privilege('service_role', 'public.economy_ledger', 'INSERT'),
  'service_role cannot insert ledger entries directly');
select ok(not has_table_privilege('service_role', 'public.player_wallets', 'UPDATE'),
  'service_role cannot update wallet balances directly');
select ok(not has_table_privilege('service_role', 'public.customer_orders', 'UPDATE'),
  'service_role cannot fulfill orders by direct table update');

select ok(not has_table_privilege('service_role', 'public.player_wallets', 'INSERT'),
  'service_role cannot create wallet balances directly');
select ok(not has_table_privilege('service_role', 'public.player_wallets', 'DELETE'),
  'service_role cannot delete wallet balances directly');

select * from finish();
rollback;
