insert into public.tenants (id, name, slug)
values ('demo-tenant-001', 'Push Demo Tenant', 'push-demo-tenant')
on conflict (id) do update
set name = excluded.name,
    slug = excluded.slug,
    updated_at = now();

insert into public.merchants (id, tenant_id, owner_user_id)
values (
  '11111111-1111-1111-1111-111111111111',
  'demo-tenant-001',
  null
)
on conflict (id) do update
set tenant_id = excluded.tenant_id,
    updated_at = now();

insert into public.creators (
  id,
  user_id,
  handle,
  tier,
  instagram_handle,
  tiktok_handle
)
values (
  '22222222-2222-2222-2222-222222222222',
  null,
  'maya-johnson',
  'explorer',
  '@mayajohnson.nyc',
  '@mayajohnson.nyc'
)
on conflict (id) do update
set handle = excluded.handle,
    tier = excluded.tier,
    instagram_handle = excluded.instagram_handle,
    tiktok_handle = excluded.tiktok_handle,
    updated_at = now();

insert into public.locations (
  id,
  tenant_id,
  name,
  business_name,
  address,
  neighborhood,
  city,
  state,
  zip,
  phone,
  lat,
  lng,
  hours
)
values
  (
    '30000000-0000-0000-0000-000000000001',
    'demo-tenant-001',
    'Blank Street SoHo',
    'Blank Street Coffee SoHo',
    '161 Lafayette St',
    'SoHo',
    'New York',
    'NY',
    '10013',
    '(212) 555-0101',
    40.720618,
    -73.998451,
    '{"mon":"07:00-18:00","tue":"07:00-18:00","wed":"07:00-18:00","thu":"07:00-18:00","fri":"07:00-18:00","sat":"08:00-18:00","sun":"08:00-17:00"}'::jsonb
  ),
  (
    '30000000-0000-0000-0000-000000000002',
    'demo-tenant-001',
    'Blank Street Williamsburg',
    'Blank Street Coffee Williamsburg',
    '145 Bedford Ave',
    'Williamsburg',
    'Brooklyn',
    'NY',
    '11211',
    '(212) 555-0102',
    40.718915,
    -73.957047,
    '{"mon":"07:00-18:00","tue":"07:00-18:00","wed":"07:00-18:00","thu":"07:00-18:00","fri":"07:00-18:00","sat":"08:00-19:00","sun":"08:00-18:00"}'::jsonb
  ),
  (
    '30000000-0000-0000-0000-000000000003',
    'demo-tenant-001',
    'Blank Street Flatiron',
    'Blank Street Coffee Flatiron',
    '18 W 23rd St',
    'Flatiron',
    'New York',
    'NY',
    '10010',
    '(212) 555-0103',
    40.741976,
    -73.990318,
    '{"mon":"06:30-18:30","tue":"06:30-18:30","wed":"06:30-18:30","thu":"06:30-18:30","fri":"06:30-18:30","sat":"08:00-18:00","sun":"08:00-17:00"}'::jsonb
  ),
  (
    '30000000-0000-0000-0000-000000000004',
    'demo-tenant-001',
    'Blank Street West Village',
    'Blank Street Coffee West Village',
    '603 Hudson St',
    'West Village',
    'New York',
    'NY',
    '10014',
    '(212) 555-0104',
    40.73601,
    -74.006424,
    '{"mon":"07:00-19:00","tue":"07:00-19:00","wed":"07:00-19:00","thu":"07:00-19:00","fri":"07:00-19:00","sat":"08:00-19:00","sun":"08:00-18:00"}'::jsonb
  ),
  (
    '30000000-0000-0000-0000-000000000005',
    'demo-tenant-001',
    'Blank Street Nolita',
    'Blank Street Coffee Nolita',
    '260 Mulberry St',
    'Nolita',
    'New York',
    'NY',
    '10012',
    '(212) 555-0105',
    40.723637,
    -73.99545,
    '{"mon":"07:00-18:00","tue":"07:00-18:00","wed":"07:00-18:00","thu":"07:00-18:00","fri":"07:00-18:00","sat":"08:00-19:00","sun":"08:00-18:00"}'::jsonb
  ),
  (
    '30000000-0000-0000-0000-000000000006',
    'demo-tenant-001',
    'Blank Street Upper East Side',
    'Blank Street Coffee Upper East Side',
    '1325 2nd Ave',
    'Upper East Side',
    'New York',
    'NY',
    '10021',
    '(212) 555-0106',
    40.771858,
    -73.959092,
    '{"mon":"06:30-18:30","tue":"06:30-18:30","wed":"06:30-18:30","thu":"06:30-18:30","fri":"06:30-18:30","sat":"08:00-18:00","sun":"08:00-17:00"}'::jsonb
  )
