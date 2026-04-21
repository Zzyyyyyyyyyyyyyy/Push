do $$
begin
  if not exists (select 1 from pg_type where typname = 'poster_type') then
    create type public.poster_type as enum (
      'a4',
      'table-tent',
      'window-sticker',
      'cash-register'
    );
  end if;
end
$$;

create table if not exists public.qr_codes (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.creators(id) on delete cascade,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  short_code citext not null unique,
  poster_type public.poster_type not null,
  hero_message text,
  sub_message text,
  disabled boolean not null default false,
  scan_count integer not null default 0,
  conversion_count integer not null default 0,
  verified_customers integer not null default 0,
  attributed_revenue bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint qr_codes_short_code_length check (char_length(short_code::text) = 8),
  constraint qr_codes_short_code_charset check (short_code::text ~ '^[A-Za-z0-9]{8}$'),
  constraint qr_codes_counts_non_negative
    check (
      scan_count >= 0
      and conversion_count >= 0
      and verified_customers >= 0
      and attributed_revenue >= 0
    ),
  constraint qr_codes_campaign_creator_unique unique (campaign_id, creator_id)
);

create index if not exists idx_qr_codes_campaign_id on public.qr_codes (campaign_id);
create index if not exists idx_qr_codes_creator_id on public.qr_codes (creator_id);
create index if not exists idx_qr_codes_merchant_id on public.qr_codes (merchant_id);

alter table public.qr_codes enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'set_qr_codes_updated_at'
      and tgrelid = 'public.qr_codes'::regclass
  ) then
    create trigger set_qr_codes_updated_at
      before update on public.qr_codes
      for each row
      execute function public.trigger_set_updated_at();
  end if;
end
$$;
