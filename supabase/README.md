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
