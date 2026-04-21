-- v2 归因模型：click → claim → visit → redemption + credit ledger
-- 替代 v1 的 QR scan + OCR 流程（ai_verifications 保留但不再写入）

-- ═══════════════════════════════════════════════════════════
-- customer_users — 统一客人身份（cookie 升级版）
-- ═══════════════════════════════════════════════════════════

create table if not exists public.customer_users (
  push_user_id  uuid primary key default gen_random_uuid(),
  phone_hash    text unique,      -- sha256(normalized phone); nullable until opt-in
  email         citext unique,    -- optional later
  total_credit  bigint not null default 0,
  first_seen_at timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists idx_customer_users_phone_hash
  on public.customer_users (phone_hash)
  where phone_hash is not null;

drop trigger if exists set_customer_users_updated_at on public.customer_users;
create trigger set_customer_users_updated_at
  before update on public.customer_users
  for each row execute function public.trigger_set_updated_at();

-- customer_session_ids (cookie) linked to push_user_id — one-to-many
create table if not exists public.customer_cookies (
  cookie_id     uuid primary key default gen_random_uuid(),
  push_user_id  uuid references public.customer_users(push_user_id) on delete cascade,
  first_seen_at timestamptz not null default now(),
  last_seen_at  timestamptz not null default now()
);

create index if not exists idx_customer_cookies_push_user_id
  on public.customer_cookies (push_user_id);

-- ═══════════════════════════════════════════════════════════
-- click_events — 点链接归因（v2 一级数据源）
-- ═══════════════════════════════════════════════════════════

create table if not exists public.click_events (
  click_id            uuid primary key default gen_random_uuid(),
  short_code          citext not null references public.qr_codes(short_code),
  creator_id          uuid not null references public.creators(id),
  campaign_id         uuid not null references public.campaigns(id),
  merchant_id         uuid not null references public.merchants(id),
  customer_cookie_id  uuid references public.customer_cookies(cookie_id),
  push_user_id        uuid references public.customer_users(push_user_id),
  ip_hash             text,
  user_agent          text,
  referrer            text,
  clicked_at          timestamptz not null default now()
);

create index if not exists idx_click_events_creator_time
  on public.click_events (creator_id, clicked_at desc);
create index if not exists idx_click_events_campaign_time
  on public.click_events (campaign_id, clicked_at desc);
create index if not exists idx_click_events_merchant_time
  on public.click_events (merchant_id, clicked_at desc);
create index if not exists idx_click_events_short_code_time
  on public.click_events (short_code, clicked_at desc);

-- ═══════════════════════════════════════════════════════════
-- hero_offers 加 offer 级时限
-- ═══════════════════════════════════════════════════════════

alter table public.hero_offers
  add column if not exists valid_from  timestamptz,
  add column if not exists valid_until timestamptz,
  add column if not exists redeemed_count int not null default 0;

create index if not exists idx_hero_offers_valid_until
  on public.hero_offers (valid_until)
  where valid_until is not null;

-- ═══════════════════════════════════════════════════════════
-- offer_claims — 客人在 landing 领取（可选留手机号）
-- ═══════════════════════════════════════════════════════════

do $$
begin
  if not exists (select 1 from pg_type where typname = 'claim_status') then
    create type public.claim_status as enum (
      'claimed',
      'redeemed',
      'expired',
      'void'
    );
  end if;
end
$$;

create table if not exists public.offer_claims (
  claim_id            uuid primary key default gen_random_uuid(),
  click_id            uuid references public.click_events(click_id) on delete set null,
  hero_offer_id       uuid not null references public.hero_offers(id) on delete cascade,
  campaign_id         uuid not null references public.campaigns(id),
  creator_id          uuid not null references public.creators(id),
  merchant_id         uuid not null references public.merchants(id),
  customer_cookie_id  uuid references public.customer_cookies(cookie_id),
  push_user_id        uuid references public.customer_users(push_user_id),
  phone_hash          text,    -- 留了手机号的客人会填
  claim_code          citext not null,   -- 6-char human-readable 兜底
  claimed_at          timestamptz not null default now(),
  status              public.claim_status not null default 'claimed',
  updated_at          timestamptz not null default now()
);

-- 防止同一个客人对同一 offer 重复 claim（按 cookie）
create unique index if not exists uq_offer_claims_cookie_offer
  on public.offer_claims (customer_cookie_id, hero_offer_id)
  where customer_cookie_id is not null and status != 'void';

-- 店员在 merchant/redeem 搜手机后 4 位用的索引
create index if not exists idx_offer_claims_phone_hash
  on public.offer_claims (phone_hash, merchant_id, status)
  where phone_hash is not null;

-- claim_code 用于客人忘了手机号时报 6 位码兜底
create unique index if not exists uq_offer_claims_claim_code
  on public.offer_claims (claim_code);

drop trigger if exists set_offer_claims_updated_at on public.offer_claims;
create trigger set_offer_claims_updated_at
  before update on public.offer_claims
  for each row execute function public.trigger_set_updated_at();

-- ═══════════════════════════════════════════════════════════
-- visit_events — 到店记录
-- ═══════════════════════════════════════════════════════════

do $$
begin
  if not exists (select 1 from pg_type where typname = 'visit_source') then
    create type public.visit_source as enum (
      'staff',     -- 店员主动 mark
      'gps',       -- 未来：客人端 GPS check-in
      'manual'     -- landing 上的"我已到店"按钮
    );
  end if;
end
$$;

create table if not exists public.visit_events (
  visit_id             uuid primary key default gen_random_uuid(),
  customer_cookie_id   uuid references public.customer_cookies(cookie_id),
  push_user_id         uuid references public.customer_users(push_user_id),
  merchant_id          uuid not null references public.merchants(id),
  location_id          uuid references public.locations(id),
  source               public.visit_source not null,
  confirmed_at         timestamptz not null default now(),
  confirmed_by_user_id uuid references auth.users(id),
  linked_claim_id      uuid references public.offer_claims(claim_id),
  created_at           timestamptz not null default now()
);

create index if not exists idx_visit_events_merchant_time
  on public.visit_events (merchant_id, confirmed_at desc);
create index if not exists idx_visit_events_push_user
  on public.visit_events (push_user_id, confirmed_at desc);

-- ═══════════════════════════════════════════════════════════
-- offer_redemptions — 兑换（改绑 claim 而不是 ai_verification）
-- 原 011_offer_redemptions 表扩列
-- ═══════════════════════════════════════════════════════════

alter table public.offer_redemptions
  add column if not exists claim_id               uuid references public.offer_claims(claim_id),
  add column if not exists visit_id               uuid references public.visit_events(visit_id),
  add column if not exists redeemed_by_user_id    uuid references auth.users(id),
  add column if not exists merchant_id            uuid references public.merchants(id);

create index if not exists idx_offer_redemptions_claim
  on public.offer_redemptions (claim_id);
create index if not exists idx_offer_redemptions_merchant_time
  on public.offer_redemptions (merchant_id, created_at desc);

-- ═══════════════════════════════════════════════════════════
-- credit_ledger — Credit 账本（兑换 reward 系统占位）
-- ═══════════════════════════════════════════════════════════

do $$
begin
  if not exists (select 1 from pg_type where typname = 'credit_reason') then
    create type public.credit_reason as enum (
      'click',
      'visit',
      'redemption',
      'manual_adjust',
      'reward_exchange'
    );
  end if;
end
$$;

create table if not exists public.credit_ledger (
  id                  uuid primary key default gen_random_uuid(),
  push_user_id        uuid not null references public.customer_users(push_user_id) on delete cascade,
  merchant_id         uuid references public.merchants(id),  -- null = platform-wide
  amount              bigint not null,                        -- signed; +1 click / +5 visit / +10 redeem / -N exchange
  reason              public.credit_reason not null,
  linked_click_id     uuid references public.click_events(click_id),
  linked_visit_id     uuid references public.visit_events(visit_id),
  linked_redemption_id uuid references public.offer_redemptions(redemption_id),
  memo                text,
  created_at          timestamptz not null default now()
);

create index if not exists idx_credit_ledger_push_user_time
  on public.credit_ledger (push_user_id, created_at desc);
create index if not exists idx_credit_ledger_merchant_time
  on public.credit_ledger (merchant_id, created_at desc);

-- ═══════════════════════════════════════════════════════════
-- 原子核销 RPC — 店员在 /merchant/redeem 调这个
-- ═══════════════════════════════════════════════════════════

create or replace function public.merchant_redeem_claim(
  p_claim_id        uuid,
  p_merchant_id     uuid,
  p_location_id     uuid,
  p_staff_user_id   uuid
) returns jsonb
language plpgsql
as $$
declare
  v_claim   public.offer_claims%rowtype;
  v_offer   public.hero_offers%rowtype;
  v_visit_id uuid;
  v_redemption_id uuid;
begin
  -- Lock claim row
  select * into v_claim from public.offer_claims
    where claim_id = p_claim_id
    for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'claim_not_found');
  end if;

  if v_claim.status != 'claimed' then
    return jsonb_build_object('ok', false, 'error', 'claim_already_' || v_claim.status);
  end if;

  if v_claim.merchant_id != p_merchant_id then
    return jsonb_build_object('ok', false, 'error', 'wrong_merchant');
  end if;

  -- Lock offer row and check limits
  select * into v_offer from public.hero_offers
    where id = v_claim.hero_offer_id
    for update;

  if v_offer.valid_until is not null and now() > v_offer.valid_until then
    update public.offer_claims set status = 'expired', updated_at = now()
      where claim_id = p_claim_id;
    return jsonb_build_object('ok', false, 'error', 'offer_expired');
  end if;

  if v_offer.max_redemptions_total is not null
     and v_offer.redeemed_count >= v_offer.max_redemptions_total then
    return jsonb_build_object('ok', false, 'error', 'offer_sold_out');
  end if;

  -- Write visit
  insert into public.visit_events (
    customer_cookie_id, push_user_id, merchant_id, location_id,
    source, confirmed_by_user_id, linked_claim_id
  ) values (
    v_claim.customer_cookie_id, v_claim.push_user_id, p_merchant_id, p_location_id,
    'staff', p_staff_user_id, p_claim_id
  ) returning visit_id into v_visit_id;

  -- Write redemption
  insert into public.offer_redemptions (
    claim_id, visit_id, hero_offer_id, merchant_id, redeemed_by_user_id,
    customer_session_id, redemption_code
  ) values (
    p_claim_id, v_visit_id, v_claim.hero_offer_id, p_merchant_id, p_staff_user_id,
    coalesce(v_claim.customer_cookie_id::text, v_claim.claim_code),
    v_claim.claim_code
  ) returning redemption_id into v_redemption_id;

  -- Bump offer counter
  update public.hero_offers
    set redeemed_count = redeemed_count + 1, updated_at = now()
    where id = v_claim.hero_offer_id;

  -- Update claim
  update public.offer_claims set status = 'redeemed', updated_at = now()
    where claim_id = p_claim_id;

  -- Credit ledger: +5 visit, +10 redemption (only if push_user_id exists)
  if v_claim.push_user_id is not null then
    insert into public.credit_ledger (push_user_id, merchant_id, amount, reason, linked_visit_id)
      values (v_claim.push_user_id, p_merchant_id, 5, 'visit', v_visit_id);
    insert into public.credit_ledger (push_user_id, merchant_id, amount, reason, linked_redemption_id)
      values (v_claim.push_user_id, p_merchant_id, 10, 'redemption', v_redemption_id);
    update public.customer_users
      set total_credit = total_credit + 15, updated_at = now()
      where push_user_id = v_claim.push_user_id;
  end if;

  return jsonb_build_object(
    'ok', true,
    'visit_id', v_visit_id,
    'redemption_id', v_redemption_id,
    'offer_remaining', coalesce(v_offer.max_redemptions_total, 0) - (v_offer.redeemed_count + 1)
  );
