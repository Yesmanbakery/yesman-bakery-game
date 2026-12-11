#!/usr/bin/env bash
set -euo pipefail

: "${DB_URL:?DB_URL must point to the disposable local Supabase database}"
PSQL=(psql "$DB_URL" -X -q -v ON_ERROR_STOP=1)
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

# Dedicated fixtures: these IDs exist only in the disposable CI database.
"${PSQL[@]}" <<'SQL'
insert into public.players (id, telegram_user_id) values
  ('91000000-0000-4000-8000-000000000001', '9100000000000000001'),
  ('92000000-0000-4000-8000-000000000001', '9200000000000000001'),
  ('93000000-0000-4000-8000-000000000001', '9300000000000000001');

insert into public.player_wallets (player_id, coins) values
  ('91000000-0000-4000-8000-000000000001', 100),
  ('92000000-0000-4000-8000-000000000001', 100),
  ('93000000-0000-4000-8000-000000000001', 100);

insert into public.player_inventory (player_id, item_code, quantity, unit) values
  ('91000000-0000-4000-8000-000000000001', 'WHEAT_FLOUR', 0, 'grams'),
  ('92000000-0000-4000-8000-000000000001', 'WHEAT_FLOUR', 2000, 'grams'),
  ('93000000-0000-4000-8000-000000000001', 'TEST_BREAD_CONCURRENT', 1, 'units');

insert into public.recipe_versions (
  recipe_code, version, output_item_code, flour_grams,
  operating_cost_coins, duration_seconds
) values (
  'CONCURRENT_BREAD', 1, 'CONCURRENT_BREAD', 2000, 8, 300
);

insert into public.production_jobs (
  id, player_id, recipe_code, recipe_version, status,
  started_at, ready_at, completed_at,
  reserved_flour_grams, reserved_operating_cost_coins, idempotency_key
) values (
  '94000000-0000-4000-8000-000000000001',
  '93000000-0000-4000-8000-000000000001',
  'CONCURRENT_BREAD', 1, 'completed',
  now() - interval '10 minutes', now() - interval '5 minutes',
  now() - interval '5 minutes',
  2000, 8, 'concurrent-fulfillment-job'
);

insert into public.customer_orders (
  id, player_id, product_code, quantity, reward_coins
) values (
  '95000000-0000-4000-8000-000000000001',
  '93000000-0000-4000-8000-000000000001',
  'TEST_BREAD_CONCURRENT', 1, 25
);
SQL

echo "Concurrency check 1/3: duplicate flour purchase with the same idempotency key"
(
  "${PSQL[@]}" -c "select * from public.purchase_flour('91000000-0000-4000-8000-000000000001', 2, 'parallel-purchase-same-key');"
) >"$TMP_DIR/purchase-a.log" 2>&1 &
purchase_a=$!
(
  "${PSQL[@]}" -c "select * from public.purchase_flour('91000000-0000-4000-8000-000000000001', 2, 'parallel-purchase-same-key');"
) >"$TMP_DIR/purchase-b.log" 2>&1 &
purchase_b=$!
wait "$purchase_a"
wait "$purchase_b"

"${PSQL[@]}" <<'SQL'
do $$
begin
  if (select coins from public.player_wallets where player_id = '91000000-0000-4000-8000-000000000001') <> 90
    or (select quantity from public.player_inventory where player_id = '91000000-0000-4000-8000-000000000001' and item_code = 'WHEAT_FLOUR') <> 2000
    or (select count(*) from public.economy_ledger where player_id = '91000000-0000-4000-8000-000000000001' and idempotency_key = 'parallel-purchase-same-key') <> 1 then
    raise exception 'concurrent duplicate purchase changed economy more than once';
  end if;
end $$;
SQL

echo "Concurrency check 2/3: two production requests competing for the same flour"
(
  "${PSQL[@]}" -c "select * from public.enqueue_production('92000000-0000-4000-8000-000000000001', 'BREAD_HOUSE', 1, 'parallel-production-a');"
) >"$TMP_DIR/production-a.log" 2>&1 &
production_a=$!
(
  "${PSQL[@]}" -c "select * from public.enqueue_production('92000000-0000-4000-8000-000000000001', 'BREAD_HOUSE', 1, 'parallel-production-b');"
) >"$TMP_DIR/production-b.log" 2>&1 &
production_b=$!

set +e
wait "$production_a"
production_status_a=$?
wait "$production_b"
production_status_b=$?
set -e

if ! { [[ "$production_status_a" -eq 0 && "$production_status_b" -ne 0 ]] || [[ "$production_status_a" -ne 0 && "$production_status_b" -eq 0 ]]; }; then
  cat "$TMP_DIR/production-a.log" "$TMP_DIR/production-b.log"
  echo "Expected exactly one competing production request to succeed." >&2
  exit 1
fi

"${PSQL[@]}" <<'SQL'
do $$
begin
  if (select count(*) from public.production_jobs where player_id = '92000000-0000-4000-8000-000000000001' and status in ('queued', 'processing')) <> 1
    or (select quantity from public.player_inventory where player_id = '92000000-0000-4000-8000-000000000001' and item_code = 'WHEAT_FLOUR') <> 0
    or (select coins from public.player_wallets where player_id = '92000000-0000-4000-8000-000000000001') <> 92 then
    raise exception 'concurrent production requests overspent resources or created duplicate jobs';
  end if;
end $$;
SQL

echo "Concurrency check 3/3: duplicate customer-order fulfillment"
(
  "${PSQL[@]}" -c "select * from public.fulfill_customer_order('93000000-0000-4000-8000-000000000001', '95000000-0000-4000-8000-000000000001', '94000000-0000-4000-8000-000000000001', 'parallel-fulfillment-same-key');"
) >"$TMP_DIR/fulfillment-a.log" 2>&1 &
fulfillment_a=$!
(
  "${PSQL[@]}" -c "select * from public.fulfill_customer_order('93000000-0000-4000-8000-000000000001', '95000000-0000-4000-8000-000000000001', '94000000-0000-4000-8000-000000000001', 'parallel-fulfillment-same-key');"
) >"$TMP_DIR/fulfillment-b.log" 2>&1 &
fulfillment_b=$!
wait "$fulfillment_a"
wait "$fulfillment_b"

"${PSQL[@]}" <<'SQL'
do $$
begin
  if (select coins from public.player_wallets where player_id = '93000000-0000-4000-8000-000000000001') <> 125
    or (select quantity from public.player_inventory where player_id = '93000000-0000-4000-8000-000000000001' and item_code = 'TEST_BREAD_CONCURRENT') <> 0
    or (select status from public.customer_orders where id = '95000000-0000-4000-8000-000000000001') <> 'fulfilled'
    or (select count(*) from public.economy_ledger where player_id = '93000000-0000-4000-8000-000000000001' and idempotency_key = 'parallel-fulfillment-same-key' and operation_type = 'sale_revenue') <> 1 then
    raise exception 'concurrent duplicate fulfillment paid or consumed inventory more than once';
  end if;
end $$;
SQL

echo "All three concurrent economy checks passed."
