create table if not exists public.offer_redemptions (
  redemption_id uuid primary key default gen_random_uuid(),
  verification_id uuid not null unique references public.ai_verifications(verification_id) on delete cascade,
  hero_offer_id uuid not null references public.hero_offers(id) on delete cascade,
  customer_session_id text,
  redeemed_at timestamptz not null default now(),
  redemption_code citext not null unique,
  created_at timestamptz not null default now()
);

create index if not exists idx_offer_redemptions_hero_offer_id on public.offer_redemptions (hero_offer_id);

alter table public.offer_redemptions enable row level security;
