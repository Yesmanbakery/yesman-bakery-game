-- YESMAN BAKERY — bounded security metadata retention tests
begin;

create extension if not exists pgtap with schema extensions;
select plan(9);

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

select * from finish();
rollback;
