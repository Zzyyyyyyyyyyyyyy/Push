-- 025 — QR/Attribution/Redeem demo compatibility
--
-- qr_codes has a unique constraint on (campaign_id, creator_id). The merchant
-- QR creation API only collects campaign/poster copy, so demo environments
-- need a small pool of creators to choose from for additional QR generations.

insert into public.creators (
  id,
  user_id,
  handle,
  tier,
  instagram_handle,
  tiktok_handle
)
values
  (
    '22222222-2222-2222-2222-222222222223',
    null,
    'demo-creator-02',
    'seed',
    '@demo.creator.02',
    '@demo.creator.02'
  ),
  (
    '22222222-2222-2222-2222-222222222224',
    null,
    'demo-creator-03',
    'seed',
    '@demo.creator.03',
    '@demo.creator.03'
  ),
  (
    '22222222-2222-2222-2222-222222222225',
    null,
    'demo-creator-04',
    'seed',
    '@demo.creator.04',
    '@demo.creator.04'
  )
on conflict (id) do update
set handle = excluded.handle,
    tier = excluded.tier,
    instagram_handle = excluded.instagram_handle,
    tiktok_handle = excluded.tiktok_handle,
    updated_at = now();
