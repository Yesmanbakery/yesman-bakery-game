-- YESMAN BAKERY — server-authoritative player progression
-- Version 0.1: one XP award per successfully fulfilled customer order.
-- XP reward and level thresholds are provisional until economy simulation.
begin;
create table public.player_progress (
  player_id uuid primary key references public.players(id) on delete restrict,
  total_xp bigint not null default 0 check (total_xp >= 0),
  level integer generated always as (1 + (total_xp / 100)::integer) stored,
  updated_at timestamptz not null default clock_timestamp()
);
create table public.player_xp_events (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete restrict,
  source_type text not null check (source_type = 'customer_order'),
  source_id uuid not null,
  xp_amount integer not null check (xp_amount > 0),
  created_at timestamptz not null default clock_timestamp(),
  unique (player_id, source_type, source_id)
);
create index player_xp_events_player_created_idx
  on public.player_xp_events(player_id, created_at desc);
alter table public.player_progress enable row level security;
alter table public.player_xp_events enable row level security;
revoke all on public.player_progress, public.player_xp_events from public, anon, authenticated;
grant select on public.player_progress to service_role;
create or replace function public.award_customer_order_xp()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_event_id uuid;
  v_xp constant integer := 10;
begin
  if old.status = 'open' and new.status = 'fulfilled' then
    insert into public.player_xp_events (player_id, source_type, source_id, xp_amount)
    values (new.player_id, 'customer_order', new.id, v_xp)
    on conflict (player_id, source_type, source_id) do nothing
    returning id into v_event_id;
    if v_event_id is not null then
      insert into public.player_progress (player_id, total_xp)
      values (new.player_id, v_xp)
      on conflict (player_id) do update
      set total_xp = public.player_progress.total_xp + excluded.total_xp,
          updated_at = clock_timestamp();
    end if;
  end if;
  return new;
end;
$$;
create trigger customer_order_awards_xp
after update of status on public.customer_orders
for each row
when (old.status = 'open' and new.status = 'fulfilled')
execute function public.award_customer_order_xp();
revoke all on function public.award_customer_order_xp() from public, anon, authenticated, service_role;
commit;
