-- YESMAN BAKERY — player progression XP tests
begin;
create extension if not exists pgtap with schema extensions;
select plan(11);
insert into public.players (id, telegram_user_id)
values ('91000000-0000-4000-8000-000000000001', '9100000000000000001');
insert into public.recipe_versions (recipe_code, version, output_item_code, output_quantity, flour_grams, operating_cost_coins, duration_seconds, enabled)
values ('BREAD_XP_TEST', 1, 'BREAD_HOUSE', 1, 2000, 8, 300, true);
insert into public.production_jobs (
 id, player_id, recipe_code, recipe_version, status, queue_position,
 started_at, ready_at, completed_at, reserved_flour_grams,
 reserved_operating_cost_coins, idempotency_key
) values (
 '91000000-0000-4000-8000-000000000002',
 '91000000-0000-4000-8000-000000000001',
 'BREAD_XP_TEST', 1, 'completed', 1,
 now() - interval '6 minutes', now() - interval '1 minute', now(),
 2000, 8, 'xp-test-production-1'
);
insert into public.customer_orders (id, player_id, product_code, quantity, reward_coins)
values ('91000000-0000-4000-8000-000000000003',
 '91000000-0000-4000-8000-000000000001', 'BREAD_HOUSE', 1, 25);
select is((select count(*)::integer from public.player_progress where player_id = '91000000-0000-4000-8000-000000000001'), 0, 'no progress row before first fulfilled order');
update public.customer_orders set status='open' where id='91000000-0000-4000-8000-000000000003';
select is((select count(*)::integer from public.player_xp_events where player_id='91000000-0000-4000-8000-000000000001'), 0, 'reaffirming open status does not award XP');
update public.customer_orders set status='fulfilled', fulfilled_at=now(),
 fulfilled_job_id='91000000-0000-4000-8000-000000000002',
 fulfillment_idempotency_key='xp-order-fulfillment-1'
where id='91000000-0000-4000-8000-000000000003';
select is((select total_xp from public.player_progress where player_id='91000000-0000-4000-8000-000000000001'), 10::bigint, 'fulfilled order awards ten XP');
select is((select level from public.player_progress where player_id='91000000-0000-4000-8000-000000000001'), 1, 'player starts at level one');
select is((select count(*)::integer from public.player_xp_events where player_id='91000000-0000-4000-8000-000000000001'), 1, 'one auditable XP event is recorded');
update public.customer_orders set status='fulfilled' where id='91000000-0000-4000-8000-000000000003';
select is((select total_xp from public.player_progress where player_id='91000000-0000-4000-8000-000000000001'), 10::bigint, 'repeating fulfilled state does not award XP again');
select is((select count(*)::integer from public.player_xp_events where player_id='91000000-0000-4000-8000-000000000001'), 1, 'unique source prevents duplicate XP events');
update public.player_progress set total_xp=100 where player_id='91000000-0000-4000-8000-000000000001';
select is((select level from public.player_progress where player_id='91000000-0000-4000-8000-000000000001'), 2, 'level advances at one-hundred-XP threshold');
select ok((select relrowsecurity from pg_class where oid='public.player_progress'::regclass), 'progress table has row-level security enabled');
select ok((select relrowsecurity from pg_class where oid='public.player_xp_events'::regclass), 'XP event table has row-level security enabled');
select ok(not has_table_privilege('anon', 'public.player_progress', 'select') and not has_table_privilege('anon', 'public.player_xp_events', 'select'), 'anonymous role cannot read progression or XP events');
select * from finish();
rollback;
