#!/usr/bin/env bash
set -euo pipefail

: "${DB_URL:?DB_URL must point to the disposable local Supabase database}"

# This bounded probe is permitted only against a loopback PostgreSQL host.
case "$DB_URL" in
  *127.0.0.1*|*localhost*|*\[::1\]*) ;;
  *)
    echo "Refusing rate-limit latency probe: DB_URL is not a loopback host." >&2
    exit 1
    ;;
esac

PSQL=(psql "$DB_URL" -X -q -A -t -F '|' -v ON_ERROR_STOP=1)
TMP_DIR="$(mktemp -d)"
SCOPES_FILE="$TMP_DIR/scopes"
touch "$SCOPES_FILE"

cleanup() {
  if [[ -s "$SCOPES_FILE" ]]; then
    SCOPE_LIST="$(paste -sd ',' "$SCOPES_FILE")"
    "${PSQL[@]}" -c "delete from public.rate_limit_buckets where scope_hash = any (string_to_array('$SCOPE_LIST', ','));" >/dev/null 2>&1 || true
  fi
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

ROUNDS=2
CONCURRENCY_LEVELS=(1 4 8 16 32)
LIMIT=1000
WINDOW_SECONDS=86400

echo "Bounded rate-limit latency probe: local database only; 2 rounds at concurrency 1, 4, 8, 16 and 32."
echo "Each measurement is taken inside PostgreSQL around consume_rate_limit; no production thresholds are asserted."

for concurrency in "${CONCURRENCY_LEVELS[@]}"; do
  LEVEL_FILE="$TMP_DIR/latency-$concurrency-ms"
  : > "$LEVEL_FILE"

  for round in $(seq 1 "$ROUNDS"); do
    SCOPE_HASH="$(printf 'yesman-rate-limit-latency-%s-%s-%s-%s' "$$" "$RANDOM" "$concurrency" "$round" | sha256sum | awk '{print $1}')"
    echo "$SCOPE_HASH" >> "$SCOPES_FILE"
    ROUND_DIR="$TMP_DIR/c-$concurrency-r-$round"
    mkdir -p "$ROUND_DIR"
    PIDS_FILE="$ROUND_DIR/pids"
    : > "$PIDS_FILE"

    for i in $(seq 1 "$concurrency"); do
      (
        "${PSQL[@]}" -c "with started as materialized (select clock_timestamp() as ts), consumed as materialized (select started.ts as started_at, result.allowed from started cross join lateral (select allowed from public.consume_rate_limit('$SCOPE_HASH', $LIMIT, $WINDOW_SECONDS)) as result), finished as materialized (select consumed.allowed, consumed.started_at, clock_timestamp() as finished_at from consumed) select finished.allowed, round((extract(epoch from (finished.finished_at - finished.started_at)) * 1000)::numeric, 3) from finished;" \
          > "$ROUND_DIR/request-$i.out" 2> "$ROUND_DIR/request-$i.err"
      ) &
      echo "$!" >> "$PIDS_FILE"
    done

    set +e
    FAILED=0
    while IFS= read -r pid; do
      wait "$pid" || FAILED=1
    done < "$PIDS_FILE"
    set -e

    if [[ "$FAILED" -ne 0 ]]; then
      cat "$ROUND_DIR"/request-*.err >&2
      echo "Rate-limit latency probe failed at concurrency $concurrency." >&2
      exit 1
    fi

    cat "$ROUND_DIR"/request-*.out >> "$ROUND_DIR/results"
    ALLOWED="$(grep -c '^t|' "$ROUND_DIR/results" || true)"
    if [[ "$ALLOWED" -ne "$concurrency" ]]; then
      cat "$ROUND_DIR"/request-*.err >&2
      echo "Expected $concurrency allowed requests at concurrency $concurrency; got $ALLOWED." >&2
      exit 1
    fi

    cut -d '|' -f 2 "$ROUND_DIR/results" >> "$LEVEL_FILE"
  done

  sort -n "$LEVEL_FILE" > "$LEVEL_FILE.sorted"
  awk -v concurrency="$concurrency" '
    { values[NR] = $1; sum += $1 }
    END {
      n = NR
      p50 = int((n * 0.50) + 0.999999)
      p95 = int((n * 0.95) + 0.999999)
      p99 = int((n * 0.99) + 0.999999)
      if (p50 < 1) p50 = 1
      if (p95 < 1) p95 = 1
      if (p99 < 1) p99 = 1
      printf "Concurrency %2d | samples %2d | mean %8.3f ms | p50 %8.3f ms | p95 %8.3f ms | p99 %8.3f ms | max %8.3f ms\n", concurrency, n, sum / n, values[p50], values[p95], values[p99], values[n]
    }
  ' "$LEVEL_FILE.sorted"
done

echo "Bounded rate-limit latency probe completed; synthetic buckets will be removed."
