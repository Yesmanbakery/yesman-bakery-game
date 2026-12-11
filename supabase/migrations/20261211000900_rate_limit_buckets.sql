-- YESMAN BAKERY — atomic fixed-window rate limits for trusted Edge Functions
begin;

create table public.rate_limit_buckets (
  scope_hash text not null check (scope_hash ~ '^[a-f0-9]{64}$'),
  window_start timestamptz not null,
  hit_count integer not null check (hit_count > 0),
  expires_at timestamptz not null,
  primary key (scope_hash, window_start),
  check (expires_at > window_start)
);

alter table public.rate_limit_buckets enable row level security;
revoke all on public.rate_limit_buckets from public, anon, authenticated;
grant select, insert, update, delete on public.rate_limit_buckets to service_role;

create or replace function public.consume_rate_limit(
  p_scope_hash text,
  p_limit integer,
  p_window_seconds integer
)
returns table (
  allowed boolean,
  remaining integer,
  reset_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_window_start timestamptz;
  v_reset_at timestamptz;
  v_count integer;
begin
  if p_scope_hash is null or p_scope_hash !~ '^[a-f0-9]{64}
    raise exception using errcode = '22023', message = 'Invalid rate limit parameters';
  end if;

  v_window_start := pg_catalog.to_timestamp(
    (pg_catalog.floor(extract(epoch from v_now) / p_window_seconds) * p_window_seconds)::double precision
  );
  v_reset_at := v_window_start + pg_catalog.make_interval(secs => p_window_seconds);

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_scope_hash, 0));

  delete from public.rate_limit_buckets
  where scope_hash = p_scope_hash
    and expires_at <= v_now;

  insert into public.rate_limit_buckets as bucket (
    scope_hash, window_start, hit_count, expires_at
  )
  values (
    p_scope_hash, v_window_start, 1, v_reset_at + pg_catalog.make_interval(secs => p_window_seconds)
  )
  on conflict (scope_hash, window_start)
  do update set hit_count = least(bucket.hit_count + 1, p_limit + 1)
  returning hit_count into v_count;

  return query select
    v_count <= p_limit,
    greatest(p_limit - v_count, 0),
    v_reset_at;
end;
$$;

revoke all on function public.consume_rate_limit(text, integer, integer)
  from public, anon, authenticated, service_role;
grant execute on function public.consume_rate_limit(text, integer, integer)
  to service_role;

comment on table public.rate_limit_buckets is
  'Short-lived fixed-window counters keyed by server-generated SHA-256 scope hashes.';
comment on function public.consume_rate_limit(text, integer, integer) is
  'Atomically consumes one request from a fixed-window bucket. Trusted Edge Functions only.';

commit;

    or p_limit is null or p_limit < 1 or p_limit > 1000
    or p_window_seconds is null or p_window_seconds < 1 or p_window_seconds > 86400 then
    raise exception using errcode = '22023', message = 'Invalid rate limit parameters';
  end if;

  v_window_start := pg_catalog.to_timestamp(
    (pg_catalog.floor(extract(epoch from v_now) / p_window_seconds) * p_window_seconds)::double precision
  );
  v_reset_at := v_window_start + pg_catalog.make_interval(secs => p_window_seconds);

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_scope_hash, 0));

  delete from public.rate_limit_buckets
  where scope_hash = p_scope_hash
    and expires_at <= v_now;

  insert into public.rate_limit_buckets as bucket (
    scope_hash, window_start, hit_count, expires_at
  )
  values (
    p_scope_hash, v_window_start, 1, v_reset_at + pg_catalog.make_interval(secs => p_window_seconds)
  )
  on conflict (scope_hash, window_start)
  do update set hit_count = least(bucket.hit_count + 1, p_limit + 1)
  returning hit_count into v_count;

  return query select
    v_count <= p_limit,
    greatest(p_limit - v_count, 0),
    v_reset_at;
end;
$$;

revoke all on function public.consume_rate_limit(text, integer, integer)
  from public, anon, authenticated, service_role;
grant execute on function public.consume_rate_limit(text, integer, integer)
  to service_role;

comment on table public.rate_limit_buckets is
  'Short-lived fixed-window counters keyed by server-generated SHA-256 scope hashes.';
comment on function public.consume_rate_limit(text, integer, integer) is
  'Atomically consumes one request from a fixed-window bucket. Trusted Edge Functions only.';

commit;
