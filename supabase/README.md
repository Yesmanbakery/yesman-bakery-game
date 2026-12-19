# Supabase local development

This folder contains the backend and database foundation for the YESMAN BAKERY Telegram Mini App. It is still under review and is not connected to a hosted Supabase project.

## Local validation

Requirements: Supabase CLI 3.6.0 and Docker.

From the repository root:

```sh
supabase start -x studio,imgproxy,mailpit
supabase db reset
supabase test db
supabase stop
```

`supabase db reset` recreates the local database and applies all migrations in order. It deletes local database data. Never point this command at a hosted project.

The GitHub Actions workflow runs the Edge Function unit tests, Deno type checks, local migrations, pgTAP database tests, and concurrent economy integration checks.

## What is implemented

- Telegram `initData` HMAC and freshness validation before accepting player identity.
- Player profiles keyed by the verified Telegram user ID.
- Opaque 256-bit bearer sessions with a 24-hour expiry. Only SHA-256 token hashes are stored.
- Atomic session creation with a maximum of five active sessions per player. Older or expired sessions are revoked when a new session exceeds the cap.
- Session resolution and logout revocation on the server.
- Server-side profile nickname updates.
- Starter wallet, 12 kg flour inventory, and six initial customer orders.
- Atomic flour purchases, production queue operations, and customer-order fulfillment.
- Server-authoritative state refresh, including offline production completion and customer-order replenishment.
- Per-player rate limits for session creation, state reads, production, purchases, fulfillment, and nickname updates.
- RLS and grants that prevent browser roles from directly reading or modifying economic tables.

## Edge Function configuration

The frontend uses these public build-time settings:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

They identify the Supabase project and its public anon key; they are not substitutes for server credentials.

The Edge Functions require server-side secrets:

- `TELEGRAM_BOT_TOKEN`
- `GAME_CORS_ORIGIN` — one exact origin for the deployed Telegram Mini App, including scheme and host (for example `https://game.example.com`), with no path or trailing slash. HTTPS is required; HTTP is accepted only for localhost development. All seven Edge Functions fail to start if this value is missing or invalid.
- Supabase-provided `SUPABASE_URL`
- Supabase-provided `SUPABASE_SERVICE_ROLE_KEY`

The bot token and service-role key must only exist in the Supabase project secret store. Never put either in frontend code, build-time `VITE_` variables, or Git.

## Security and release boundaries

- The browser never chooses a player ID for an economic operation. The server resolves it from the authenticated opaque session.
- Economic balances, inventory, production, and orders are read from and mutated by trusted Edge Functions and SQL transactions.
- The browser stores the session token only in module memory; it is not written to localStorage, sessionStorage, or URLs.
- Rate limits are per verified player. IP/global controls and load testing remain follow-up work.
- `cleanup_security_retention()` is a service-role-only, bounded cleanup operation: each call deletes at most 1,000 session rows after a 30-day expiry/revocation grace period and at most 1,000 rate-limit buckets one day after expiry. Active sessions and recent revocation records are retained.
- The cleanup function is not scheduled automatically. The preferred future option is a daily Supabase Cron job calling the SQL function directly, after verifying hosted-project permissions and receiving approval. See [the retention cleanup scheduling plan](../PLAN_PROGRAMACION_LIMPIEZA_RETENCION_V0_1.md). Do not expose it as a public Edge Function.
- All seven Edge Functions now require `GAME_CORS_ORIGIN` and reject wildcard, missing, malformed, non-HTTPS, or path-bearing values at startup. Configure the exact final Mini App origin before deploying.
- No hosted Supabase project has been connected, no remote migrations have been applied, and no Edge Function has been deployed.
- No $PAN token integration, wallet connection, deposit, withdrawal, real payment, or real-money reward is included.

Keep both pull requests in draft until the local checks pass and the code has been reviewed. Do not merge or deploy without explicit approval.
