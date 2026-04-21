create table if not exists public.tenants (
  id text primary key,
  name text not null,
  slug citext not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tenants enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'set_tenants_updated_at'
      and tgrelid = 'public.tenants'::regclass
  ) then
    create trigger set_tenants_updated_at
      before update on public.tenants
      for each row
      execute function public.trigger_set_updated_at();
  end if;
end
$$;