on conflict (id) do update
set tenant_id = excluded.tenant_id,
    name = excluded.name,
    business_name = excluded.business_name,
    address = excluded.address,
    neighborhood = excluded.neighborhood,
    city = excluded.city,
    state = excluded.state,
    zip = excluded.zip,
    phone = excluded.phone,
    lat = excluded.lat,
    lng = excluded.lng,
    hours = excluded.hours,
    updated_at = now();

insert into public.campaigns (
  id,
  tenant_id,
  title,
  description,
  category,
  budget_total,
  commission_split,
  tier_target,
  content_type,
  platform,
  due_date,
  status,
  image_url,
  tags
)
values
  (
    '40000000-0000-0000-0000-000000000001',
    'demo-tenant-001',
    'Free Latte for a 30-Second Reel',
    'Invite NYC coffee creators to film a short reel and drive verified in-store visits.',
    'coffee',
    250000,
    20,
    'explorer',
    'video',
    'instagram',
    date '2026-05-31',
    'draft',
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085',
    array['coffee', 'ugc', 'nyc']
  ),
  (
    '40000000-0000-0000-0000-000000000002',
    'demo-tenant-001',
    'Morning Rush Special Reel',
    'Capture commuter energy and promote the morning menu across participating stores.',
    'coffee',
    180000,
    18,
    'seed',
    'story',
    'tiktok',
    date '2026-06-15',
    'draft',
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93',
    array['morning', 'commuter', 'reels']
  )
on conflict (id) do update
set tenant_id = excluded.tenant_id,
    title = excluded.title,
    description = excluded.description,
    category = excluded.category,
    budget_total = excluded.budget_total,
    commission_split = excluded.commission_split,
    tier_target = excluded.tier_target,
    content_type = excluded.content_type,
    platform = excluded.platform,
    due_date = excluded.due_date,
    status = excluded.status,
    image_url = excluded.image_url,
    tags = excluded.tags,
    updated_at = now();

insert into public.campaign_locations (campaign_id, location_id)
values
  ('40000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001'),
  ('40000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000002'),
  ('40000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000005'),
  ('40000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000003'),
  ('40000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000004'),
  ('40000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000006')
on conflict do nothing;

insert into public.hero_offers (
  id,
  campaign_id,
  type,
  value_numeric,
  value_text,
  max_redemptions_per_customer,
  max_redemptions_total
)
values
  (
    '50000000-0000-0000-0000-000000000001',
    '40000000-0000-0000-0000-000000000001',
    'free_item',
    null,
    'Free latte',
    1,
    500
  ),
  (
    '50000000-0000-0000-0000-000000000002',
    '40000000-0000-0000-0000-000000000002',
    'percent_off',
    20,
    null,
    1,
    750
  )
on conflict (id) do update
set campaign_id = excluded.campaign_id,
    type = excluded.type,
    value_numeric = excluded.value_numeric,
    value_text = excluded.value_text,
    max_redemptions_per_customer = excluded.max_redemptions_per_customer,
    max_redemptions_total = excluded.max_redemptions_total,
    updated_at = now();
