#!/usr/bin/env bash
set -euo pipefail

: "${DB_URL:?DB_URL must point to the disposable local Supabase database}"

SELLER="99000000-0000-4000-8000-000000000001"
BUYER="99000000-0000-4000-8000-000000000002"
BAD_LISTING="99999990-0000-4000-8000-000000000001"
BAD_PURCHASE="99999990-0000-4000-8000-000000000002"
DIAGNOSTIC="supabase/diagnostics/economy_read_only_audit.sql"
VALID_OUTPUT="/tmp/economy-audit-valid-fixtures.txt"
ANOMALY_OUTPUT="/tmp/economy-audit-anomaly-fixtures.txt"

cleanup() {
  psql "$DB_URL" -X -v ON_ERROR_STOP=1 >/dev/null <<SQL || true
delete from public.economy_ledger where player_id in ('$SELLER', '$BUYER');
delete from public.marketplace_purchases where id = '$BAD_PURCHASE' or buyer_player_id in ('$SELLER', '$BUYER');
delete from public.marketplace_listings where id = '$BAD_LISTING' or seller_player_id in ('$SELLER', '$BUYER');
delete from public.player_wallets where player_id in ('$SELLER', '$BUYER');
delete from public.player_inventory where player_id in ('$SELLER', '$BUYER');
delete from public.players where id in ('$SELLER', '$BUYER');
SQL
}
trap cleanup EXIT

# Commit a fully balanced synthetic marketplace lifecycle so the read-only
# diagnostic can inspect it from a separate database connection.
psql "$DB_URL" -X -v ON_ERROR_STOP=1 <<'SQL'
begin;

insert into public.players (id, telegram_user_id, status)
values
  ('99000000-0000-4000-8000-000000000001', '9900000000000000001', 'active'),
  ('99000000-0000-4000-8000-000000000002', '9900000000000000002', 'active');

insert into public.player_wallets (player_id, coins)
values
  ('99000000-0000-4000-8000-000000000001', 100),
  ('99000000-0000-4000-8000-000000000002', 100);

insert into public.economy_ledger
  (player_id, operation_type, amount_coins, idempotency_key, reason)
values
  ('99000000-0000-4000-8000-000000000001', 'starter_grant', 100, 'recon-fixture-seller-grant', 'Synthetic reconciliation fixture'),
  ('99000000-0000-4000-8000-000000000002', 'starter_grant', 100, 'recon-fixture-buyer-grant', 'Synthetic reconciliation fixture');

insert into public.player_inventory (player_id, item_code, quantity, unit)
values ('99000000-0000-4000-8000-000000000001', 'BREAD_HOUSE', 10, 'units');

insert into public.economy_ledger
  (player_id, operation_type, amount_coins, item_code, quantity_delta, idempotency_key, reason)
values
  ('99000000-0000-4000-8000-000000000001', 'adjustment', 0, 'BREAD_HOUSE', 10, 'recon-fixture-initial-stock', 'Synthetic reconciliation fixture');

select * from public.marketplace_publish(
  '99000000-0000-4000-8000-000000000001', 'BREAD_HOUSE', 3, 40, 'recon-fixture-sold-listing'
);
select * from public.marketplace_buy(
  '99000000-0000-4000-8000-000000000002',
  (select id from public.marketplace_listings where idempotency_key = 'recon-fixture-sold-listing'),
  'recon-fixture-purchase'
);
select * from public.marketplace_publish(
  '99000000-0000-4000-8000-000000000001', 'BREAD_HOUSE', 2, 20, 'recon-fixture-cancelled-listing'
);
select * from public.marketplace_cancel(
  '99000000-0000-4000-8000-000000000001',
  (select id from public.marketplace_listings where idempotency_key = 'recon-fixture-cancelled-listing'),
  'recon-fixture-cancellation'
);

commit;
SQL

# A clean lifecycle must not appear in any anomaly result.
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f "$DIAGNOSTIC" > "$VALID_OUTPUT"
if grep -E "$SELLER|$BUYER" "$VALID_OUTPUT"; then
  echo "Unexpected reconciliation anomaly for consistent synthetic fixtures." >&2
  exit 1
fi

# Add intentionally incomplete marketplace rows. The diagnostic must report
# the listing reservation, monetary settlement, and inventory-marker anomalies.
psql "$DB_URL" -X -v ON_ERROR_STOP=1 <<SQL
begin;
insert into public.marketplace_listings
  (id, seller_player_id, item_code, quantity, unit, price_coins, status, idempotency_key)
values
  ('$BAD_LISTING', '$SELLER', 'BREAD_HOUSE', 1, 'units', 10, 'active', 'recon-fixture-corrupt-listing');

insert into public.marketplace_purchases
  (id, listing_id, buyer_player_id, seller_player_id, item_code, quantity, price_coins, idempotency_key)
values
  ('$BAD_PURCHASE', '$BAD_LISTING', '$BUYER', '$SELLER', 'BREAD_HOUSE', 1, 10, 'recon-fixture-corrupt-purchase');
commit;
SQL

psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f "$DIAGNOSTIC" > "$ANOMALY_OUTPUT"
for expected_id in "$BAD_LISTING" "$BAD_PURCHASE"; do
  if ! grep -q "$expected_id" "$ANOMALY_OUTPUT"; then
    echo "Diagnostic failed to detect expected synthetic anomaly: $expected_id" >&2
    exit 1
  fi
done

echo "Marketplace reconciliation diagnostic passed with consistent and deliberately inconsistent synthetic fixtures."
