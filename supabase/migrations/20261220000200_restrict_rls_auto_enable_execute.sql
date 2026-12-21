-- YESMAN BAKERY — restrict direct API execution of Supabase's automatic RLS event-trigger helper
-- The function is invoked by the database event trigger, not by application clients.

begin;

revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

commit;
