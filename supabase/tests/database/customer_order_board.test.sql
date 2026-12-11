-- YESMAN BAKERY — customer order board lifecycle tests

begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into public.players (id, telegram_user_id)
values
  ('90000000-0000-4000-8000-000000000001', '9000000000000000001'),
  ('90000000-0000-4000-8000-000000000002', '9000000000000000002');

select is(
  public.initialize_player_orders('90000000-0000-4000-8000-000000000001'),
  6,
  'new player receives six initial customer orders'
);

select is(
  (select count(*)::integer from public.customer_orders
   where player_id = '90000000-0000-4000-8000-000000000001' and status = 'open'),
  6,
  'initial board contains six open orders'
);

select is(
  public.initialize_player_orders('90000000-0000-4000-8000-000000000001'),
  0,
  'initial order creation is idempotent'
);

select is(
  (select count(*)::integer from public.customer_orders
   where player_id = '90000000-0000-4000-8000-000000000001'),
  6,
  'reinitialization does not duplicate orders'
);

select is(
  public.initialize_player_orders('90000000-0000-4000-8000-000000000002'),
  6,
  'a different player receives an independent initial board'
);

select is(
  (select count(*)::integer from public.customer_orders
   where player_id = '90000000-0000-4000-8000-000000000002' and status = 'open'),
  6,
  'second player has six orders of their own'
);

update public.bakery_order_state
set next_order_at = now() - interval '1 second'
where player_id = '90000000-0000-4000-8000-000000000001';

delete from public.customer_orders
where id = (
  select id from public.customer_orders
  where player_id = '90000000-0000-4000-8000-000000000001'
  order by created_at
  limit 1
);

select is(
  public.refresh_customer_orders('90000000-0000-4000-8000-000000000001'),
  1,
  'one replacement order is created when the four-hour timer is due and a slot is open'
);

select is(
  (select count(*)::integer from public.customer_orders
   where player_id = '90000000-0000-4000-8000-000000000001' and status = 'open'),
  6,
  'replacement fills the board without exceeding six open orders'
);

select * from finish();
rollback;
