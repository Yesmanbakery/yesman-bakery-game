#!/usr/bin/env bash
set -euo pipefail

: "${DB_URL:?DB_URL must point to the disposable local Supabase database}"

# This sustained probe is deliberately restricted to loopback PostgreSQL.
case "$DB_URL" in
  *127.0.0.1*|*localhost*|*\[::1\]*) ;;
  *)
    echo "Refusing sustained rate-limit probe: DB_URL is not a loopback host." >&2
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

DURATION_SECONDS=6
CONCURRENCY_LEVELS=(1 4 8 16)
LIMIT=1000
WINDOW_SECONDS=86400

echo "Sustained rate-limit probe: disposable local DB only; ${DURATION_SECONDS}s per level; concurrency 1, 4, 8 and 16."
echo "Each request commits independently so advisory transaction locks are released between calls."

for concurrency in "${CONCURRENCY_LEVELS[@]}"; do
  SCOPE_HASH="$(printf 'yesman-rate-limit-sustained-%s-%s-%s' "$$" "$RANDOM" "$concurrency" | sha256sum | awk '{print $1}')"
  echo "$SCOPE_HASH" >> "$SCOPES_FILE"
  LEVEL_DIR="$TMP_DIR/level-$concurrency"
  mkdir -p "$LEVEL_DIR"
  PIDS_FILE="$LEVEL_DIR/pids"
  : > "$PIDS_FILE"

  SQL="with started as materialized (select clock_timestamp() as ts), consumed as materialized (select started.ts as started_at, result.allowed from started cross join lateral (select allowed from public.consume_rate_limit('$SCOPE_HASH', $LIMIT, $WINDOW_SECONDS)) as result), finished as materialized (select consumed.allowed, consumed.started_at, clock_timestamp() as finished_at from consumed) select case when finished.allowed then 'allowed' else 'denied' end, round((extract(epoch from (finished.finished_at - finished.started_at)) * 1000)::numeric, 3) from finished;"

  for worker in $(seq 1 "$concurrency"); do
    (
      set -o pipefail
      {
        deadline=$((SECONDS + DURATION_SECONDS))
        while (( SECONDS < deadline )); do
          printf '%s\n' "$SQL" || break
        done
      } | "${PSQL[@]}" > "$LEVEL_DIR/worker-$worker.out" 2> "$LEVEL_DIR/worker-$worker.err"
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
    cat "$LEVEL_DIR"/worker-*.err >&2
    echo "Sustained rate-limit probe failed at concurrency $concurrency." >&2
    exit 1
  fi

  cat "$LEVEL_DIR"/worker-*.out > "$LEVEL_DIR/all-results"
  if grep -q '^denied|' "$LEVEL_DIR/all-results"; then
    echo "Unexpected rate-limit denial with a deliberately high synthetic budget." >&2
    exit 1
  fi

  cut -d '|' -f 2 "$LEVEL_DIR/all-results" | sort -n > "$LEVEL_DIR/latencies"
  awk -v concurrency="$concurrency" '
    { values[NR] = $1; sum += $1 }
    END {
      n = NR
      if (n == 0) { print "No latency samples collected." > "/dev/stderr"; exit 1 }
      p50 = int((n * 0.50) + 0.999999)
      p95 = int((n * 0.95) + 0.999999)
      p99 = int((n * 0.99) + 0.999999)
      if (p50 < 1) p50 = 1
      if (p95 < 1) p95 = 1
      if (p99 < 1) p99 = 1
      printf "Concurrency %2d | samples %6d | mean %8.3f ms | p50 %8.3f ms | p95 %8.3f ms | p99 %8.3f ms | max %8.3f ms\n", concurrency, n, sum / n, values[p50], values[p95], values[p99], values[n]
    }
  ' "$LEVEL_DIR/latencies"

  # A single request after each load level checks that the shared scope remains usable.
  RECOVERY="$( "${PSQL[@]}" -c "select allowed from public.consume_rate_limit('$SCOPE_HASH', $LIMIT, $WINDOW_SECONDS);" )"
  if [[ "$RECOVERY" != "t" ]]; then
    echo "Post-load recovery probe failed at concurrency $concurrency." >&2
    exit 1
  fi
  echo "Post-load single-request probe passed at concurrency $concurrency."
done

echo "Sustained rate-limit probe completed; synthetic buckets will be removed."
