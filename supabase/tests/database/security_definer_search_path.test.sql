-- YESMAN BAKERY — SECURITY DEFINER search_path hardening tests

begin;

create extension if not exists pgtap with schema extensions;
select plan(4);

select ok(
  exists (
    select 1
    from pg_catalog.pg_proc p
    cross join lateral pg_catalog.pg_options_to_table(p.proconfig) as cfg(option_name, option_value)
    where p.oid = 'public.apply_coin_transaction_internal(uuid, text, bigint, text, uuid, text)'::regprocedure
      and cfg.option_name = 'search_path'
      and cfg.option_value = ''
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
      and cfg.option_value = ''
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
      and cfg.option_value = ''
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
      and cfg.option_value = ''
  ),
  'starter inventory initialization uses an empty search_path'
);

select * from finish();
rollback;
