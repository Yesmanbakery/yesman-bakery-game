-- YESMAN BAKERY — initial economy schema
-- Version: 0.1
-- Scope: database structure only. No game operations or Telegram authentication are deployed here.
-- Apply only to a dedicated Supabase development project after review.

begin;

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  telegram_user_id text not null unique
    check (telegram_user_id ~ '^[1-9][0-9]{0,19}$'),
  telegram_username text
    check (
      telegram_username is null
      or (
        char_length(telegram_username) between 5 and 32
        and telegram_username ~ '^[A-Za-z0-9_]+$'
      )
    ),
  display_name text
    check (
      display_name is null
      or char_length(btrim(display_name)) between 2 and 32
    ),
  status text not null default 'active'
    check (status in ('active', 'blocked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.player_wallets (
  player_id uuid primary key references public.players(id) on delete restrict,
  coins bigint not null default 120 check (coins >= 0),
  version bigint not null default 0 check (version >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.player_inventory (
  player_id uuid not null references public.players(id) on delete restrict,
  item_code text not null check (length(item_code) between 1 and 64),
  quantity bigint not null default 0 check (quantity >= 0),
  unit text not null check (unit in ('grams', 'units')),
  updated_at timestamptz not null default now(),
  primary key (player_id, item_code)
);

create table if not exists public.recipe_versions (
  recipe_code text not null check (length(recipe_code) between 1 and 64),
  version integer not null check (version > 0),
  output_item_code text not null,
  output_quantity integer not null default 1 check (output_quantity > 0),
  flour_grams integer not null default 2000 check (flour_grams >= 0),
  operating_cost_coins integer not null default 8 check (operating_cost_coins >= 0),
  duration_seconds integer not null default 300 check (duration_seconds > 0),
  active_from timestamptz,
  active_until timestamptz,
  created_at timestamptz not null default now(),
  primary key (recipe_code, version),
  check (active_until is null or active_from is null or active_until > active_from)
);

create table if not exists public.production_jobs (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete restrict,
  recipe_code text not null,
  recipe_version integer not null,
  status text not null default 'queued'
    check (status in ('queued', 'processing', 'completed', 'cancelled')),
  queue_position integer check (queue_position is null or queue_position > 0),
  started_at timestamptz,
  ready_at timestamptz,
  completed_at timestamptz,
  reserved_flour_grams integer not null check (reserved_flour_grams >= 0),
  reserved_operating_cost_coins integer not null check (reserved_operating_cost_coins >= 0),
  idempotency_key text not null check (length(idempotency_key) between 1 and 128),
  created_at timestamptz not null default now(),
  foreign key (recipe_code, recipe_version)
    references public.recipe_versions(recipe_code, version) on delete restrict,
  unique (player_id, idempotency_key),
  constraint production_jobs_state_timestamps_check check (
    (status = 'queued' and started_at is null and ready_at is null and completed_at is null)
    or (
      status = 'processing'
      and started_at is not null
      and ready_at is not null
      and completed_at is null
      and ready_at >= started_at
    )
    or (
      status = 'completed'
      and started_at is not null
      and ready_at is not null
      and completed_at is not null
      and ready_at >= started_at
      and completed_at >= ready_at
    )
    or (
      status = 'cancelled'
      and completed_at is null
      and (
        (started_at is null and ready_at is null)
        or (
          started_at is not null
          and ready_at is not null
          and ready_at >= started_at
        )
      )
    )
  )
);

create unique index if not exists production_jobs_active_queue_position_idx
  on public.production_jobs(player_id, queue_position)
  where status in ('queued', 'processing') and queue_position is not null;

create unique index if not exists production_jobs_one_processing_per_player_idx
  on public.production_jobs(player_id)
  where status = 'processing';

create index if not exists production_jobs_player_status_idx
  on public.production_jobs(player_id, status, created_at);

create table if not exists public.bakery_order_state (
  player_id uuid primary key references public.players(id) on delete restrict,
  next_order_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.customer_orders (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete restrict,
  product_code text not null,
  quantity integer not null default 1 check (quantity > 0),
  reward_coins integer not null default 25 check (reward_coins >= 0),
  status text not null default 'open' check (status in ('open', 'fulfilled')),
  created_at timestamptz not null default now(),
  fulfilled_at timestamptz,
  check (
    (status = 'open' and fulfilled_at is null)
    or (status = 'fulfilled' and fulfilled_at is not null)
  )
);

create index if not exists customer_orders_player_status_idx
  on public.customer_orders(player_id, status, created_at);

create table if not exists public.economy_ledger (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete restrict,
  operation_type text not null
    check (operation_type in (
      'starter_grant',
      'ingredient_reservation',
      'operating_cost',
      'sale_revenue',
      'purchase',
      'reward',
      'adjustment'
    )),
  amount_coins bigint not null,
  item_code text,
  quantity_delta bigint,
  reference_id uuid,
  idempotency_key text not null check (length(idempotency_key) between 1 and 128),
  reason text,
  created_at timestamptz not null default now(),
  unique (player_id, idempotency_key)
);

create index if not exists economy_ledger_player_created_idx
  on public.economy_ledger(player_id, created_at desc);

-- No client role can read or mutate economic tables until Telegram identity,
-- ownership policies, and trusted server operations have been implemented.
alter table public.players enable row level security;
alter table public.player_wallets enable row level security;
alter table public.player_inventory enable row level security;
alter table public.recipe_versions enable row level security;
alter table public.production_jobs enable row level security;
alter table public.bakery_order_state enable row level security;
alter table public.customer_orders enable row level security;
alter table public.economy_ledger enable row level security;

revoke all on public.players, public.player_wallets, public.player_inventory,
  public.recipe_versions, public.production_jobs, public.bakery_order_state,
  public.customer_orders, public.economy_ledger
from public, anon, authenticated;

grant all on public.players, public.player_wallets, public.player_inventory,
  public.recipe_versions, public.production_jobs, public.bakery_order_state,
  public.customer_orders, public.economy_ledger
to service_role;

commit;

-- Important implementation notes:
-- * Seed data and starter balances must be created by a trusted, idempotent server operation.
-- * The six-open-order limit and four-hour global replenishment rule require transactional
--   server logic; this schema alone does not enforce them.
-- * Do not expose service_role credentials to the browser or commit secrets to Git.
-- * Telegram initData verification and player ownership mapping are not implemented here.
),
  telegram_username text
    check (
      telegram_username is null
      or (
        char_length(telegram_username) between 5 and 32
        and telegram_username ~ '^[A-Za-z0-9_]+
    check (status in ('active', 'blocked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.player_wallets (
  player_id uuid primary key references public.players(id) on delete restrict,
  coins bigint not null default 120 check (coins >= 0),
  version bigint not null default 0 check (version >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.player_inventory (
  player_id uuid not null references public.players(id) on delete restrict,
  item_code text not null check (length(item_code) between 1 and 64),
  quantity bigint not null default 0 check (quantity >= 0),
  unit text not null check (unit in ('grams', 'units')),
  updated_at timestamptz not null default now(),
  primary key (player_id, item_code)
);

create table if not exists public.recipe_versions (
  recipe_code text not null check (length(recipe_code) between 1 and 64),
  version integer not null check (version > 0),
  output_item_code text not null,
  output_quantity integer not null default 1 check (output_quantity > 0),
  flour_grams integer not null default 2000 check (flour_grams >= 0),
  operating_cost_coins integer not null default 8 check (operating_cost_coins >= 0),
  duration_seconds integer not null default 300 check (duration_seconds > 0),
  active_from timestamptz,
  active_until timestamptz,
  created_at timestamptz not null default now(),
  primary key (recipe_code, version),
  check (active_until is null or active_from is null or active_until > active_from)
);

create table if not exists public.production_jobs (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete restrict,
  recipe_code text not null,
  recipe_version integer not null,
  status text not null default 'queued'
    check (status in ('queued', 'processing', 'completed', 'cancelled')),
  queue_position integer check (queue_position is null or queue_position > 0),
  started_at timestamptz,
  ready_at timestamptz,
  completed_at timestamptz,
  reserved_flour_grams integer not null check (reserved_flour_grams >= 0),
  reserved_operating_cost_coins integer not null check (reserved_operating_cost_coins >= 0),
  idempotency_key text not null check (length(idempotency_key) between 1 and 128),
  created_at timestamptz not null default now(),
  foreign key (recipe_code, recipe_version)
    references public.recipe_versions(recipe_code, version) on delete restrict,
  unique (player_id, idempotency_key),
  constraint production_jobs_state_timestamps_check check (
    (status = 'queued' and started_at is null and ready_at is null and completed_at is null)
    or (
      status = 'processing'
      and started_at is not null
      and ready_at is not null
      and completed_at is null
      and ready_at >= started_at
    )
    or (
      status = 'completed'
      and started_at is not null
      and ready_at is not null
      and completed_at is not null
      and ready_at >= started_at
      and completed_at >= ready_at
    )
    or (
      status = 'cancelled'
      and completed_at is null
      and (
        (started_at is null and ready_at is null)
        or (
          started_at is not null
          and ready_at is not null
          and ready_at >= started_at
        )
      )
    )
  )
);

create unique index if not exists production_jobs_active_queue_position_idx
  on public.production_jobs(player_id, queue_position)
  where status in ('queued', 'processing') and queue_position is not null;

create unique index if not exists production_jobs_one_processing_per_player_idx
  on public.production_jobs(player_id)
  where status = 'processing';

create index if not exists production_jobs_player_status_idx
  on public.production_jobs(player_id, status, created_at);

create table if not exists public.bakery_order_state (
  player_id uuid primary key references public.players(id) on delete restrict,
  next_order_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.customer_orders (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete restrict,
  product_code text not null,
  quantity integer not null default 1 check (quantity > 0),
  reward_coins integer not null default 25 check (reward_coins >= 0),
  status text not null default 'open' check (status in ('open', 'fulfilled')),
  created_at timestamptz not null default now(),
  fulfilled_at timestamptz,
  check (
    (status = 'open' and fulfilled_at is null)
    or (status = 'fulfilled' and fulfilled_at is not null)
  )
);

create index if not exists customer_orders_player_status_idx
  on public.customer_orders(player_id, status, created_at);

create table if not exists public.economy_ledger (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete restrict,
  operation_type text not null
    check (operation_type in (
      'starter_grant',
      'ingredient_reservation',
      'operating_cost',
      'sale_revenue',
      'purchase',
      'reward',
      'adjustment'
    )),
  amount_coins bigint not null,
  item_code text,
  quantity_delta bigint,
  reference_id uuid,
  idempotency_key text not null check (length(idempotency_key) between 1 and 128),
  reason text,
  created_at timestamptz not null default now(),
  unique (player_id, idempotency_key)
);

create index if not exists economy_ledger_player_created_idx
  on public.economy_ledger(player_id, created_at desc);

-- No client role can read or mutate economic tables until Telegram identity,
-- ownership policies, and trusted server operations have been implemented.
alter table public.players enable row level security;
alter table public.player_wallets enable row level security;
alter table public.player_inventory enable row level security;
alter table public.recipe_versions enable row level security;
alter table public.production_jobs enable row level security;
alter table public.bakery_order_state enable row level security;
alter table public.customer_orders enable row level security;
alter table public.economy_ledger enable row level security;

revoke all on public.players, public.player_wallets, public.player_inventory,
  public.recipe_versions, public.production_jobs, public.bakery_order_state,
  public.customer_orders, public.economy_ledger
from public, anon, authenticated;

grant all on public.players, public.player_wallets, public.player_inventory,
  public.recipe_versions, public.production_jobs, public.bakery_order_state,
  public.customer_orders, public.economy_ledger
to service_role;

commit;

-- Important implementation notes:
-- * Seed data and starter balances must be created by a trusted, idempotent server operation.
-- * The six-open-order limit and four-hour global replenishment rule require transactional
--   server logic; this schema alone does not enforce them.
-- * Do not expose service_role credentials to the browser or commit secrets to Git.
-- * Telegram initData verification and player ownership mapping are not implemented here.

      )
    ),
  display_name text
    check (
      display_name is null
      or char_length(btrim(display_name)) between 2 and 32
    ),
  status text not null default 'active'
    check (status in ('active', 'blocked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.player_wallets (
  player_id uuid primary key references public.players(id) on delete restrict,
  coins bigint not null default 120 check (coins >= 0),
  version bigint not null default 0 check (version >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.player_inventory (
  player_id uuid not null references public.players(id) on delete restrict,
  item_code text not null check (length(item_code) between 1 and 64),
  quantity bigint not null default 0 check (quantity >= 0),
  unit text not null check (unit in ('grams', 'units')),
  updated_at timestamptz not null default now(),
  primary key (player_id, item_code)
);

create table if not exists public.recipe_versions (
  recipe_code text not null check (length(recipe_code) between 1 and 64),
  version integer not null check (version > 0),
  output_item_code text not null,
  output_quantity integer not null default 1 check (output_quantity > 0),
  flour_grams integer not null default 2000 check (flour_grams >= 0),
  operating_cost_coins integer not null default 8 check (operating_cost_coins >= 0),
  duration_seconds integer not null default 300 check (duration_seconds > 0),
  active_from timestamptz,
  active_until timestamptz,
  created_at timestamptz not null default now(),
  primary key (recipe_code, version),
  check (active_until is null or active_from is null or active_until > active_from)
);

create table if not exists public.production_jobs (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete restrict,
  recipe_code text not null,
  recipe_version integer not null,
  status text not null default 'queued'
    check (status in ('queued', 'processing', 'completed', 'cancelled')),
  queue_position integer check (queue_position is null or queue_position > 0),
  started_at timestamptz,
  ready_at timestamptz,
  completed_at timestamptz,
  reserved_flour_grams integer not null check (reserved_flour_grams >= 0),
  reserved_operating_cost_coins integer not null check (reserved_operating_cost_coins >= 0),
  idempotency_key text not null check (length(idempotency_key) between 1 and 128),
  created_at timestamptz not null default now(),
  foreign key (recipe_code, recipe_version)
    references public.recipe_versions(recipe_code, version) on delete restrict,
  unique (player_id, idempotency_key),
  constraint production_jobs_state_timestamps_check check (
    (status = 'queued' and started_at is null and ready_at is null and completed_at is null)
    or (
      status = 'processing'
      and started_at is not null
      and ready_at is not null
      and completed_at is null
      and ready_at >= started_at
    )
    or (
      status = 'completed'
      and started_at is not null
      and ready_at is not null
      and completed_at is not null
      and ready_at >= started_at
      and completed_at >= ready_at
    )
    or (
      status = 'cancelled'
      and completed_at is null
      and (
        (started_at is null and ready_at is null)
        or (
          started_at is not null
          and ready_at is not null
          and ready_at >= started_at
        )
      )
    )
  )
);

create unique index if not exists production_jobs_active_queue_position_idx
  on public.production_jobs(player_id, queue_position)
  where status in ('queued', 'processing') and queue_position is not null;

create unique index if not exists production_jobs_one_processing_per_player_idx
  on public.production_jobs(player_id)
  where status = 'processing';

create index if not exists production_jobs_player_status_idx
  on public.production_jobs(player_id, status, created_at);

create table if not exists public.bakery_order_state (
  player_id uuid primary key references public.players(id) on delete restrict,
  next_order_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.customer_orders (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete restrict,
  product_code text not null,
  quantity integer not null default 1 check (quantity > 0),
  reward_coins integer not null default 25 check (reward_coins >= 0),
  status text not null default 'open' check (status in ('open', 'fulfilled')),
  created_at timestamptz not null default now(),
  fulfilled_at timestamptz,
  check (
    (status = 'open' and fulfilled_at is null)
    or (status = 'fulfilled' and fulfilled_at is not null)
  )
);

create index if not exists customer_orders_player_status_idx
  on public.customer_orders(player_id, status, created_at);

create table if not exists public.economy_ledger (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete restrict,
  operation_type text not null
    check (operation_type in (
      'starter_grant',
      'ingredient_reservation',
      'operating_cost',
      'sale_revenue',
      'purchase',
      'reward',
      'adjustment'
    )),
  amount_coins bigint not null,
  item_code text,
  quantity_delta bigint,
  reference_id uuid,
  idempotency_key text not null check (length(idempotency_key) between 1 and 128),
  reason text,
  created_at timestamptz not null default now(),
  unique (player_id, idempotency_key)
);

create index if not exists economy_ledger_player_created_idx
  on public.economy_ledger(player_id, created_at desc);

-- No client role can read or mutate economic tables until Telegram identity,
-- ownership policies, and trusted server operations have been implemented.
alter table public.players enable row level security;
alter table public.player_wallets enable row level security;
alter table public.player_inventory enable row level security;
alter table public.recipe_versions enable row level security;
alter table public.production_jobs enable row level security;
alter table public.bakery_order_state enable row level security;
alter table public.customer_orders enable row level security;
alter table public.economy_ledger enable row level security;

revoke all on public.players, public.player_wallets, public.player_inventory,
  public.recipe_versions, public.production_jobs, public.bakery_order_state,
  public.customer_orders, public.economy_ledger
from public, anon, authenticated;

grant all on public.players, public.player_wallets, public.player_inventory,
  public.recipe_versions, public.production_jobs, public.bakery_order_state,
  public.customer_orders, public.economy_ledger
to service_role;

commit;

-- Important implementation notes:
-- * Seed data and starter balances must be created by a trusted, idempotent server operation.
-- * The six-open-order limit and four-hour global replenishment rule require transactional
--   server logic; this schema alone does not enforce them.
-- * Do not expose service_role credentials to the browser or commit secrets to Git.
-- * Telegram initData verification and player ownership mapping are not implemented here.
