-- YESMAN BAKERY — restrict direct API execution of Supabase's automatic RLS event-trigger helper
-- The helper is provisioned by the hosted Supabase environment and is not present
-- in every local Supabase CLI stack. Apply the privilege change only when installed.

begin;

do $migration$
begin
  if pg_catalog.to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end
$migration$;

commit;
