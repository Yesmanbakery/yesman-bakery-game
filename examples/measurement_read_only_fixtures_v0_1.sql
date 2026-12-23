-- YESMAN BAKERY — local-only measurement examples with synthetic data
-- Version: 0.1
-- This file contains SELECT statements and inline VALUES fixtures only.
-- It does not read or write Supabase tables, create objects, or modify game data.
-- All players, IDs, amounts and timestamps below are fictional.
-- Run only in a disposable/local PostgreSQL session if desired.
--
-- Important:
-- * No query below is a production dashboard query.
-- * Replace fixture CTEs only after a separately approved local schema review.
-- * Never count polling/get-bakery-state requests as app opens or meaningful actions.
-- * Do not add both an order fulfillment and its sale_revenue ledger row as separate
--   meaningful actions; the order row is the canonical fulfillment source here.

-- ---------------------------------------------------------------------------
-- 1) Meaningful activity by day (synthetic operational records)
-- ---------------------------------------------------------------------------
WITH
production_jobs(player_id, id, status, created_at) AS (
  VALUES
    ('00000000-0000-0000-0000-000000000001'::uuid, '10000000-0000-0000-0000-000000000001'::uuid, 'completed', '2026-12-20 09:00:00+00'::timestamptz),
    ('00000000-0000-0000-0000-000000000001'::uuid, '10000000-0000-0000-0000-000000000002'::uuid, 'completed', '2026-12-20 10:00:00+00'::timestamptz),
    ('00000000-0000-0000-0000-000000000002'::uuid, '10000000-0000-0000-0000-000000000003'::uuid, 'processing', '2026-12-20 11:00:00+00'::timestamptz)
),
customer_orders(player_id, id, status, fulfilled_at) AS (
  VALUES
    ('00000000-0000-0000-0000-000000000001'::uuid, '20000000-0000-0000-0000-000000000001'::uuid, 'fulfilled', '2026-12-20 10:30:00+00'::timestamptz),
    ('00000000-0000-0000-0000-000000000002'::uuid, '20000000-0000-0000-0000-000000000002'::uuid, 'open', NULL::timestamptz)
),
economy_ledger(player_id, id, operation_type, created_at) AS (
  VALUES
    ('00000000-0000-0000-0000-000000000002'::uuid, '30000000-0000-0000-0000-000000000001'::uuid, 'purchase', '2026-12-20 12:00:00+00'::timestamptz),
    ('00000000-0000-0000-0000-000000000001'::uuid, '30000000-0000-0000-0000-000000000002'::uuid, 'sale_revenue', '2026-12-20 10:30:00+00'::timestamptz),
    ('00000000-0000-0000-0000-000000000001'::uuid, '30000000-0000-0000-0000-000000000003'::uuid, 'starter_grant', '2026-12-20 08:00:00+00'::timestamptz)
),
marketplace_purchases(id, buyer_player_id, seller_player_id, created_at) AS (
  VALUES
    ('40000000-0000-0000-0000-000000000001'::uuid, '00000000-0000-0000-0000-000000000002'::uuid, '00000000-0000-0000-0000-000000000001'::uuid, '2026-12-20 13:00:00+00'::timestamptz)
),
actions(player_id, action_key, occurred_at, action_type) AS (
  SELECT player_id, 'production:' || id::text, created_at, 'production_started'
  FROM production_jobs
  UNION ALL
  SELECT player_id, 'order:' || id::text, fulfilled_at, 'order_delivered'
  FROM customer_orders
  WHERE status = 'fulfilled' AND fulfilled_at IS NOT NULL
  UNION ALL
  SELECT player_id, 'flour_purchase:' || id::text, created_at, 'ingredient_purchase'
  FROM economy_ledger
  WHERE operation_type = 'purchase'
  UNION ALL
  SELECT buyer_player_id, 'market_buyer:' || id::text, created_at, 'marketplace_trade'
  FROM marketplace_purchases
  UNION ALL
  SELECT seller_player_id, 'market_seller:' || id::text, created_at, 'marketplace_trade'
  FROM marketplace_purchases
)
SELECT
  (occurred_at AT TIME ZONE 'UTC')::date AS utc_day,
  count(DISTINCT player_id) AS meaningful_dau,
  count(DISTINCT action_key) AS meaningful_actions
FROM actions
GROUP BY 1
ORDER BY 1;

-- Expected shape (illustrative): 2026-12-20 | 2 unique players | 6 actions.
-- The fulfilled order is counted once from customer_orders, not again from sale_revenue.
-- A production job counts as an accepted production action, even if it completes later.

