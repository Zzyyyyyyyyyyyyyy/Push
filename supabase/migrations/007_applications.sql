do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum (
      'creator',
      'merchant',
      'admin'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'application_status') then
    create type public.application_status as enum (
      'pending',
      'accepted',
      'rejected',
      'shortlisted',
      'withdrawn',
      'completed'
    );
  end if;
end
$$;

create table if not exists public.creators (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  handle citext not null unique,
  tier public.creator_tier not null default 'seed',
  instagram_handle citext,
  tiktok_handle citext,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.merchants (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null unique references public.tenants(id) on delete cascade,
  owner_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  creator_id uuid not null references public.creators(id) on delete cascade,
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  status public.application_status not null default 'pending',
  cover_letter text,
  note text,
  applied_at timestamptz not null default now(),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint applications_campaign_creator_unique unique (campaign_id, creator_id)
);

create index if not exists idx_applications_campaign_id on public.applications (campaign_id);
create index if not exists idx_applications_creator_id on public.applications (creator_id);
create index if not exists idx_applications_merchant_id on public.applications (merchant_id);
create index if not exists idx_applications_status on public.applications (status);

alter table public.creators enable row level security;
alter table public.merchants enable row level security;
alter table public.applications enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'set_creators_updated_at'
      and tgrelid = 'public.creators'::regclass
  ) then
    create trigger set_creators_updated_at
      before update on public.creators
      for each row
      execute function public.trigger_set_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgname = 'set_merchants_updated_at'
      and tgrelid = 'public.merchants'::regclass
  ) then
    create trigger set_merchants_updated_at
      before update on public.merchants
      for each row
      execute function public.trigger_set_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgname = 'set_applications_updated_at'
      and tgrelid = 'public.applications'::regclass
  ) then
    create trigger set_applications_updated_at
      before update on public.applications
      for each row
      execute function public.trigger_set_updated_at();
  end if;
end
$$;
