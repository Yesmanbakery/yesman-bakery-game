-- YESMAN BAKERY — atomic active player session cap tests

begin;

create extension if not exists pgtap with schema extensions;
select plan(10);

insert into public.players (id, telegram_user_id)
values
  ('61000000-0000-4000-8000-000000000001', '6100000000000000001'),
  ('61000000-0000-4000-8000-000000000002', '6100000000000000002');

update public.players
set status = 'blocked'
where id = '61000000-0000-4000-8000-000000000002';

select ok(
  to_regprocedure('public.create_player_session(uuid,text,timestamp with time zone)') is not null,
  'atomic session creation function exists'
);

select ok(
  not has_function_privilege('anon', 'public.create_player_session(uuid,text,timestamp with time zone)', 'EXECUTE'),
  'anon cannot create player sessions'
);

select ok(
  not has_function_privilege('authenticated', 'public.create_player_session(uuid,text,timestamp with time zone)', 'EXECUTE'),
  'authenticated cannot create player sessions'
);

select ok(
  has_function_privilege('service_role', 'public.create_player_session(uuid,text,timestamp with time zone)', 'EXECUTE'),
  'service role can create player sessions'
);

select ok(
  public.create_player_session(
    '61000000-0000-4000-8000-000000000001',
    repeat('1', 64),
    clock_timestamp() + interval '24 hours'
  ) is not null,
  'first session is created'
);

select public.create_player_session(
  '61000000-0000-4000-8000-000000000001',
  repeat('2', 64),
  clock_timestamp() + interval '24 hours'
);
select public.create_player_session(
  '61000000-0000-4000-8000-000000000001',
  repeat('3', 64),
  clock_timestamp() + interval '24 hours'
);
select public.create_player_session(
  '61000000-0000-4000-8000-000000000001',
  repeat('4', 64),
  clock_timestamp() + interval '24 hours'
);
select public.create_player_session(
  '61000000-0000-4000-8000-000000000001',
  repeat('5', 64),
  clock_timestamp() + interval '24 hours'
);
select public.create_player_session(
  '61000000-0000-4000-8000-000000000001',
  repeat('6', 64),
  clock_timestamp() + interval '24 hours'
);
select public.create_player_session(
  '61000000-0000-4000-8000-000000000001',
  repeat('7', 64),
  clock_timestamp() + interval '24 hours'
);

select is(
  (
    select count(*)::integer
    from public.player_sessions
    where player_id = '61000000-0000-4000-8000-000000000001'
      and revoked_at is null
      and expires_at > clock_timestamp()
  ),
  5,
  'no player can keep more than five active sessions'
);

select is(
  (
    select count(*)::integer
    from public.player_sessions
    where player_id = '61000000-0000-4000-8000-000000000001'
      and token_hash in (repeat('1', 64), repeat('2', 64))
      and revoked_at is not null
  ),
  2,
  'the two oldest sessions are revoked when the cap is exceeded'
);

select throws_ok($$
  select public.create_player_session(
    '61000000-0000-4000-8000-000000000001',
    'not-a-sha256-hash',
    clock_timestamp() + interval '24 hours'
  );
$$, '22023', null, 'malformed token hashes are rejected');

select throws_ok($$
  select public.create_player_session(
    '61000000-0000-4000-8000-000000000002',
    repeat('8', 64),
    clock_timestamp() + interval '24 hours'
  );
$$, '42501', null, 'blocked players cannot open new sessions');

select * from finish();
rollback;
