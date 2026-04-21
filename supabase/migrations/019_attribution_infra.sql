-- Wave 2B — QR attribution infrastructure
-- Adds the missing tables/columns required by the QR management and
-- public attribution flows on top of the older two-migration baseline.

create extension if not exists pgcrypto;

create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  name text not null,
  address text not null,
  city text,
  state text,
  zip text,
  lat double precision,
  lng double precision,
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_locations_merchant_id on public.locations(merchant_id);
create index if not exists idx_locations_lat_lng on public.locations(lat, lng);

alter table public.locations enable row level security;

drop policy if exists "locations_merchant_read" on public.locations;
create policy "locations_merchant_read"
  on public.locations
  for select
  to authenticated
  using (
    merchant_id in (
      select m.id from public.merchants m where m.user_id = auth.uid()
    )
  );

drop policy if exists "locations_merchant_write" on public.locations;
create policy "locations_merchant_write"
  on public.locations
  for all
  to authenticated
  using (
    merchant_id in (
      select m.id from public.merchants m where m.user_id = auth.uid()
    )
  )
  with check (
    merchant_id in (
      select m.id from public.merchants m where m.user_id = auth.uid()
    )
  );

alter table public.campaigns
  add column if not exists hero_offer_text text,
  add column if not exists applicable_location_ids uuid[] not null default '{}';

create table if not exists public.qr_codes (
  id uuid primary key default gen_random_uuid(),
  short_code text not null unique,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  creator_id uuid references public.creators(id) on delete set null,
  poster_type text not null check (
    poster_type in ('a4', 'table-tent', 'window-sticker', 'cash-register')
  ),
  hero_message text not null,
  sub_message text not null,
  scan_url text not null,
  disabled boolean not null default false,
  scan_count integer not null default 0,
  verified_customers integer not null default 0,
  attributed_revenue bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_active_at timestamptz not null default now()
);

create index if not exists idx_qr_codes_short_code on public.qr_codes(short_code);
create index if not exists idx_qr_codes_campaign_id on public.qr_codes(campaign_id);
create index if not exists idx_qr_codes_creator_id on public.qr_codes(creator_id);
create index if not exists idx_qr_codes_disabled on public.qr_codes(disabled);

alter table public.qr_codes enable row level security;

drop policy if exists "qr_codes_public_read" on public.qr_codes;
create policy "qr_codes_public_read"
  on public.qr_codes
  for select
  using (true);

drop policy if exists "qr_codes_merchant_read" on public.qr_codes;
create policy "qr_codes_merchant_read"
  on public.qr_codes
  for select
  to authenticated
  using (
    campaign_id in (
      select c.id
      from public.campaigns c
      join public.merchants m on m.id = c.merchant_id
      where m.user_id = auth.uid()
    )
  );

drop policy if exists "qr_codes_merchant_write" on public.qr_codes;
create policy "qr_codes_merchant_write"
  on public.qr_codes
  for all
  to authenticated
  using (
    campaign_id in (
      select c.id
      from public.campaigns c
      join public.merchants m on m.id = c.merchant_id
      where m.user_id = auth.uid()
    )
  )
  with check (
    campaign_id in (
      select c.id
      from public.campaigns c
      join public.merchants m on m.id = c.merchant_id
      where m.user_id = auth.uid()
    )
  );

alter table public.qr_scans
  add column if not exists qr_code_id uuid references public.qr_codes(id) on delete set null,
  add column if not exists lat double precision,
  add column if not exists lng double precision,
  add column if not exists scan_accuracy_meters integer,
  add column if not exists user_agent text,
  add column if not exists referrer text,
  add column if not exists session_id text,
  add column if not exists verified boolean not null default false;

create index if not exists idx_qr_scans_qr_code_id on public.qr_scans(qr_code_id);
create index if not exists idx_qr_scans_device_fingerprint on public.qr_scans(device_fingerprint);
create index if not exists idx_qr_scans_session_id on public.qr_scans(session_id);
create index if not exists idx_qr_scans_creator_scanned_at on public.qr_scans(creator_id, scanned_at desc);

create table if not exists public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  input_hash text not null,
  output jsonb not null default '{}'::jsonb,
  model text,
  latency_ms integer,
  cost_usd_cents integer,
  created_at timestamptz not null default now(),
  unique (kind, input_hash)
);

create index if not exists idx_agent_runs_kind_hash on public.agent_runs(kind, input_hash);

alter table public.agent_runs enable row level security;

drop policy if exists "agent_runs_service_select" on public.agent_runs;
create policy "agent_runs_service_select"
  on public.agent_runs
  for select
  to authenticated
  using (false);

create table if not exists public.ai_verifications (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid not null references public.qr_scans(id) on delete cascade,
  qr_code_id uuid not null references public.qr_codes(id) on delete cascade,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  creator_id uuid references public.creators(id) on delete set null,
  matched_location_id uuid references public.locations(id) on delete set null,
  customer_session_id text,
  receipt_storage_path text,
  receipt_sha256 text,
  merchant_name text,
  total_cents bigint not null default 0,
  purchased_at timestamptz,
  items jsonb not null default '[]'::jsonb,
  raw_ocr jsonb not null default '{}'::jsonb,
  match_confidence double precision not null default 0,
  distance_meters integer,
  decision text not null check (
    decision in ('auto_verified', 'manual_review', 'auto_rejected', 'superseded')
  ),
  decision_reason text,
  redemption_code text,
  attributed_creator_id uuid references public.creators(id) on delete set null,
  superseded_by_verification_id uuid references public.ai_verifications(id) on delete set null,
  superseded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_ai_verifications_scan_id on public.ai_verifications(scan_id);
create index if not exists idx_ai_verifications_qr_code_id on public.ai_verifications(qr_code_id);
create index if not exists idx_ai_verifications_campaign_id on public.ai_verifications(campaign_id);
create index if not exists idx_ai_verifications_session_id on public.ai_verifications(customer_session_id);
create index if not exists idx_ai_verifications_created_at on public.ai_verifications(created_at desc);

alter table public.ai_verifications enable row level security;

drop policy if exists "ai_verifications_merchant_read" on public.ai_verifications;
create policy "ai_verifications_merchant_read"
  on public.ai_verifications
  for select
  to authenticated
  using (
    campaign_id in (
      select c.id
      from public.campaigns c
      join public.merchants m on m.id = c.merchant_id
      where m.user_id = auth.uid()
    )
  );

drop policy if exists "qr_scans_merchant_read_extended" on public.qr_scans;
create policy "qr_scans_merchant_read_extended"
  on public.qr_scans
  for select
  to authenticated
  using (
    campaign_id in (
      select c.id
      from public.campaigns c
      join public.merchants m on m.id = c.merchant_id
      where m.user_id = auth.uid()
    )
  );

create or replace function public.trigger_set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_updated_at_locations on public.locations;
create trigger set_updated_at_locations
  before update on public.locations
  for each row execute function public.trigger_set_updated_at();

drop trigger if exists set_updated_at_qr_codes on public.qr_codes;
create trigger set_updated_at_qr_codes
  before update on public.qr_codes
  for each row execute function public.trigger_set_updated_at();

drop trigger if exists set_updated_at_ai_verifications on public.ai_verifications;
create trigger set_updated_at_ai_verifications
  before update on public.ai_verifications
  for each row execute function public.trigger_set_updated_at();
