-- YESMAN BAKERY — transactional production queue and offline completion

begin;

insert into public.recipe_versions (
  recipe_code, version, output_item_code, output_quantity,
  flour_grams, operating_cost_coins, duration_seconds
)
values ('BREAD_HOUSE', 1, 'BREAD_HOUSE', 1, 2000, 8, 300)
on conflict (recipe_code, version) do nothing;

-- The service role may read game state but cannot directly mutate economic tables.
revoke all on public.player_wallets, public.player_inventory, public.recipe_versions,
  public.production_jobs, public.bakery_order_state, public.customer_orders,
  public.economy_ledger
from service_role;

grant select on public.player_wallets, public.player_inventory, public.recipe_versions,
  public.production_jobs, public.bakery_order_state, public.customer_orders,
  public.economy_ledger
to service_role;

create or replace function public.refresh_bakery_state(p_player_id uuid)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_player_status text;
  v_now timestamptz;
  v_job public.production_jobs%rowtype;
  v_next_job public.production_jobs%rowtype;
  v_recipe public.recipe_versions%rowtype;
  v_next_start timestamptz;
  v_inventory_quantity bigint;
  v_completed integer := 0;
begin
  select p.status into v_player_status
  from public.players p
  where p.id = p_player_id
  for update;

  if not found or v_player_status <> 'active' then
    raise exception 'active player not found' using errcode = 'P0002';
  end if;

  v_now := clock_timestamp();

  loop
    select j.* into v_job
    from public.production_jobs j
    where j.player_id = p_player_id
      and j.status = 'processing'
    order by j.queue_position
    limit 1
    for update;

    if found then
      if v_job.ready_at > v_now then
        exit;
      end if;

      select r.* into v_recipe
      from public.recipe_versions r
      where r.recipe_code = v_job.recipe_code
        and r.version = v_job.recipe_version;

      if not found then
        raise exception 'production recipe version not found' using errcode = 'P0002';
      end if;

      update public.production_jobs
      set status = 'completed',
          completed_at = v_job.ready_at
      where id = v_job.id
        and player_id = p_player_id
        and status = 'processing';

      insert into public.player_inventory (player_id, item_code, quantity, unit)
      values (p_player_id, v_recipe.output_item_code, v_recipe.output_quantity, 'units')
      on conflict (player_id, item_code) do update
        set quantity = public.player_inventory.quantity + excluded.quantity,
            updated_at = v_now
        where public.player_inventory.unit = 'units'
      returning quantity into v_inventory_quantity;

      if not found then
        raise exception 'output inventory unit mismatch' using errcode = '23514';
      end if;

      insert into public.economy_ledger (
        player_id, operation_type, amount_coins, item_code,
        quantity_delta, reference_id, idempotency_key, reason
      )
      values (
        p_player_id, 'adjustment', 0, v_recipe.output_item_code,
        v_recipe.output_quantity, v_job.id,
        'production:' || v_job.id::text || ':output',
        'Completed production output'
      );

      v_completed := v_completed + 1;
      v_next_start := v_job.ready_at;
    else
      v_next_start := v_now;
    end if;

    select j.* into v_next_job
    from public.production_jobs j
    where j.player_id = p_player_id
      and j.status = 'queued'
    order by j.queue_position, j.created_at
    limit 1
    for update;

    if not found then
      exit;
    end if;

    select r.* into v_recipe
    from public.recipe_versions r
    where r.recipe_code = v_next_job.recipe_code
      and r.version = v_next_job.recipe_version;

    if not found then
      raise exception 'queued production recipe version not found' using errcode = 'P0002';
    end if;

    update public.production_jobs
    set status = 'processing',
        started_at = v_next_start,
        ready_at = v_next_start + make_interval(secs => v_recipe.duration_seconds)
    where id = v_next_job.id
      and player_id = p_player_id
      and status = 'queued';
  end loop;

  return v_completed;
end;
$$;

