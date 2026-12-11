-- YESMAN BAKERY — player session storage security tests

begin;

create extension if not exists pgtap with schema extensions;
select plan(14);

insert into public.players (id, telegram_user_id)
values ('60000000-0000-4000-8000-000000000001', '6000000000000000001');

select ok(
  to_regclass('public.player_sessions') is not null,
  'player_sessions table exists'
);

select ok(
  (select relrowsecurity from pg_class where oid = 'public.player_sessions'::regclass),
  'row level security is enabled'
);

select ok(
  not has_table_privilege('anon', 'public.player_sessions', 'SELECT'),
  'anon cannot read player sessions'
);

select ok(
  not has_table_privilege('anon', 'public.player_sessions', 'INSERT'),
  'anon cannot create player sessions'
);

select ok(
  not has_table_privilege('authenticated', 'public.player_sessions', 'SELECT'),
  'authenticated cannot read player sessions'
);

select ok(
  not has_table_privilege('authenticated', 'public.player_sessions', 'INSERT'),
  'authenticated cannot create player sessions'
);

select ok(
  has_table_privilege('service_role', 'public.player_sessions', 'SELECT'),
  'service role can read sessions'
);

select ok(
  has_table_privilege('service_role', 'public.player_sessions', 'INSERT'),
  'service role can create sessions'
);

select ok(
  has_table_privilege('service_role', 'public.player_sessions', 'UPDATE'),
  'service role can update sessions for revocation'
);

select throws_ok($$
  insert into public.player_sessions (player_id, token_hash, expires_at)
  values (
    '60000000-0000-4000-8000-000000000001',
    'not-a-sha256-hash',
    now() + interval '1 hour'
  );
$$, '23514', null, 'malformed token hashes are rejected');

select throws_ok($$
  insert into public.player_sessions (player_id, token_hash, expires_at, created_at)
  values (
    '60000000-0000-4000-8000-000000000001',
    repeat('a', 64),
    now() - interval '1 hour',
    now()
  );
$$, '23514', null, 'expired-at-creation sessions are rejected');

insert into public.player_sessions (player_id, token_hash, expires_at)
values (
  '60000000-0000-4000-8000-000000000001',
  repeat('b', 64),
  now() + interval '1 day'
);

select throws_ok($$
  insert into public.player_sessions (player_id, token_hash, expires_at)
  values (
    '60000000-0000-4000-8000-000000000001',
    repeat('b', 64),
    now() + interval '2 days'
  );
$$, '23505', null, 'duplicate session token hashes are rejected');

select throws_ok($$
  insert into public.player_sessions (player_id, token_hash, expires_at)
  values (
    '60000000-0000-4000-8000-000000000099',
    repeat('c', 64),
    now() + interval '1 day'
  );
$$, '23503', null, 'session cannot reference a missing player');

select throws_ok($$
  insert into public.player_sessions (
    player_id, token_hash, expires_at, created_at, revoked_at
  )
  values (
    '60000000-0000-4000-8000-000000000001',
    repeat('d', 64),
    now() + interval '1 day',
    now(),
    now() - interval '1 second'
  );
$$, '23514', null, 'revocation timestamp cannot predate session creation');

select * from finish();
rollback;
