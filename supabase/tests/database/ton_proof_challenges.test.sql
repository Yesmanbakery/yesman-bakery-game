-- YESMAN BAKERY — TON proof challenge storage security tests
-- Synthetic fixtures only; transaction is rolled back.

begin;

create extension if not exists pgtap with schema extensions;
select plan(14);

insert into public.players (id, telegram_user_id)
values ('62000000-0000-4000-8000-000000000001', '6200000000000000001');

insert into public.player_sessions (id, player_id, token_hash, expires_at)
values
 ('62000000-0000-4000-8000-000000000011',
  '62000000-0000-4000-8000-000000000001',
  repeat('1', 64), now() + interval '1 hour');

select ok(
  to_regclass('public.ton_proof_challenges') is not null,
  'TON proof challenge table exists'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.ton_proof_challenges'::regclass),
  'RLS is enabled on TON proof challenges'
);
select ok(
  not has_table_privilege('anon', 'public.ton_proof_challenges', 'SELECT'),
  'anon cannot read TON proof challenges'
);
select ok(
  not has_table_privilege('authenticated', 'public.ton_proof_challenges', 'INSERT'),
  'authenticated cannot create TON proof challenges'
);
select ok(
  has_table_privilege('service_role', 'public.ton_proof_challenges', 'INSERT'),
  'service role can create TON proof challenges'
);
select ok(
  has_function_privilege('service_role',
    'public.consume_ton_proof_challenge(text,uuid,uuid,text)', 'EXECUTE'),
  'service role can atomically consume challenges'
);
select ok(
  not has_function_privilege('anon',
    'public.consume_ton_proof_challenge(text,uuid,uuid,text)', 'EXECUTE'),
  'anon cannot consume challenges'
);

select throws_ok($$
  insert into public.ton_proof_challenges
    (payload_hash, player_id, session_id, network, expires_at)
  values
    ('bad-hash',
     '62000000-0000-4000-8000-000000000001',
     '62000000-0000-4000-8000-000000000011',
     '-3', now() + interval '1 minute');
$$, '23514', null, 'malformed challenge hashes are rejected');

select throws_ok($$
  insert into public.ton_proof_challenges
    (payload_hash, player_id, session_id, network, expires_at)
  values
    (repeat('2', 64),
     '62000000-0000-4000-8000-000000000001',
     '62000000-0000-4000-8000-000000000011',
     '1', now() + interval '1 minute');
$$, '23514', null, 'unsupported TON networks are rejected');

insert into public.ton_proof_challenges
  (payload_hash, player_id, session_id, network, created_at, expires_at)
values
  (repeat('a', 64), '62000000-0000-4000-8000-000000000001',
   '62000000-0000-4000-8000-000000000011', '-3', now(), now() + interval '5 minutes'),
  (repeat('b', 64), '62000000-0000-4000-8000-000000000001',
   '62000000-0000-4000-8000-000000000011', '-239', now(), now() + interval '5 minutes'),
  (repeat('c', 64), '62000000-0000-4000-8000-000000000001',
   '62000000-0000-4000-8000-000000000011', '-3',
   now() - interval '2 hours', now() - interval '1 hour' - interval '55 minutes');

select is(
  public.consume_ton_proof_challenge(
    repeat('a', 64), '62000000-0000-4000-8000-000000000001',
    '62000000-0000-4000-8000-000000000011', '-3'),
  true, 'valid challenge is consumed for its player, session and network');

select is(
  public.consume_ton_proof_challenge(
    repeat('a', 64), '62000000-0000-4000-8000-000000000001',
    '62000000-0000-4000-8000-000000000011', '-3'),
  false, 'consumed challenge cannot be reused');

select is(
  public.consume_ton_proof_challenge(
    repeat('b', 64), '62000000-0000-4000-8000-000000000001',
    '62000000-0000-4000-8000-000000000011', '-3'),
  false, 'challenge cannot be consumed on a different network');

select is(
  public.consume_ton_proof_challenge(
    repeat('c', 64), '62000000-0000-4000-8000-000000000001',
    '62000000-0000-4000-8000-000000000011', '-3'),
  false, 'expired challenge cannot be consumed');

select is(
  (select count(*)::integer from public.ton_proof_challenges
   where payload_hash = repeat('a', 64)),
  0, 'successful consume removes the challenge atomically');

select * from finish();
rollback;
