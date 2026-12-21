-- YESMAN BAKERY — automatic RLS helper execution privilege tests
-- The hosted project provisions this helper; local Supabase CLI may omit it.

begin;

create extension if not exists pgtap with schema extensions;
select plan(4);

select ok(
  pg_catalog.to_regprocedure('public.rls_auto_enable()') is null
  or not pg_catalog.has_function_privilege('anon', 'public.rls_auto_enable()', 'EXECUTE'),
  'anonymous API role cannot directly execute the helper when it is installed'
);

select ok(
  pg_catalog.to_regprocedure('public.rls_auto_enable()') is null
  or not pg_catalog.has_function_privilege('authenticated', 'public.rls_auto_enable()', 'EXECUTE'),
  'authenticated API role cannot directly execute the helper when it is installed'
);

select ok(
  pg_catalog.to_regprocedure('public.rls_auto_enable()') is null
  or pg_catalog.has_function_privilege('service_role', 'public.rls_auto_enable()', 'EXECUTE'),
  'service role retains helper execution when the helper is installed'
);

create table public.rls_auto_enable_privilege_probe (
  id bigint generated always as identity primary key
);

select ok(
  pg_catalog.to_regprocedure('public.rls_auto_enable()') is null
  or (
    exists (
      select 1
      from pg_catalog.pg_event_trigger et
      where et.evtname = 'ensure_rls'
        and et.evtenabled = 'O'
    )
    and coalesce((
      select c.relrowsecurity
      from pg_catalog.pg_class c
      join pg_catalog.pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public'
        and c.relname = 'rls_auto_enable_privilege_probe'
    ), false)
  ),
  'the installed event trigger continues enabling RLS after client execution is revoked'
);

select * from finish();
rollback;
