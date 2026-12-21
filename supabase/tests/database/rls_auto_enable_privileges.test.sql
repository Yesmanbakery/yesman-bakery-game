-- YESMAN BAKERY — automatic RLS helper execution privilege tests

begin;

create extension if not exists pgtap with schema extensions;
select plan(4);

select ok(
  not pg_catalog.has_function_privilege('anon', 'public.rls_auto_enable()', 'EXECUTE'),
  'anonymous API role cannot call the automatic RLS helper directly'
);

select ok(
  not pg_catalog.has_function_privilege('authenticated', 'public.rls_auto_enable()', 'EXECUTE'),
  'authenticated API role cannot call the automatic RLS helper directly'
);

select ok(
  pg_catalog.has_function_privilege('service_role', 'public.rls_auto_enable()', 'EXECUTE'),
  'service role retains the existing helper execution grant'
);

create table public.rls_auto_enable_privilege_probe (
  id bigint generated always as identity primary key
);

select ok(
  coalesce((
    select c.relrowsecurity
    from pg_catalog.pg_class c
    join pg_catalog.pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname = 'rls_auto_enable_privilege_probe'
  ), false),
  'automatic event trigger still enables RLS after client execution is revoked'
);

select * from finish();
rollback;
