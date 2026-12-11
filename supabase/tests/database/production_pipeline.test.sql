-- YESMAN BAKERY — production queue, resource reservation and offline completion

begin;

create extension if not exists pgtap with schema extensions;
select plan(31);

insert into public.players (id, telegram_user_id, status)
values
  ('80000000-0000-4000-8000-000000000001', '8000000000000000001', 'active'),
  ('80000000-0000-4000-8000-000000000002', '8000000000000000002', 'active'),
  ('80000000-0000-4000-8000-000000000003', '8000000000000000003', 'active'),
  ('80000000-0000-4000-8000-000000000004', '8000000000000000004', 'active'),
  ('80000000-0000-4000-8000-000000000005', '8000000000000000005', 'blocked');

insert into public.player_wallets (player_id, coins)
values
  ('80000000-0000-4000-8000-000000000001', 100),
  ('80000000-0000-4000-8000-000000000002', 200),
  ('80000000-0000-4000-8000-000000000003', 100),
  ('80000000-0000-4000-8000-000000000004', 0),
  ('80000000-0000-4000-8000-000000000005', 100);

insert into public.player_inventory (player_id, item_code, quantity, unit)
values
  ('80000000-0000-4000-8000-000000000001', 'WHEAT_FLOUR', 12000, 'grams'),
  ('80000000-0000-4000-8000-000000000002', 'WHEAT_FLOUR', 20000, 'grams'),
  ('80000000-0000-4000-8000-000000000003', 'WHEAT_FLOUR', 1000, 'grams'),
  ('80000000-0000-4000-8000-000000000004', 'WHEAT_FLOUR', 12000, 'grams'),
  ('80000000-0000-4000-8000-000000000005', 'WHEAT_FLOUR', 12000, 'grams');

select lives_ok($$
  select * from public.enqueue_production(
    '80000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 'first-batch'
  );
$$, 'first production batch starts');

select is(
  (select status from public.production_jobs
   where player_id = '80000000-0000-4000-8000-000000000001'
     and idempotency_key = 'first-batch'),
  'processing'::text,
  'first batch enters processing immediately'
);

select is(
  (select queue_position from public.production_jobs
   where player_id = '80000000-0000-4000-8000-000000000001'
     and idempotency_key = 'first-batch'),
  1,
  'first batch receives queue position one'
);

select ok(
  (select ready_at > started_at from public.production_jobs
   where player_id = '80000000-0000-4000-8000-000000000001'
     and idempotency_key = 'first-batch'),
  'server assigns a future ready time'
);

select is(
  (select quantity from public.player_inventory
   where player_id = '80000000-0000-4000-8000-000000000001'
     and item_code = 'WHEAT_FLOUR'),
  10000::bigint,
  'first batch reserves two kilograms of flour'
);

select is(
  (select coins from public.player_wallets
   where player_id = '80000000-0000-4000-8000-000000000001'),
  92::bigint,
  'first batch charges the operating cost once'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '80000000-0000-4000-8000-000000000001'
     and idempotency_key = 'production:first-batch:operating'),
  1,
  'operating cost is recorded once'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '80000000-0000-4000-8000-000000000001'
     and idempotency_key = 'production:first-batch:flour'
     and quantity_delta = -2000),
  1,
  'flour reservation is recorded once'
);

select lives_ok($$
  select * from public.enqueue_production(
    '80000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 'first-batch'
  );
$$, 'identical production request is idempotent');

select is(
  (select count(*)::integer from public.production_jobs
   where player_id = '80000000-0000-4000-8000-000000000001'
     and idempotency_key = 'first-batch'),
  1,
  'retry does not create a duplicate production job'
);

select is(
  (select quantity from public.player_inventory
   where player_id = '80000000-0000-4000-8000-000000000001'
     and item_code = 'WHEAT_FLOUR'),
  10000::bigint,
  'retry does not reserve flour twice'
);

select is(
  (select coins from public.player_wallets
   where player_id = '80000000-0000-4000-8000-000000000001'),
  92::bigint,
  'retry does not charge twice'
);

select throws_ok($$
  select * from public.enqueue_production(
    '80000000-0000-4000-8000-000000000001',
    'OTHER_RECIPE', 1, 'first-batch'
  );
$$, '22023', null, 'idempotency key cannot be reused for another recipe');

select lives_ok($$
  select * from public.enqueue_production(
    '80000000-0000-4000-8000-000000000001',
    'BREAD_HOUSE', 1, 'second-batch'
  );
$$, 'second batch enters the queue');

select is(
  (select status from public.production_jobs
   where player_id = '80000000-0000-4000-8000-000000000001'
     and idempotency_key = 'second-batch'),
  'queued'::text,
  'second batch waits in queue'
);

