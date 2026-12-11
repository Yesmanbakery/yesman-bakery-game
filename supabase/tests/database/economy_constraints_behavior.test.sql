-- YESMAN BAKERY — behavioral database constraint tests
-- These tests exercise real INSERT/UPDATE behavior, not only catalog definitions.

begin;

create extension if not exists pgtap with schema extensions;

select plan(19);

-- Isolated fixtures for this test transaction.
insert into public.players (id, telegram_user_id)
values
  ('10000000-0000-4000-8000-000000000001', '1000000000000001001'),
  ('10000000-0000-4000-8000-000000000002', '1000000000000001002');

insert into public.recipe_versions (
  recipe_code, version, output_item_code, flour_grams,
  operating_cost_coins, duration_seconds
)
values ('BREAD_HOUSE', 1, 'BREAD_HOUSE', 2000, 8, 300);

-- Telegram identity is mandatory, numeric, and unique per real player.
select throws_ok($$
  insert into public.players (id, telegram_user_id)
  values ('10000000-0000-4000-8000-000000000003', null);
$$, '23502', null, 'player without Telegram identity is rejected');

select throws_ok($$
  insert into public.players (id, telegram_user_id)
  values ('10000000-0000-4000-8000-000000000003', 'not-a-telegram-id');
$$, '23514', null, 'non-numeric Telegram identity is rejected');

select throws_ok($$
  insert into public.players (id, telegram_user_id)
  values ('10000000-0000-4000-8000-000000000003', '1000000000000001001');
$$, '23505', null, 'duplicate Telegram identity cannot create a second player');

-- Public Telegram username is optional; the player may also choose a display nickname.
select lives_ok($$
  update public.players
  set telegram_username = 'panadero123',
      display_name = 'Panadero Estrella'
  where id = '10000000-0000-4000-8000-000000000001';
$$, 'valid Telegram username and player nickname are accepted');

select throws_ok($$
  update public.players
  set telegram_username = 'bad-name!'
  where id = '10000000-0000-4000-8000-000000000002';
$$, '23514', null, 'invalid Telegram username format is rejected');

select throws_ok($$
  update public.players
  set display_name = ' '
  where id = '10000000-0000-4000-8000-000000000002';
$$, '23514', null, 'blank player nickname is rejected');

-- 1: a valid queued job can be inserted.
select lives_ok($$
  insert into public.production_jobs (
    id, player_id, recipe_code, recipe_version, status, queue_position,
    reserved_flour_grams, reserved_operating_cost_coins, idempotency_key
  ) values (
    '20000000-0000-4000-8000-000000000001',
    '10000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 'queued', 1, 2000, 8, 'job-valid-lifecycle'
  );
$$, 'valid queued production job is accepted');

-- 2–3: a queued job follows the valid processing and completed lifecycle.
select lives_ok($$
  update public.production_jobs
  set status = 'processing',
      started_at = '2026-01-01 10:00:00+00',
      ready_at = '2026-01-01 10:05:00+00'
  where id = '20000000-0000-4000-8000-000000000001';
$$, 'queued job can transition to processing with valid timestamps');

select lives_ok($$
  update public.production_jobs
  set status = 'completed',
      completed_at = '2026-01-01 10:05:01+00'
  where id = '20000000-0000-4000-8000-000000000001';
$$, 'processing job can transition to completed after ready_at');

-- 4–7: invalid lifecycle combinations are rejected by the database.
select throws_ok($$
  insert into public.production_jobs (
    player_id, recipe_code, recipe_version, status,
    reserved_flour_grams, reserved_operating_cost_coins, idempotency_key
  ) values (
    '10000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 'processing', 2000, 8, 'bad-processing-no-start'
  );
$$, '23514', null, 'processing job without timestamps is rejected');

select throws_ok($$
  insert into public.production_jobs (
    player_id, recipe_code, recipe_version, status, started_at, ready_at,
    reserved_flour_grams, reserved_operating_cost_coins, idempotency_key
  ) values (
    '10000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 'processing',
    '2026-01-01 10:05:00+00', '2026-01-01 10:00:00+00',
    2000, 8, 'bad-processing-ready-before-start'
  );
$$, '23514', null, 'processing job ready_at before started_at is rejected');

select throws_ok($$
  insert into public.production_jobs (
    player_id, recipe_code, recipe_version, status, started_at, ready_at, completed_at,
    reserved_flour_grams, reserved_operating_cost_coins, idempotency_key
  ) values (
    '10000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 'completed',
    '2026-01-01 10:00:00+00', '2026-01-01 10:05:00+00', '2026-01-01 10:04:59+00',
    2000, 8, 'bad-completed-too-early'
  );
$$, '23514', null, 'completed job before ready_at is rejected');

select throws_ok($$
  insert into public.production_jobs (
    player_id, recipe_code, recipe_version, status, started_at,
    reserved_flour_grams, reserved_operating_cost_coins, idempotency_key
  ) values (
    '10000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 'queued', '2026-01-01 10:00:00+00',
    2000, 8, 'bad-queued-has-start'
  );
$$, '23514', null, 'queued job with started_at is rejected');

-- 8–10: basic non-negative and positive-value constraints are enforced.
select throws_ok($$
  insert into public.production_jobs (
    player_id, recipe_code, recipe_version, status, queue_position,
    reserved_flour_grams, reserved_operating_cost_coins, idempotency_key
  ) values (
    '10000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 'queued', 0, 2000, 8, 'bad-queue-position'
  );
$$, '23514', null, 'queue position zero is rejected');

select throws_ok($$
  insert into public.production_jobs (
    player_id, recipe_code, recipe_version, status,
    reserved_flour_grams, reserved_operating_cost_coins, idempotency_key
  ) values (
    '10000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 'queued', -1, 8, 'bad-negative-flour'
  );
$$, '23514', null, 'negative reserved flour is rejected');

select throws_ok($$
  insert into public.player_wallets (player_id, coins)
  values ('10000000-0000-4000-8000-000000000001', -1);
$$, '23514', null, 'negative wallet balance is rejected');

-- 11: inventory cannot become negative.
select throws_ok($$
  insert into public.player_inventory (player_id, item_code, quantity, unit)
  values ('10000000-0000-4000-8000-000000000001', 'WHEAT_FLOUR', -1, 'grams');
$$, '23514', null, 'negative inventory quantity is rejected');

-- 12: a player cannot reuse a production idempotency key.
select throws_ok($$
  insert into public.production_jobs (
    player_id, recipe_code, recipe_version, status,
    reserved_flour_grams, reserved_operating_cost_coins, idempotency_key
  ) values (
    '10000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 'queued', 2000, 8, 'job-valid-lifecycle'
  );
$$, '23505', null, 'duplicate production idempotency key is rejected');

-- 13: production cannot reference a player that does not exist.
select throws_ok($$
  insert into public.production_jobs (
    player_id, recipe_code, recipe_version, status,
    reserved_flour_grams, reserved_operating_cost_coins, idempotency_key
  ) values (
    '10000000-0000-4000-8000-000000000099',
    'BREAD_HOUSE', 1, 'queued', 2000, 8, 'bad-player-reference'
  );
$$, '23503', null, 'unknown player reference is rejected');

select * from finish();
rollback;
