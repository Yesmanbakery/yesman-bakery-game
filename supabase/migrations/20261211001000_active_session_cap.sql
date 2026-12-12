-- YESMAN BAKERY — cap active sessions per player
-- Keeps abandoned Telegram sessions from accumulating indefinitely.

begin;

create or replace function public.create_player_session(
  p_player_id uuid,
  p_token_hash text,
  p_expires_at timestamptz
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_session_id uuid;
begin
  if p_player_id is null
    or p_token_hash is null
    or p_token_hash !~ '^[a-f0-9]{64}$'
    or p_expires_at is null
    or p_expires_at <= v_now
    or p_expires_at > v_now + interval '24 hours 5 minutes' then
    raise exception using errcode = '22023', message = 'Invalid player session parameters';
  end if;

  -- Serialize session creation for this player, including simultaneous logins.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_player_id::text, 918273)
  );

  perform 1
  from public.players
  where id = p_player_id
    and status = 'active'
  for update;

  if not found then
    raise exception using errcode = '42501', message = 'Player is not active';
  end if;

  -- Expired credentials should not occupy one of the five active slots.
  update public.player_sessions
  set revoked_at = v_now
  where player_id = p_player_id
    and revoked_at is null
    and expires_at <= v_now;

  -- Keep the four newest active sessions; the new session becomes number five.
  update public.player_sessions
  set revoked_at = v_now
  where id in (
    select id
    from public.player_sessions
    where player_id = p_player_id
      and revoked_at is null
      and expires_at > v_now
    order by created_at desc, id desc
    offset 4
  );

  insert into public.player_sessions (player_id, token_hash, expires_at, created_at)
  values (p_player_id, p_token_hash, p_expires_at, v_now)
  returning id into v_session_id;

  return v_session_id;
end;
$$;

revoke all on function public.create_player_session(uuid, text, timestamptz)
  from public, anon, authenticated, service_role;
grant execute on function public.create_player_session(uuid, text, timestamptz)
  to service_role;

comment on function public.create_player_session(uuid, text, timestamptz) is
  'Creates a player session atomically, revokes expired sessions, and caps active sessions at five per player.';

commit;
