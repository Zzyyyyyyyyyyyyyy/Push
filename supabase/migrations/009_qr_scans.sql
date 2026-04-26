create table if not exists public.qr_scans (
  scan_id uuid primary key default gen_random_uuid(),
  qr_id uuid not null references public.qr_codes(id) on delete cascade,
  creator_id uuid not null references public.creators(id) on delete cascade,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  scan_lat double precision,
  scan_lng double precision,
  scan_accuracy_meters numeric,
  device_fingerprint text,
  ip_hash text,
  user_agent text,
  referrer text,
  session_id text,
  created_at timestamptz not null default now()
);

create index if not exists idx_qr_scans_qr_created_at_desc
  on public.qr_scans (qr_id, created_at desc);
create index if not exists idx_qr_scans_device_created_at_desc
  on public.qr_scans (device_fingerprint, created_at desc);
create index if not exists idx_qr_scans_merchant_id on public.qr_scans (merchant_id);

alter table public.qr_scans enable row level security;
