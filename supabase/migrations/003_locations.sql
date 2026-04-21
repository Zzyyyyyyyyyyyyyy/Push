create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null references public.tenants(id) on delete cascade,
  name text not null,
  business_name text not null,
  address text not null,
  neighborhood text,
  city text not null default 'New York',
  state text not null default 'NY',
  zip text,
  phone text,
  lat double precision not null,
  lng double precision not null,
  hours jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint locations_hours_is_object check (jsonb_typeof(hours) = 'object')
);

create index if not exists idx_locations_tenant_id on public.locations (tenant_id);
create index if not exists idx_locations_business_name on public.locations (business_name);

alter table public.locations enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'set_locations_updated_at'
      and tgrelid = 'public.locations'::regclass
  ) then
    create trigger set_locations_updated_at
      before update on public.locations
      for each row
      execute function public.trigger_set_updated_at();
  end if;
end
$$;
