# Supabase local development

This folder contains the database foundation for YESMAN BAKERY. It is not connected to a hosted Supabase project yet.

## Requirements

- Supabase CLI installed on a development computer.
- Docker running.
- Use a disposable local development database first.

## Local validation

From the repository root:

```sh
supabase start
supabase db reset
supabase test db
supabase stop
```

`supabase db reset` recreates the local database and applies migrations in order. It deletes local database data, so do not use it against a hosted project.

The database tests are under `supabase/tests/database/`. They check that the expected tables exist, RLS is enabled, and browser-facing roles do not have direct SELECT privileges.

## Important safety boundaries

- Do not run `supabase db push` against production.
- Do not add project passwords, access tokens, service-role keys, or Telegram bot tokens to this repository.
- Never expose a Supabase service-role key in the browser.
- Do not connect the game frontend until trusted Telegram initData verification, player ownership, and server-side economic operations are implemented and tested.
- The migration is a proposed foundation. It has not yet been applied to a local or hosted database in this repository's workflow.


## Telegram player session Edge Function

The `player-session` function is an initial server-side authentication step:

1. The Telegram Mini App sends the original `Telegram.WebApp.initData` string.
2. The function validates its HMAC signature and `auth_date` using the server-only `TELEGRAM_BOT_TOKEN`.
3. It creates or recovers the player using the verified Telegram ID.
4. It rejects blocked profiles and initializes the starter wallet through the ledger-backed SQL function.
5. It returns the player's public profile fields and current coin balance.

Required Edge Function secrets (set only in the Supabase project secret store):

- `TELEGRAM_BOT_TOKEN`
- Supabase-provided `SUPABASE_URL`
- Supabase-provided `SUPABASE_SERVICE_ROLE_KEY`

Never place the bot token or service-role key in frontend code or Git.

This function is not yet a complete game session system: it does not issue a short-lived application access token, implement rate limiting, or provide production/inventory/order APIs. Do not connect economic frontend actions until those protections and server-side operations are implemented and tested. The function issues a random 256-bit opaque bearer token with a 24-hour expiry after successful verification. Only its SHA-256 hash is stored in `player_sessions`; the raw token is returned once. The session table is protected by RLS and unavailable to browser roles. The shared `resolvePlayerSession` helper validates a token by hash and expiry for future server endpoints.\n\nThe function is not deployed to a hosted Supabase project by this repository workflow.


## Player nickname updates

The `update-player-profile` Edge Function accepts only a valid opaque bearer session token. It resolves the session server-side, verifies that the associated player remains active, normalizes the requested nickname, enforces 2–32 characters, and updates only the authenticated player's `display_name`.

The Telegram username remains a separate optional field and is never used as the account key. Nicknames are not required to be unique. The function does not accept a player ID from the browser to choose whose profile to modify.

This endpoint has unit tests, but it has not been deployed to a hosted Supabase project or connected to the game UI.


New verified players receive the initial 12 kg flour stock through `initialize_player_inventory`. The grant is recorded once in the economy ledger and cannot be repeated to refill flour already consumed. The Edge Function initializes this stock alongside the starter coin wallet.
