-- YESMAN BAKERY — SECURITY DEFINER search_path hardening tests

begin;

create extension if not exists pgtap with schema extensions;
select plan(4);

select ok(
  exists (
    select 1
    from pg_catalog.pg_proc p
    cross join lateral unnest(coalesce(p.proconfig, array[]::text[])) as cfg(setting)
    where p.oid = 'public.apply_coin_transaction_internal(uuid, text, bigint, text, uuid, text)'::regprocedure
      and split_part(cfg.setting, '=', 1) = 'search_path'
      and split_part(cfg.setting, '=', 2) = ''
  ),
  'internal coin transaction helper uses an empty search_path'
);

select ok(
  exists (
    select 1
    from pg_catalog.pg_proc p
    cross join lateral unnest(coalesce(p.proconfig, array[]::text[])) as cfg(setting)
    where p.oid = 'public.initialize_player_wallet(uuid)'::regprocedure
      and split_part(cfg.setting, '=', 1) = 'search_path'
      and split_part(cfg.setting, '=', 2) = ''
  ),
  'wallet initialization uses an empty search_path'
);

select ok(
  exists (
    select 1
    from pg_catalog.pg_proc p
    cross join lateral unnest(coalesce(p.proconfig, array[]::text[])) as cfg(setting)
    where p.oid = 'public.apply_coin_transaction(uuid, text, bigint, text, uuid, text)'::regprocedure
      and split_part(cfg.setting, '=', 1) = 'search_path'
      and split_part(cfg.setting, '=', 2) = ''
  ),
  'coin transaction RPC uses an empty search_path'
);

select ok(
  exists (
    select 1
    from pg_catalog.pg_proc p
    cross join lateral unnest(coalesce(p.proconfig, array[]::text[])) as cfg(setting)
    where p.oid = 'public.initialize_player_inventory(uuid)'::regprocedure
      and split_part(cfg.setting, '=', 1) = 'search_path'
      and split_part(cfg.setting, '=', 2) = ''
  ),
  'starter inventory initialization uses an empty search_path'
);

select * from finish();
rollback;
