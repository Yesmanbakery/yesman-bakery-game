-- YESMAN BAKERY — short-lived opaque player sessions
-- Only the trusted Edge Function can create, inspect, or revoke these sessions.

begin;

create table public.player_sessions (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete restrict,
  token_hash text not null unique
    check (token_hash ~ '^[a-f0-9]{64}$'),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz,
  check (expires_at > created_at),
  check (revoked_at is null or revoked_at >= created_at)
);

create index player_sessions_player_expiry_idx
  on public.player_sessions(player_id, expires_at desc)
  where revoked_at is null;

alter table public.player_sessions enable row level security;

revoke all on public.player_sessions from public, anon, authenticated;
grant select, insert, update, delete on public.player_sessions to service_role;

comment on table public.player_sessions is
  'Opaque short-lived game sessions. Only token hashes are stored; raw bearer tokens are returned once to the client.';

commit;