end;
$$;

-- ═══════════════════════════════════════════════════════════
-- RLS
-- ═══════════════════════════════════════════════════════════

alter table public.customer_users    enable row level security;
alter table public.customer_cookies  enable row level security;
alter table public.click_events      enable row level security;
alter table public.offer_claims      enable row level security;
alter table public.visit_events      enable row level security;
alter table public.credit_ledger     enable row level security;

-- Public read: none (all writes via service-role; reads via merchant-scoped queries)
-- Merchant read policies: scoped by merchant_id they own

drop policy if exists merchant_read_clicks on public.click_events;
create policy merchant_read_clicks on public.click_events
  for select using (
    merchant_id in (
      select m.id from public.merchants m
        join public.tenants t on t.id = m.tenant_id
        join public.merchant_members mm on mm.tenant_id = t.id
       where mm.user_id = auth.uid()
    )
  );

drop policy if exists merchant_read_claims on public.offer_claims;
create policy merchant_read_claims on public.offer_claims
  for select using (
    merchant_id in (
      select m.id from public.merchants m
        join public.tenants t on t.id = m.tenant_id
        join public.merchant_members mm on mm.tenant_id = t.id
       where mm.user_id = auth.uid()
    )
  );

drop policy if exists merchant_read_visits on public.visit_events;
create policy merchant_read_visits on public.visit_events
  for select using (
    merchant_id in (
      select m.id from public.merchants m
        join public.tenants t on t.id = m.tenant_id
        join public.merchant_members mm on mm.tenant_id = t.id
       where mm.user_id = auth.uid()
    )
  );

-- credit_ledger: customers read own (via push_user_id in JWT claim, future); merchants read own-merchant
drop policy if exists merchant_read_credit on public.credit_ledger;
create policy merchant_read_credit on public.credit_ledger
  for select using (
    merchant_id in (
      select m.id from public.merchants m
        join public.tenants t on t.id = m.tenant_id
        join public.merchant_members mm on mm.tenant_id = t.id
       where mm.user_id = auth.uid()
    )
  );

-- customer_users / customer_cookies: no direct client read (service-role only)
