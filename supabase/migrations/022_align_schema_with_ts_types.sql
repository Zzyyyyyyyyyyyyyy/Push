-- 022 — align schema with what lib/api/*.ts + lib/attribution/queries.ts expect.
-- Wave 1 Agent 0 built campaigns/qr_codes to goal.md §5.1 shape, but code
-- (lib/data/types.ts + lib/attribution/mock-qr-codes-extended.ts) selects
-- extra columns that never got added.

-- campaigns: add TS-type fields
alter table public.campaigns
  add column if not exists merchant_id        uuid references public.merchants(id),
  add column if not exists location           text,
  add column if not exists lat                double precision,
  add column if not exists lng                double precision,
  add column if not exists budget_remaining   bigint,
  add column if not exists reward_per_visit   bigint,
  add column if not exists max_creators       integer,
  add column if not exists accepted_creators  integer not null default 0,
  add column if not exists start_date         timestamptz,
  add column if not exists end_date           timestamptz;

-- Backfill merchant_id for existing rows (demo seed has 1 tenant → 1 merchant)
update public.campaigns c
   set merchant_id = m.id
  from public.merchants m
 where c.merchant_id is null
   and m.tenant_id = c.tenant_id;

create index if not exists idx_campaigns_merchant_id on public.campaigns(merchant_id);

-- qr_codes: add scan_url + last_active_at
alter table public.qr_codes
  add column if not exists scan_url        text,
  add column if not exists last_active_at  timestamptz not null default now();

-- Populate scan_url from short_code for existing rows (none yet but idempotent)
update public.qr_codes
   set scan_url = '/scan/' || short_code
 where scan_url is null;

-- Future inserts get scan_url via trigger
create or replace function public.set_qr_scan_url()
returns trigger language plpgsql as $$
begin
  if new.scan_url is null then
    new.scan_url := '/scan/' || new.short_code;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_qr_codes_set_scan_url on public.qr_codes;
create trigger trg_qr_codes_set_scan_url
  before insert on public.qr_codes
  for each row execute function public.set_qr_scan_url();
