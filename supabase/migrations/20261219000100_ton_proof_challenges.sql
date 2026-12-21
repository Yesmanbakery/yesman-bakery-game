-- YESMAN BAKERY — single-use TON proof challenges
-- Local/test schema foundation only. No wallet connection or proof verification is enabled.

begin;

create table public.ton_proof_challenges (
  payload_hash text primary key
    check (payload_hash ~ '^[a-f0-9]{64}$'),
  player_id uuid not null references public.players(id) on delete cascade,
  session_id uuid not null references public.player_sessions(id) on delete cascade,
  network text not null check (network in ('-239', '-3')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  check (expires_at > created_at),
  check (expires_at <= created_at + interval '10 minutes')
);

create index ton_proof_challenges_expiry_idx
  on public.ton_proof_challenges(expires_at);

alter table public.ton_proof_challenges enable row level security;
revoke all on public.ton_proof_challenges from public, anon, authenticated;
grant select, insert, delete on public.ton_proof_challenges to service_role;

create or replace function public.consume_ton_proof_challenge(
  p_payload_hash text,
  p_player_id uuid,
  p_session_id uuid,
  p_network text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_consumed boolean := false;
  v_now timestamptz := clock_timestamp();
begin
  if p_payload_hash is null
    or p_payload_hash !~ '^[a-f0-9]{64}$'
    or p_player_id is null
    or p_session_id is null
    or p_network is null
    or p_network not in ('-239', '-3') then
    return false;
  end if;

  -- A single DELETE is the atomic consume operation: at most one concurrent
  -- request can consume a given payload hash.
  delete from public.ton_proof_challenges c
  where c.payload_hash = p_payload_hash
    and c.player_id = p_player_id
    and c.session_id = p_session_id
    and c.network = p_network
    and c.expires_at > v_now
    and exists (
      select 1
      from public.player_sessions s
      join public.players p on p.id = s.player_id
      where s.id = c.session_id
        and s.player_id = c.player_id
        and s.revoked_at is null
        and s.expires_at > v_now
        and p.status = 'active'
    )
  returning true into v_consumed;

  return coalesce(v_consumed, false);
end;
$$;

revoke all on function public.consume_ton_proof_challenge(text, uuid, uuid, text)
  from public, anon, authenticated, service_role;
grant execute on function public.consume_ton_proof_challenge(text, uuid, uuid, text)
  to service_role;

comment on table public.ton_proof_challenges is
  'Stores only SHA-256 hashes of short-lived, single-use TON proof payloads; trusted backend only.';
comment on function public.consume_ton_proof_challenge(text, uuid, uuid, text) is
  'Atomically consumes a valid TON proof challenge bound to one active player session and network. Call only after cryptographic proof verification.';

commit;
