#!/usr/bin/env bash
set -euo pipefail

: "${DB_URL:?DB_URL must point to the disposable local Supabase database}"
PSQL=(psql "$DB_URL" -X -q -v ON_ERROR_STOP=1)
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

SELLER="9a000000-0000-4000-8000-000000000001"
BUYER="9b000000-0000-4000-8000-000000000001"

# Isolated synthetic players; this script runs only against the disposable CI DB.
"${PSQL[@]}" <<SQL
insert into public.players (id, telegram_user_id, status) values
  ('$SELLER', '9100000000000000091', 'active'),
  ('$BUYER', '9100000000000000092', 'active');
insert into public.player_wallets (player_id, coins) values
  ('$SELLER', 100),
  ('$BUYER', 100);
insert into public.player_inventory (player_id, item_code, quantity, unit)
values ('$SELLER', 'BREAD_HOUSE', 10, 'units');
SQL

"${PSQL[@]}" -At -c "select listing_id from public.marketplace_publish('$SELLER', 'BREAD_HOUSE', 2, 30, 'buy-cancel-race-listing')" >"$TMP_DIR/listing-id"
listing_id="$(tr -d '[:space:]' <"$TMP_DIR/listing-id")"
if [[ ! "$listing_id" =~ ^[0-9a-fA-F-]{36}$ ]]; then
  echo "Marketplace publish did not return a valid listing UUID." >&2
  cat "$TMP_DIR/listing-id" >&2
  exit 1
fi

echo "Marketplace concurrency check: purchase racing cancellation on the same listing"
(
  "${PSQL[@]}" -c "select pg_sleep(0.2); select * from public.marketplace_buy('$BUYER', '$listing_id', 'buy-cancel-race-buy');"
) >"$TMP_DIR/buy.log" 2>&1 &
buy_pid=$!
(
  "${PSQL[@]}" -c "select pg_sleep(0.2); select * from public.marketplace_cancel('$SELLER', '$listing_id', 'buy-cancel-race-cancel');"
) >"$TMP_DIR/cancel.log" 2>&1 &
cancel_pid=$!

set +e
wait "$buy_pid"
buy_status=$?
wait "$cancel_pid"
cancel_status=$?
set -e

if ! { [[ "$buy_status" -eq 0 && "$cancel_status" -ne 0 ]] || [[ "$buy_status" -ne 0 && "$cancel_status" -eq 0 ]]; }; then
  cat "$TMP_DIR/buy.log" "$TMP_DIR/cancel.log"
  echo "Expected exactly one of purchase or cancellation to succeed." >&2
  exit 1
fi

"${PSQL[@]}" <<SQL
do \$\$
declare
  v_status text;
  v_purchase_count bigint;
  v_seller_coins bigint;
  v_buyer_coins bigint;
  v_seller_stock bigint;
  v_buyer_stock bigint;
  v_money_entries bigint;
  v_return_entries bigint;
begin
  select status into v_status
  from public.marketplace_listings where id = '$listing_id';

  select count(*) into v_purchase_count
  from public.marketplace_purchases where listing_id = '$listing_id';

  select coins into v_seller_coins
  from public.player_wallets where player_id = '$SELLER';
  select coins into v_buyer_coins
  from public.player_wallets where player_id = '$BUYER';

  select coalesce(quantity, 0) into v_seller_stock
  from public.player_inventory
  where player_id = '$SELLER' and item_code = 'BREAD_HOUSE';
  select coalesce(quantity, 0) into v_buyer_stock
  from public.player_inventory
  where player_id = '$BUYER' and item_code = 'BREAD_HOUSE';

  select count(*) into v_money_entries
  from public.economy_ledger
  where reference_id in (
    select id from public.marketplace_purchases where listing_id = '$listing_id'
  )
  and operation_type in ('marketplace_purchase', 'marketplace_sale');

  select count(*) into v_return_entries
  from public.economy_ledger
  where reference_id = '$listing_id'
    and idempotency_key = 'marketplace:listing:' || '$listing_id' || ':return';

  if v_status = 'sold' then
    if v_purchase_count <> 1
      or v_seller_coins <> 130
      or v_buyer_coins <> 70
      or v_seller_stock <> 8
      or v_buyer_stock <> 2
      or v_money_entries <> 2
      or v_return_entries <> 0 then
      raise exception 'purchase won race but final marketplace state is inconsistent';
    end if;
  elsif v_status = 'cancelled' then
    if v_purchase_count <> 0
      or v_seller_coins <> 100
      or v_buyer_coins <> 100
      or v_seller_stock <> 10
      or v_buyer_stock <> 0
      or v_money_entries <> 0
      or v_return_entries <> 1 then
      raise exception 'cancellation won race but final marketplace state is inconsistent';
    end if;
  else
    raise exception 'race left listing in unexpected state: %', v_status;
  end if;
end
\$\$;
SQL

echo "Purchase-vs-cancellation race passed; exactly one terminal outcome was committed."
