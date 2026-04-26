do $$
begin
  if not exists (select 1 from pg_type where typname = 'creator_tier') then
    create type public.creator_tier as enum (
      'seed',
      'explorer',
      'operator',
      'proven',
      'closer',
      'partner'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'campaign_status') then
    create type public.campaign_status as enum (
      'draft',
      'active',
      'paused',
      'completed',
      'cancelled'
    );
  end if;
end
$$;

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null references public.tenants(id) on delete cascade,
  title text not null,
  description text,
  category text not null,
  budget_total bigint not null,
  commission_split smallint not null,
  tier_target public.creator_tier not null,
  content_type text not null,
  platform text not null,
  due_date date,
  status public.campaign_status not null default 'draft',
  image_url text,
  tags text[] not null default '{}'::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint campaigns_budget_total_non_negative check (budget_total >= 0),
  constraint campaigns_commission_split_range check (commission_split between 0 and 100)
);

create index if not exists idx_campaigns_tenant_id on public.campaigns (tenant_id);
create index if not exists idx_campaigns_status on public.campaigns (status);
create index if not exists idx_campaigns_due_date on public.campaigns (due_date);

alter table public.campaigns enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'set_campaigns_updated_at'
      and tgrelid = 'public.campaigns'::regclass
  ) then
    create trigger set_campaigns_updated_at
      before update on public.campaigns
      for each row
      execute function public.trigger_set_updated_at();
  end if;
end
$$;
