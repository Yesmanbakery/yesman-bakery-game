-- YESMAN BAKERY — SECURITY DEFINER search_path hardening tests

begin;

create extension if not exists pgtap with schema extensions;
select plan(4);

-- pg_options_to_table preserves the quoted empty GUC value as '""' on
-- the PostgreSQL version used by Supabase. Accept both representations
-- of an empty value to keep the assertion robust across versions.
select ok(
  exists (
    select 1
    from pg_catalog.pg_proc p
    cross join lateral pg_catalog.pg_options_to_table(p.proconfig) as cfg(option_name, option_value)
    where p.oid = 'public.apply_coin_transaction_internal(uuid, text, bigint, text, uuid, text)'::regprocedure
      and cfg.option_name = 'search_path'
      and cfg.option_value in ('', '""')
  ),
  'internal coin transaction helper uses an empty search_path'
);

select ok(
  exists (
    select 1
    from pg_catalog.pg_proc p
    cross join lateral pg_catalog.pg_options_to_table(p.proconfig) as cfg(option_name, option_value)
    where p.oid = 'public.initialize_player_wallet(uuid)'::regprocedure
      and cfg.option_name = 'search_path'
      and cfg.option_value in ('', '""')
  ),
  'wallet initialization uses an empty search_path'
);

select ok(
  exists (
    select 1
    from pg_catalog.pg_proc p
    cross join lateral pg_catalog.pg_options_to_table(p.proconfig) as cfg(option_name, option_value)
    where p.oid = 'public.apply_coin_transaction(uuid, text, bigint, text, uuid, text)'::regprocedure
      and cfg.option_name = 'search_path'
      and cfg.option_value in ('', '""')
  ),
  'coin transaction RPC uses an empty search_path'
);

select ok(
  exists (
    select 1
    from pg_catalog.pg_proc p
    cross join lateral pg_catalog.pg_options_to_table(p.proconfig) as cfg(option_name, option_value)
    where p.oid = 'public.initialize_player_inventory(uuid)'::regprocedure
      and cfg.option_name = 'search_path'
      and cfg.option_value in ('', '""')
  ),
  'starter inventory initialization uses an empty search_path'
);

select * from finish();
rollback;
