do $$
begin
  if not exists (select 1 from pg_type where typname = 'verification_decision') then
    create type public.verification_decision as enum (
      'auto_verified',
      'manual_review',
      'auto_rejected'
    );
  end if;
end
$$;

create table if not exists public.ai_verifications (
  verification_id uuid primary key default gen_random_uuid(),
  scan_id uuid not null references public.qr_scans(scan_id) on delete cascade,
  qr_id uuid not null references public.qr_codes(id) on delete cascade,
  receipt_url text,
  ocr_raw jsonb not null default '{}'::jsonb,
  ocr_merchant_name text,
  ocr_total_cents bigint,
  ocr_datetime timestamptz,
  matched_location_id uuid references public.locations(id) on delete set null,
  merchant_match_confidence numeric,
  geo_distance_meters numeric,
  decision public.verification_decision not null,
  decision_reason text,
  manual_reviewer uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ai_verifications_ocr_raw_object check (jsonb_typeof(ocr_raw) = 'object'),
  constraint ai_verifications_match_confidence_range
    check (
      merchant_match_confidence is null
      or merchant_match_confidence between 0 and 1
    )
);

create index if not exists idx_ai_verifications_scan_id on public.ai_verifications (scan_id);
create index if not exists idx_ai_verifications_qr_id on public.ai_verifications (qr_id);
create index if not exists idx_ai_verifications_matched_location_id
  on public.ai_verifications (matched_location_id);
create index if not exists idx_ai_verifications_decision on public.ai_verifications (decision);

alter table public.ai_verifications enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'set_ai_verifications_updated_at'
      and tgrelid = 'public.ai_verifications'::regclass
  ) then
    create trigger set_ai_verifications_updated_at
      before update on public.ai_verifications
      for each row
      execute function public.trigger_set_updated_at();
  end if;
end
$$;
