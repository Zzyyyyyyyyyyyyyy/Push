do $$
begin
  if not exists (select 1 from pg_type where typname = 'hero_offer_type') then
    create type public.hero_offer_type as enum (
      'percent_off',
      'fixed_amount',
      'free_item',
      'bogo'
    );
  end if;
end
$$;

create table if not exists public.hero_offers (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null unique references public.campaigns(id) on delete cascade,
  type public.hero_offer_type not null,
  value_numeric numeric,
  value_text text,
  max_redemptions_per_customer integer not null default 1,
  max_redemptions_total integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint hero_offers_max_redemptions_per_customer_positive
    check (max_redemptions_per_customer > 0),
  constraint hero_offers_max_redemptions_total_positive
    check (max_redemptions_total is null or max_redemptions_total > 0),
  constraint hero_offers_value_shape
    check (
      (
        type in ('percent_off', 'fixed_amount')
        and value_numeric is not null
        and value_text is null
      )
      or (
        type in ('free_item', 'bogo')
        and value_numeric is null
        and value_text is not null
      )
    )
);

alter table public.hero_offers enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'set_hero_offers_updated_at'
      and tgrelid = 'public.hero_offers'::regclass
  ) then
    create trigger set_hero_offers_updated_at
      before update on public.hero_offers
      for each row
      execute function public.trigger_set_updated_at();
  end if;
end
$$;