-- ---------------------------------------------------------------------------
-- 2) Open DAU and exact-day D1 / D7 / D30 retention (synthetic app_open events)
-- ---------------------------------------------------------------------------
WITH app_open_events(player_id, opened_at) AS (
  VALUES
    ('00000000-0000-0000-0000-000000000001'::uuid, '2026-12-01 09:00:00+00'::timestamptz),
    ('00000000-0000-0000-0000-000000000001'::uuid, '2026-12-02 09:00:00+00'::timestamptz),
    ('00000000-0000-0000-0000-000000000001'::uuid, '2026-12-08 09:00:00+00'::timestamptz),
    ('00000000-0000-0000-0000-000000000001'::uuid, '2026-12-31 09:00:00+00'::timestamptz),
    ('00000000-0000-0000-0000-000000000002'::uuid, '2026-12-01 10:00:00+00'::timestamptz),
    ('00000000-0000-0000-0000-000000000002'::uuid, '2026-12-03 10:00:00+00'::timestamptz),
    ('00000000-0000-0000-0000-000000000003'::uuid, '2026-12-08 11:00:00+00'::timestamptz)
),
daily_opens AS (
  SELECT DISTINCT player_id, (opened_at AT TIME ZONE 'UTC')::date AS open_day
  FROM app_open_events
),
cohorts AS (
  SELECT player_id, min(open_day) AS cohort_day
  FROM daily_opens
  GROUP BY player_id
),
retention AS (
  SELECT
    c.cohort_day,
    count(*) AS cohort_players,
    count(*) FILTER (WHERE d1.player_id IS NOT NULL) AS returned_d1,
    count(*) FILTER (WHERE d7.player_id IS NOT NULL) AS returned_d7,
    count(*) FILTER (WHERE d30.player_id IS NOT NULL) AS returned_d30
  FROM cohorts c
  LEFT JOIN daily_opens d1
    ON d1.player_id = c.player_id AND d1.open_day = c.cohort_day + 1
  LEFT JOIN daily_opens d7
    ON d7.player_id = c.player_id AND d7.open_day = c.cohort_day + 7
  LEFT JOIN daily_opens d30
    ON d30.player_id = c.player_id AND d30.open_day = c.cohort_day + 30
  GROUP BY c.cohort_day
)
SELECT
  cohort_day,
  cohort_players,
  returned_d1,
  round(100.0 * returned_d1 / nullif(cohort_players, 0), 1) AS retention_d1_pct,
  returned_d7,
  round(100.0 * returned_d7 / nullif(cohort_players, 0), 1) AS retention_d7_pct,
  returned_d30,
  round(100.0 * returned_d30 / nullif(cohort_players, 0), 1) AS retention_d30_pct
FROM retention
ORDER BY cohort_day;

-- This is exact calendar-day retention, not "returned at any time within 7/30 days".
-- Incomplete cohorts must be excluded from published D7/D30 denominators until mature.
-- Open retention and meaningful-action retention must be calculated separately.

-- ---------------------------------------------------------------------------
-- 3) Daily coin flows by ledger operation (synthetic ledger rows)
-- ---------------------------------------------------------------------------
WITH economy_ledger(operation_type, amount_coins, created_at) AS (
  VALUES
    ('starter_grant', 120::bigint, '2026-12-20 08:00:00+00'::timestamptz),
    ('sale_revenue', 25::bigint, '2026-12-20 10:30:00+00'::timestamptz),
    ('operating_cost', -8::bigint, '2026-12-20 09:00:00+00'::timestamptz),
    ('purchase', -10::bigint, '2026-12-20 12:00:00+00'::timestamptz),
    ('marketplace_purchase', -20::bigint, '2026-12-20 13:00:00+00'::timestamptz),
    ('marketplace_sale', 20::bigint, '2026-12-20 13:00:00+00'::timestamptz)
)
SELECT
  (created_at AT TIME ZONE 'UTC')::date AS utc_day,
  operation_type,
  sum(amount_coins) AS net_coins,
  sum(abs(amount_coins)) AS absolute_movement
FROM economy_ledger
GROUP BY 1, 2
ORDER BY 1, 2;

-- Marketplace purchase/sale are opposite sides of one transfer. Their combined net is zero.
-- Do not classify the marketplace's gross volume as new coins or game revenue.

-- ---------------------------------------------------------------------------
-- 4) Production throughput and queue delay (synthetic production_jobs)
-- ---------------------------------------------------------------------------
WITH production_jobs(status, created_at, started_at, ready_at, completed_at) AS (
  VALUES
    ('completed', '2026-12-20 08:50:00+00'::timestamptz, '2026-12-20 09:00:00+00'::timestamptz, '2026-12-20 09:05:00+00'::timestamptz, '2026-12-20 09:05:03+00'::timestamptz),
    ('completed', '2026-12-20 09:10:00+00'::timestamptz, '2026-12-20 09:20:00+00'::timestamptz, '2026-12-20 09:25:00+00'::timestamptz, '2026-12-20 09:25:02+00'::timestamptz),
    ('queued', '2026-12-20 09:30:00+00'::timestamptz, NULL::timestamptz, NULL::timestamptz, NULL::timestamptz)
)
SELECT
  count(*) AS jobs_accepted,
  count(*) FILTER (WHERE status = 'completed') AS jobs_completed,
  round(avg(extract(epoch FROM (started_at - created_at))) FILTER (WHERE started_at IS NOT NULL), 1) AS avg_queue_seconds,
  round(avg(extract(epoch FROM (completed_at - started_at))) FILTER (WHERE completed_at IS NOT NULL), 1) AS avg_processing_seconds
FROM production_jobs;

-- The query separates queue delay from processing duration.
-- It is a synthetic demonstration; actual queue semantics must be checked against the
-- deployed migration set before using this in a real report.

-- ---------------------------------------------------------------------------
-- Safety checklist
-- ---------------------------------------------------------------------------
-- [ ] All fixture IDs and timestamps are fictional.
-- [ ] No production tables are referenced.
-- [ ] No INSERT / UPDATE / DELETE / DDL / RPC / extension calls are present.
-- [ ] No app_open events are assumed to exist in the current game.
-- [ ] No query result is a real player, economy or retention metric.
