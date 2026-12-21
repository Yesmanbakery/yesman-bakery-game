-- YESMAN BAKERY — reserve production inputs from versioned generic recipe ingredients
-- Existing BREAD_HOUSE behavior and RPC return shape are preserved.
-- No new recipe, prices, rewards, or cookie products are enabled.

begin;

-- Reserve every ingredient declared by the selected recipe version.
create or replace function public.reserve_recipe_inputs_internal(
  p_player_id uuid,
  p_job_id uuid,
  p_recipe_code text,
  p_recipe_version integer,
  p_idempotency_key text
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $reserve$
declare
  v_input record;
  v_available bigint;
  v_flour_after bigint;
  v_count integer := 0;
begin
  for v_input in
    select ri.item_code, ri.quantity, ri.unit
    from public.recipe_ingredients ri
    where ri.recipe_code = p_recipe_code
      and ri.recipe_version = p_recipe_version
    order by ri.item_code
  loop
    v_count := v_count + 1;

    select i.quantity into v_available
    from public.player_inventory i
    where i.player_id = p_player_id
      and i.item_code = v_input.item_code
      and i.unit = v_input.unit
    for update;

    if not found or v_available < v_input.quantity then
      raise exception 'insufficient ingredient: %', v_input.item_code
        using errcode = '23514';
    end if;

    update public.player_inventory i
    set quantity = i.quantity - v_input.quantity,
        updated_at = clock_timestamp()
    where i.player_id = p_player_id
      and i.item_code = v_input.item_code
      and i.unit = v_input.unit
      and i.quantity >= v_input.quantity
    returning i.quantity into v_available;

    if not found then
      raise exception 'insufficient ingredient: %', v_input.item_code
        using errcode = '23514';
    end if;

    insert into public.production_job_inputs (job_id, item_code, quantity, unit)
    values (p_job_id, v_input.item_code, v_input.quantity, v_input.unit)
    on conflict (job_id, item_code) do update
      set quantity = excluded.quantity, unit = excluded.unit;

    insert into public.economy_ledger (
      player_id, operation_type, amount_coins, item_code,
      quantity_delta, reference_id, idempotency_key, reason
    )
    values (
      p_player_id, 'ingredient_reservation', 0, v_input.item_code,
      -v_input.quantity, p_job_id,
      case
        when v_input.item_code = 'WHEAT_FLOUR'
          then 'production:' || p_idempotency_key || ':flour'
        else 'production:' || p_idempotency_key || ':ing:' || md5(v_input.item_code)
      end,
      case
        when v_input.item_code = 'WHEAT_FLOUR'
          then 'Flour reserved for production'
        else 'Recipe ingredient reserved for production'
      end
    );

    if v_input.item_code = 'WHEAT_FLOUR' then
      v_flour_after := v_available;
    end if;
  end loop;

  if v_count = 0 and exists (
    select 1 from public.recipe_versions r
    where r.recipe_code = p_recipe_code
      and r.version = p_recipe_version
      and r.flour_grams > 0
  ) then
    raise exception 'recipe ingredients are not configured'
      using errcode = '23514';
  end if;

  if v_flour_after is null then
    select coalesce(i.quantity, 0) into v_flour_after
    from public.player_inventory i
    where i.player_id = p_player_id and i.item_code = 'WHEAT_FLOUR';
  end if;

  return coalesce(v_flour_after, 0);
end;
$reserve$;

revoke all on function public.reserve_recipe_inputs_internal(uuid, uuid, text, integer, text)
  from public, anon, authenticated, service_role;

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
set search_path = ''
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
  v_flour_after bigint;
  v_active_count integer;
  v_processing_count integer;
  v_balance bigint;
  v_ledger_id uuid;
  v_reserved_flour_after bigint;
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

    select coalesce(i.quantity, 0) into v_flour_after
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

  select public.reserve_recipe_inputs_internal(
    p_player_id, v_job_id, p_recipe_code, p_recipe_version, p_idempotency_key
  ) into v_reserved_flour_after;
  v_flour_after := v_reserved_flour_after;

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


commit;