create or replace function public.enqueue_production(
  p_player_id uuid,
  p_recipe_code text,
  p_recipe_version integer,
  p_idempotency_key text
)
returns table (
  job_id uuid,
  job_status text,
  queue_position integer,
  ready_at timestamptz,
  coins_after bigint,
  flour_after bigint
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_player_status text;
  v_existing public.production_jobs%rowtype;
  v_recipe public.recipe_versions%rowtype;
  v_job_id uuid;
  v_status text;
  v_position integer;
  v_now timestamptz := clock_timestamp();
  v_started_at timestamptz;
  v_ready_at timestamptz;
  v_flour bigint;
  v_flour_after bigint;
  v_active_count integer;
  v_processing_count integer;
  v_balance bigint;
  v_ledger_id uuid;
begin
  if p_idempotency_key is null or length(p_idempotency_key) not between 1 and 80 then
    raise exception 'invalid idempotency key' using errcode = '22023';
  end if;
  if p_recipe_code is null or length(p_recipe_code) not between 1 and 64
    or p_recipe_version is null or p_recipe_version <= 0 then
    raise exception 'invalid recipe reference' using errcode = '22023';
  end if;

  perform public.refresh_bakery_state(p_player_id);

  select p.status into v_player_status
  from public.players p
  where p.id = p_player_id
  for update;

  if not found or v_player_status <> 'active' then
    raise exception 'active player not found' using errcode = 'P0002';
  end if;

  v_now := clock_timestamp();

  select j.* into v_existing
  from public.production_jobs j
  where j.player_id = p_player_id
    and j.idempotency_key = p_idempotency_key
  for update;

  if found then
    if v_existing.recipe_code is distinct from p_recipe_code
      or v_existing.recipe_version is distinct from p_recipe_version then
      raise exception 'idempotency key reused for a different recipe'
        using errcode = '22023';
    end if;

    select w.coins into v_balance
    from public.player_wallets w
    where w.player_id = p_player_id;

    select i.quantity into v_flour_after
    from public.player_inventory i
    where i.player_id = p_player_id
      and i.item_code = 'WHEAT_FLOUR';

    return query select
      v_existing.id, v_existing.status, v_existing.queue_position,
      v_existing.ready_at, v_balance, coalesce(v_flour_after, 0);
    return;
  end if;

  select r.* into v_recipe
  from public.recipe_versions r
  where r.recipe_code = p_recipe_code
    and r.version = p_recipe_version
    and (r.active_from is null or r.active_from <= v_now)
    and (r.active_until is null or r.active_until > v_now);

  if not found then
    raise exception 'active recipe not found' using errcode = 'P0002';
  end if;

  select i.quantity into v_flour
  from public.player_inventory i
  where i.player_id = p_player_id
    and i.item_code = 'WHEAT_FLOUR'
    and i.unit = 'grams'
  for update;

  if not found or v_flour < v_recipe.flour_grams then
    raise exception 'insufficient flour' using errcode = '23514';
  end if;

  select count(*)::integer,
         count(*) filter (where j.status = 'processing')::integer,
         coalesce(max(j.queue_position), 0) + 1
    into v_active_count, v_processing_count, v_position
  from public.production_jobs j
  where j.player_id = p_player_id
    and j.status in ('queued', 'processing');

  if v_active_count >= 6 then
    raise exception 'production queue is full' using errcode = '23514';
  end if;

  if v_processing_count = 0 then
    v_status := 'processing';
    v_started_at := v_now;
    v_ready_at := v_now + make_interval(secs => v_recipe.duration_seconds);
  else
    v_status := 'queued';
    v_started_at := null;
    v_ready_at := null;
  end if;

  insert into public.production_jobs (
    player_id, recipe_code, recipe_version, status, queue_position,
    started_at, ready_at, reserved_flour_grams,
    reserved_operating_cost_coins, idempotency_key
  )
  values (
    p_player_id, p_recipe_code, p_recipe_version, v_status, v_position,
    v_started_at, v_ready_at, v_recipe.flour_grams,
    v_recipe.operating_cost_coins, p_idempotency_key
  )
  returning id into v_job_id;

  update public.player_inventory
  set quantity = quantity - v_recipe.flour_grams,
      updated_at = v_now
  where player_id = p_player_id
    and item_code = 'WHEAT_FLOUR'
    and unit = 'grams'
    and quantity >= v_recipe.flour_grams
  returning quantity into v_flour_after;

  if not found then
    raise exception 'insufficient flour' using errcode = '23514';
  end if;

  insert into public.economy_ledger (
    player_id, operation_type, amount_coins, item_code,
    quantity_delta, reference_id, idempotency_key, reason
  )
  values (
    p_player_id, 'ingredient_reservation', 0, 'WHEAT_FLOUR',
    -v_recipe.flour_grams, v_job_id,
    'production:' || p_idempotency_key || ':flour',
    'Flour reserved for production'
  );

  select x.ledger_id, x.balance_after
    into v_ledger_id, v_balance
  from public.apply_coin_transaction_internal(
    p_player_id,
    'operating_cost',
    -v_recipe.operating_cost_coins,
    'production:' || p_idempotency_key || ':operating',
    v_job_id,
    'Production operating cost'
  ) x;

  return query select
    v_job_id, v_status, v_position, v_ready_at, v_balance, v_flour_after;
end;
$$;

revoke all on function public.refresh_bakery_state(uuid)
  from public, anon, authenticated, service_role;
revoke all on function public.enqueue_production(uuid, text, integer, text)
  from public, anon, authenticated, service_role;

grant execute on function public.refresh_bakery_state(uuid) to service_role;
grant execute on function public.enqueue_production(uuid, text, integer, text) to service_role;

commit;
