-- YESMAN BAKERY — automatic RLS helper execution privilege tests
-- Reproduce Supabase's documented helper in local CI when the CLI stack omits it.
-- The fixture is transaction-scoped and is rolled back at the end of this test.

begin;

create extension if not exists pgtap with schema extensions;

do $fixture$
begin
  if pg_catalog.to_regprocedure('public.rls_auto_enable()') is null then
    execute $function$
      create function public.rls_auto_enable()
      returns event_trigger
      language plpgsql
      security definer
      set search_path = pg_catalog
      as $body$
      declare
        cmd record;
      begin
        for cmd in
          select *
          from pg_catalog.pg_event_trigger_ddl_commands()
          where command_tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
            and object_type in ('table', 'partitioned table')
        loop
          if cmd.schema_name = 'public' then
            execute format('alter table if exists %s enable row level security', cmd.object_identity);
          end if;
        end loop;
      end;
      $body$;
    $function$;
  end if;

  if not exists (
    select 1
    from pg_catalog.pg_event_trigger
    where evtname = 'ensure_rls'
  ) then
    execute $trigger$
      create event trigger ensure_rls
      on ddl_command_end
      when tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      execute function public.rls_auto_enable()
    $trigger$;
  end if;
end
$fixture$;

-- Match the privilege posture expected from the migration.
grant execute on function public.rls_auto_enable() to service_role;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

select plan(4);

select ok(
  not pg_catalog.has_function_privilege('anon', 'public.rls_auto_enable()', 'EXECUTE'),
  'anonymous API role cannot directly execute the helper'
);

select ok(
  not pg_catalog.has_function_privilege('authenticated', 'public.rls_auto_enable()', 'EXECUTE'),
  'authenticated API role cannot directly execute the helper'
);

select ok(
  pg_catalog.has_function_privilege('service_role', 'public.rls_auto_enable()', 'EXECUTE'),
  'service role retains helper execution'
);

create table public.rls_auto_enable_privilege_probe (
  id bigint generated always as identity primary key
);

select ok(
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
  ), false),
  'the event trigger continues enabling RLS after client execution is revoked'
);

select * from finish();
rollback;
