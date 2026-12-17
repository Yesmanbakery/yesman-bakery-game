-- YESMAN BAKERY — generic recipe ingredients and per-job input reservations
-- Additive compatibility layer. Existing production RPCs remain unchanged in this step.
-- No cookie recipe, prices, rewards, or production behavior are enabled here.

begin;

create table if not exists public.recipe_ingredients (
  recipe_code text not null,
  recipe_version integer not null,
  item_code text not null check (length(item_code) between 1 and 64),
  quantity integer not null check (quantity > 0),
  unit text not null check (unit in ('grams', 'units')),
  created_at timestamptz not null default now(),
  primary key (recipe_code, recipe_version, item_code),
  foreign key (recipe_code, recipe_version)
    references public.recipe_versions(recipe_code, version) on delete restrict
);

create table if not exists public.production_job_inputs (
  job_id uuid not null references public.production_jobs(id) on delete restrict,
  item_code text not null check (length(item_code) between 1 and 64),
  quantity integer not null check (quantity > 0),
  unit text not null check (unit in ('grams', 'units')),
  created_at timestamptz not null default now(),
  primary key (job_id, item_code)
);

create index if not exists production_job_inputs_item_code_idx
  on public.production_job_inputs(item_code);

-- Existing enqueue_production writes reserved_flour_grams. Mirror that legacy
-- reservation into the generic table until the RPC is migrated to ingredient rows.
create or replace function public.capture_legacy_flour_reservation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if new.reserved_flour_grams > 0 then
    insert into public.production_job_inputs (job_id, item_code, quantity, unit)
    values (new.id, 'WHEAT_FLOUR', new.reserved_flour_grams, 'grams')
    on conflict (job_id, item_code) do nothing;
  end if;
  return new;
end;
$function$;

drop trigger if exists production_jobs_capture_legacy_flour
  on public.production_jobs;
create trigger production_jobs_capture_legacy_flour
  after insert on public.production_jobs
  for each row execute function public.capture_legacy_flour_reservation();

revoke all on function public.capture_legacy_flour_reservation()
  from public, anon, authenticated, service_role;

-- Backfill the currently supported bread recipe from its legacy flour column.
-- Keep flour_grams in place until the enqueue/refresh RPCs are migrated separately.
insert into public.recipe_ingredients (
  recipe_code, recipe_version, item_code, quantity, unit
)
select r.recipe_code, r.version, 'WHEAT_FLOUR', r.flour_grams, 'grams'
from public.recipe_versions r
where r.flour_grams > 0
on conflict (recipe_code, recipe_version, item_code) do nothing;

-- Preserve the historical reservation details for jobs created before this layer.
insert into public.production_job_inputs (job_id, item_code, quantity, unit)
select j.id, 'WHEAT_FLOUR', j.reserved_flour_grams, 'grams'
from public.production_jobs j
where j.reserved_flour_grams > 0
on conflict (job_id, item_code) do nothing;

alter table public.recipe_ingredients enable row level security;
alter table public.production_job_inputs enable row level security;

revoke all on public.recipe_ingredients, public.production_job_inputs
  from public, anon, authenticated, service_role;
grant select on public.recipe_ingredients, public.production_job_inputs
  to service_role;

commit;
