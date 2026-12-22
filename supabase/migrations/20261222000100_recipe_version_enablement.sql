-- YESMAN BAKERY — explicit recipe enablement guard
-- New recipe versions are drafts unless explicitly enabled.
-- Preserve the existing BREAD_HOUSE production flow.

begin;

alter table public.recipe_versions
  add column if not exists enabled boolean not null default false;

update public.recipe_versions
set enabled = true
where recipe_code = 'BREAD_HOUSE'
  and version = 1;

do $migration$
begin
  if not exists (
    select 1
    from public.recipe_versions
    where recipe_code = 'BREAD_HOUSE'
      and version = 1
      and enabled = true
  ) then
    raise exception 'expected active BREAD_HOUSE recipe version is missing';
  end if;
end
$migration$;

comment on column public.recipe_versions.enabled is
  'Explicit opt-in for new production jobs and customer orders; new recipe versions default to disabled.';

create or replace function public.enforce_enabled_recipe_before_production()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if not exists (
    select 1
    from public.recipe_versions r
    where r.recipe_code = new.recipe_code
      and r.version = new.recipe_version
      and r.enabled = true
  ) then
    raise exception 'recipe version is disabled'
      using errcode = '23514';
  end if;

  return new;
end;
$function$;

drop trigger if exists production_jobs_require_enabled_recipe
  on public.production_jobs;

create trigger production_jobs_require_enabled_recipe
before insert on public.production_jobs
for each row
execute function public.enforce_enabled_recipe_before_production();

revoke all on function public.enforce_enabled_recipe_before_production()
  from public, anon, authenticated, service_role;

commit;