update public.production_jobs
set started_at = now() - interval '11 minutes',
    ready_at = now() - interval '6 minutes'
where player_id = '80000000-0000-4000-8000-000000000001'
  and idempotency_key = 'first-batch';

select is(
  public.refresh_bakery_state('80000000-0000-4000-8000-000000000001'),
  2,
  'server completes both batches after offline time has elapsed'
);

select is(
  (select count(*)::integer from public.production_jobs
   where player_id = '80000000-0000-4000-8000-000000000001'
     and status = 'completed'),
  2,
  'both elapsed jobs are marked completed'
);

select is(
  (select quantity from public.player_inventory
   where player_id = '80000000-0000-4000-8000-000000000001'
     and item_code = 'BREAD_HOUSE'),
  2::bigint,
  'each completed batch adds exactly one bread to inventory'
);

select is(
  (select count(*)::integer from public.economy_ledger
   where player_id = '80000000-0000-4000-8000-000000000001'
     and item_code = 'BREAD_HOUSE'
     and operation_type = 'adjustment'
     and quantity_delta = 1),
  2,
  'each completed batch creates one output ledger entry'
);

select is(
  public.refresh_bakery_state('80000000-0000-4000-8000-000000000001'),
  0,
  'repeated refresh does not complete jobs twice'
);

select is(
  (select quantity from public.player_inventory
   where player_id = '80000000-0000-4000-8000-000000000001'
     and item_code = 'BREAD_HOUSE'),
  2::bigint,
  'repeated refresh does not duplicate bread'
);

select lives_ok($$
  select * from public.enqueue_production(
    '80000000-0000-4000-8000-000000000002',
    'BREAD_HOUSE', 1, 'queue-cap-1'
  );
$$, 'queue capacity test batch one');

select lives_ok($$
  select * from public.enqueue_production(
    '80000000-0000-4000-8000-000000000002',
    'BREAD_HOUSE', 1, 'queue-cap-2'
  );
$$, 'queue capacity test batch two');

select lives_ok($$
  select * from public.enqueue_production(
    '80000000-0000-4000-8000-000000000002',
    'BREAD_HOUSE', 1, 'queue-cap-3'
  );
$$, 'queue capacity test batch three');

select lives_ok($$
  select * from public.enqueue_production(
    '80000000-0000-4000-8000-000000000002',
    'BREAD_HOUSE', 1, 'queue-cap-4'
  );
$$, 'queue capacity test batch four');

select lives_ok($$
  select * from public.enqueue_production(
    '80000000-0000-4000-8000-000000000002',
    'BREAD_HOUSE', 1, 'queue-cap-5'
  );
$$, 'queue capacity test batch five');

select lives_ok($$
  select * from public.enqueue_production(
    '80000000-0000-4000-8000-000000000002',
    'BREAD_HOUSE', 1, 'queue-cap-6'
  );
$$, 'queue capacity test batch six');

select is(
  (select count(*)::integer from public.production_jobs
   where player_id = '80000000-0000-4000-8000-000000000002'
     and status in ('queued', 'processing')),
  6,
  'queue never exceeds six active batches'
);

select throws_ok($$
  select * from public.enqueue_production(
    '80000000-0000-4000-8000-000000000002',
    'BREAD_HOUSE', 1, 'queue-cap-7'
  );
$$, '23514', null, 'seventh active batch is rejected');

select throws_ok($$
  select * from public.enqueue_production(
    '80000000-0000-4000-8000-000000000003',
    'BREAD_HOUSE', 1, 'not-enough-flour'
  );
$$, '23514', null, 'production is rejected without enough flour');

select throws_ok($$
  select * from public.enqueue_production(
    '80000000-0000-4000-8000-000000000004',
    'BREAD_HOUSE', 1, 'not-enough-coins'
  );
$$, '23514', null, 'production is rejected without enough coins');

select throws_ok($$
  select * from public.enqueue_production(
    '80000000-0000-4000-8000-000000000005',
    'BREAD_HOUSE', 1, 'blocked-player'
  );
$$, 'P0002', null, 'blocked player cannot enqueue production');

select throws_ok($$
  select * from public.enqueue_production(
    '80000000-0000-4000-8000-000000000001',
    'UNKNOWN_RECIPE', 1, 'unknown-recipe'
  );
$$, 'P0002', null, 'unknown recipe is rejected');

select ok(
  not has_table_privilege('service_role', 'public.production_jobs', 'INSERT')
  and not has_table_privilege('service_role', 'public.production_jobs', 'UPDATE')
  and not has_table_privilege('service_role', 'public.production_jobs', 'TRUNCATE'),
  'service role cannot directly mutate production jobs'
);

select * from finish();
rollback;
