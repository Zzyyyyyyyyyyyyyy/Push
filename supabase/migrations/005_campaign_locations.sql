create table if not exists public.campaign_locations (
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  location_id uuid not null references public.locations(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (campaign_id, location_id)
);

create index if not exists idx_campaign_locations_location_id on public.campaign_locations (location_id);

alter table public.campaign_locations enable row level security;
