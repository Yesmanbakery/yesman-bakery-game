#!/usr/bin/env bash
set -euo pipefail

: "${DB_URL:?DB_URL must point to the disposable local Supabase database}"

# Refuse remote hosts: this test is only for the disposable local CI database.
case "$DB_URL" in
  *127.0.0.1*|*localhost*|*\[::1\]*) ;;
  *)
    echo "Refusing rate-limit concurrency test: DB_URL is not a loopback host." >&2
    exit 1
    ;;
esac

PSQL=(psql "$DB_URL" -X -q -A -t -v ON_ERROR_STOP=1)
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

# Unique server-side scope hashes isolate this test from all other local fixtures.
SCOPE_HASH="$(printf 'yesman-rate-limit-ci-%s-%s' "$$" "$RANDOM" | sha256sum | awk '{print $1}')"
OTHER_SCOPE_HASH="$(printf 'yesman-rate-limit-independent-%s-%s' "$$" "$RANDOM" | sha256sum | awk '{print $1}')"
REQUESTS=32
LIMIT=5

echo "Rate-limit concurrency check 1/2: $REQUESTS simultaneous calls share one fixed-window budget"

for i in $(seq 1 "$REQUESTS"); do
  (
    "${PSQL[@]}" -c "select allowed from public.consume_rate_limit('$SCOPE_HASH', $LIMIT, 86400);" \
      >"$TMP_DIR/request-$i.out" 2>"$TMP_DIR/request-$i.err"
  ) &
  echo "$!" >> "$TMP_DIR/pids"
done

set +e
FAILED=0
while IFS= read -r pid; do
  wait "$pid" || FAILED=1
done < "$TMP_DIR/pids"
set -e

if [[ "$FAILED" -ne 0 ]]; then
  cat "$TMP_DIR"/request-*.err >&2
  exit 1
fi

cat "$TMP_DIR"/request-*.out > "$TMP_DIR/results"
ALLOWED="$(grep -xc 't' "$TMP_DIR/results" || true)"
DENIED="$(grep -xc 'f' "$TMP_DIR/results" || true)"

if [[ "$ALLOWED" -ne "$LIMIT" || "$DENIED" -ne "$((REQUESTS - LIMIT))" ]]; then
  cat "$TMP_DIR"/request-*.err >&2
  echo "Expected exactly $LIMIT allowed and $((REQUESTS - LIMIT)) denied requests; got $ALLOWED allowed and $DENIED denied." >&2
  exit 1
fi

echo "Rate-limit concurrency check 2/2: an independent scope has its own budget"
INDEPENDENT_RESULT="$("${PSQL[@]}" -c "select allowed from public.consume_rate_limit('$OTHER_SCOPE_HASH', $LIMIT, 86400);")"
if [[ "$INDEPENDENT_RESULT" != "t" ]]; then
  echo "An independent rate-limit scope was unexpectedly denied." >&2
  exit 1
fi

echo "Both rate-limit concurrency checks passed."
