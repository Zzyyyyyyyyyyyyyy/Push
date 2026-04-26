-- 023 — merchants table was shipped with only 5 cols (id/tenant_id/
-- owner_user_id/created_at/updated_at). Code expects the full TS Merchant
-- shape (business_name, category, location, lat/lng, logo_url, website,
-- total_spent, active_campaigns).

alter table public.merchants
  add column if not exists business_name    text,
  add column if not exists category         text,
  add column if not exists location         text,
  add column if not exists lat              double precision,
  add column if not exists lng              double precision,
  add column if not exists logo_url         text,
  add column if not exists website          text,
  add column if not exists total_spent      bigint not null default 0,
  add column if not exists active_campaigns integer not null default 0;

-- Backfill demo merchant
update public.merchants
   set business_name = coalesce(business_name, 'Push Demo Merchant'),
       category      = coalesce(category, 'coffee'),
       location      = coalesce(location, 'Brooklyn, NY'),
       lat           = coalesce(lat, 40.6892),
       lng           = coalesce(lng, -73.9442)
 where id = '11111111-1111-1111-1111-111111111111';
