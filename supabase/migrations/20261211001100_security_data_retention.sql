-- YESMAN BAKERY — bounded retention cleanup for security metadata
-- Keeps a grace period for replay investigation and removes only old metadata.

begin;

create or replace function public.cleanup_security_retention()
returns table (
  deleted_sessions integer,
  deleted_rate_limit_buckets integer
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
begin
  -- Bound each invocation so cleanup cannot monopolize the database.
  delete from public.player_sessions
  where ctid in (
    select ctid
    from public.player_sessions
    where expires_at <= v_now - interval '30 days'
       or revoked_at <= v_now - interval '30 days'
    order by coalesce(revoked_at, expires_at), id
    limit 1000
  );
  get diagnostics deleted_sessions = row_count;

  -- Rate-limit windows are no longer useful one day after expiration.
  delete from public.rate_limit_buckets
  where ctid in (
    select ctid
    from public.rate_limit_buckets
    where expires_at <= v_now - interval '1 day'
    order by expires_at, scope_hash, window_start
    limit 1000
  );
  get diagnostics deleted_rate_limit_buckets = row_count;

  return next;
end;
$$;

revoke all on function public.cleanup_security_retention()
  from public, anon, authenticated, service_role;
grant execute on function public.cleanup_security_retention()
  to service_role;

comment on function public.cleanup_security_retention() is
  'Deletes at most 1000 old session rows (30-day grace) and 1000 expired rate-limit buckets (1-day grace) per invocation. Trusted backend only.';

commit;
