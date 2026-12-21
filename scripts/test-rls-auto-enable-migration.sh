#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${DB_URL:-}" ]]; then
  echo "DB_URL must point to the disposable local Supabase CI database." >&2
  exit 1
fi

migration="supabase/migrations/20261220000200_restrict_rls_auto_enable_execute.sql"
if [[ ! -f "$migration" ]]; then
  echo "Migration not found: $migration" >&2
  exit 1
fi

# The local Supabase CLI stack may not provision this hosted helper. Create a
# disposable approximation with deliberately broad initial grants, then run
# the exact migration file under test against it.
psql "$DB_URL" -v ON_ERROR_STOP=1 <<'SQL'
do $guard$
begin
  if pg_catalog.to_regprocedure('public.rls_auto_enable()') is not null
     or exists (select 1 from pg_catalog.pg_event_trigger where evtname = 'ensure_rls') then
    raise exception 'Refusing to overwrite an existing RLS helper or event trigger in the CI database';
  end if;
end
$guard$;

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

create event trigger ensure_rls
on ddl_command_end
when tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
execute function public.rls_auto_enable();

grant execute on function public.rls_auto_enable() to public, anon, authenticated, service_role;
SQL

# Exercise the exact checked-in migration, not a hand-copied GRANT/REVOKE.
psql "$DB_URL" -v ON_ERROR_STOP=1 -f "$migration"

psql "$DB_URL" -v ON_ERROR_STOP=1 <<'SQL'
do $assertions$
begin
  if pg_catalog.has_function_privilege('anon', 'public.rls_auto_enable()', 'EXECUTE') then
    raise exception 'anon still has EXECUTE on public.rls_auto_enable()';
  end if;

  if pg_catalog.has_function_privilege('authenticated', 'public.rls_auto_enable()', 'EXECUTE') then
    raise exception 'authenticated still has EXECUTE on public.rls_auto_enable()';
  end if;

  if not pg_catalog.has_function_privilege('service_role', 'public.rls_auto_enable()', 'EXECUTE') then
    raise exception 'service_role lost EXECUTE on public.rls_auto_enable()';
  end if;
end
$assertions$;

create table public.rls_auto_enable_migration_probe (
  id bigint generated always as identity primary key
);

do $event_trigger_assertion$
begin
  if not exists (
    select 1
    from pg_catalog.pg_event_trigger et
    where et.evtname = 'ensure_rls'
      and et.evtenabled = 'O'
  ) then
    raise exception 'ensure_rls event trigger is not enabled';
  end if;

  if not coalesce((
    select c.relrowsecurity
    from pg_catalog.pg_class c
    join pg_catalog.pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname = 'rls_auto_enable_migration_probe'
  ), false) then
    raise exception 'ensure_rls did not enable RLS on the probe table';
  end if;
end
$event_trigger_assertion$;

drop table public.rls_auto_enable_migration_probe;
drop event trigger ensure_rls;
drop function public.rls_auto_enable();
SQL

echo "RLS helper migration passed against the disposable CI fixture."
