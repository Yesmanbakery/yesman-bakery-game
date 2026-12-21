-- YESMAN BAKERY — bounded security metadata retention tests
begin;

create extension if not exists pgtap with schema extensions;
select plan(16);

insert into public.players (id, telegram_user_id)
values ('62000000-0000-4000-8000-000000000001', '6200000000000000001');

select ok(
  to_regprocedure('public.cleanup_security_retention()') is not null,
  'security retention cleanup function exists'
);
select ok(
  not has_function_privilege('anon', 'public.cleanup_security_retention()', 'EXECUTE'),
  'anon cannot run security retention cleanup'
);
select ok(
  not has_function_privilege('authenticated', 'public.cleanup_security_retention()', 'EXECUTE'),
  'authenticated cannot run security retention cleanup'
);
select ok(
  has_function_privilege('service_role', 'public.cleanup_security_retention()', 'EXECUTE'),
  'service role can run security retention cleanup'
);
select ok(
  has_function_privilege('postgres', 'public.cleanup_security_retention()', 'EXECUTE'),
  'postgres can run cleanup when invoked by a trusted database scheduler'
);

insert into public.player_sessions (player_id, token_hash, expires_at, created_at, revoked_at)
values
  ('62000000-0000-4000-8000-000000000001', repeat('a', 64), now() + interval '1 day', now(), null),
  ('62000000-0000-4000-8000-000000000001', repeat('b', 64), now() - interval '1 day', now() - interval '2 days', null),
  ('62000000-0000-4000-8000-000000000001', repeat('c', 64), now() - interval '31 days', now() - interval '40 days', null),
  ('62000000-0000-4000-8000-000000000001', repeat('d', 64), now() + interval '1 day', now() - interval '2 days', now() - interval '1 day'),
  ('62000000-0000-4000-8000-000000000001', repeat('e', 64), now() + interval '1 day', now() - interval '40 days', now() - interval '31 days');

insert into public.rate_limit_buckets (scope_hash, window_start, hit_count, expires_at)
values
  (repeat('f', 64), now() - interval '3 days', 1, now() - interval '2 days'),
  (repeat('0', 64), now() - interval '3 hours', 1, now() - interval '2 hours');

select is(
  (select deleted_sessions from public.cleanup_security_retention()),
  2,
  'cleanup deletes only sessions older than the 30-day grace period'
);

select is(
  (select count(*)::integer from public.player_sessions),
  3,
  'active and recently expired or revoked sessions are retained'
);

select is(
  (select count(*)::integer from public.rate_limit_buckets),
  1,
  'cleanup deletes old rate-limit buckets but retains recent expired windows'
);

select is(
  (select count(*)::integer from public.player_sessions where token_hash = repeat('a', 64)),
  1,
  'active session is never deleted'
);

select is(
  (select count(*)::integer from public.player_sessions where token_hash = repeat('d', 64)),
  1,
  'recently revoked session is retained during the grace period'
);


-- Exercise the per-invocation batch ceiling and eventual cleanup across runs.
insert into public.player_sessions (player_id, token_hash, expires_at, created_at, revoked_at)
select
  '62000000-0000-4000-8000-000000000001'::uuid,
  lpad(to_hex(g), 64, '0'),
  now() - interval '31 days',
  now() - interval '40 days',
  null
from generate_series(1, 1001) as g;

insert into public.rate_limit_buckets (scope_hash, window_start, hit_count, expires_at)
select
  lpad(to_hex(g), 64, '0'),
  now() - interval '3 days',
  1,
  now() - interval '2 days'
from generate_series(1, 1001) as g;

create temporary table first_cleanup_batch as
select * from public.cleanup_security_retention();

select is(
  (select deleted_sessions from first_cleanup_batch),
  1000,
  'session cleanup never deletes more than 1000 rows per invocation'
);
select is(
  (select deleted_rate_limit_buckets from first_cleanup_batch),
  1000,
  'rate-limit cleanup never deletes more than 1000 rows per invocation'
);
select is(
  (select count(*)::integer from public.player_sessions where expires_at <= now() - interval '30 days'),
  1,
  'one old session remains for a later bounded cleanup'
);
select is(
  (select count(*)::integer from public.rate_limit_buckets where expires_at <= now() - interval '1 day'),
  1,
  'one old rate-limit bucket remains for a later bounded cleanup'
);

create temporary table second_cleanup_batch as
select * from public.cleanup_security_retention();

select is(
  (select deleted_sessions from second_cleanup_batch),
  1,
  'a subsequent invocation removes the remaining old session'
);
select is(
  (select deleted_rate_limit_buckets from second_cleanup_batch),
  1,
  'a subsequent invocation removes the remaining old rate-limit bucket'
);

select * from finish();
rollback;
