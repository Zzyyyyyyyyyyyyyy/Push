do $$
declare
  v_demo_user_id uuid;
  v_demo_merchant_id uuid;
  v_demo_tenant_id text := 'demo-tenant-001';
  v_campaign_1 uuid;
  v_campaign_2 uuid;
  v_creator_1 uuid;
  v_creator_2 uuid;
  v_creator_3 uuid;
  v_creator_1_user_id uuid;
  v_creator_2_user_id uuid;
  v_offer_1 uuid;
  v_offer_2 uuid;
  v_location_1 uuid;
begin
  select id
    into v_demo_user_id
  from auth.users
  where email = 'demo@push.to'
  limit 1;

  if v_demo_user_id is null then
    raise exception 'demo user not found for demo@push.to';
  end if;

  select id
    into v_demo_merchant_id
  from public.merchants
  where tenant_id = v_demo_tenant_id
  limit 1;

  if v_demo_merchant_id is null then
    raise exception 'demo merchant not found for tenant %', v_demo_tenant_id;
  end if;

  with campaigns_ordered as (
    select id, row_number() over (order by created_at, id) as rn
    from public.campaigns
    where merchant_id = v_demo_merchant_id
       or tenant_id = v_demo_tenant_id
  ),
  campaign_1 as (
    select id from campaigns_ordered where rn = 1
  ),
  campaign_2 as (
    select id from campaigns_ordered where rn = 2
  )
  select campaign_1.id, campaign_2.id
  into v_campaign_1, v_campaign_2
  from campaign_1
  full join campaign_2 on true;

  with creators_ordered as (
    select id, user_id, row_number() over (order by created_at, id) as rn
    from public.creators
  ),
  creator_1 as (
    select id, user_id from creators_ordered where rn = 1
  ),
  creator_2 as (
    select id, user_id from creators_ordered where rn = 2
  ),
  creator_3 as (
    select id from creators_ordered where rn = 3
  )
  select
    creator_1.id,
    creator_2.id,
    creator_3.id,
    creator_1.user_id,
    creator_2.user_id
  into v_creator_1, v_creator_2, v_creator_3, v_creator_1_user_id, v_creator_2_user_id
  from creator_1
  full join creator_2 on true
  full join creator_3 on true;

  with offers_ordered as (
    select
      id,
      campaign_id,
      row_number() over (
        partition by campaign_id
        order by created_at, id
      ) as rn
    from public.hero_offers
    where campaign_id in (v_campaign_1, v_campaign_2)
  ),
  offer_1 as (
    select id from offers_ordered where campaign_id = v_campaign_1 and rn = 1
  ),
  offer_2 as (
    select id from offers_ordered where campaign_id = v_campaign_2 and rn = 1
  )
  select offer_1.id, offer_2.id
  into v_offer_1, v_offer_2
  from offer_1
  full join offer_2 on true;

  with locations_ordered as (
    select id, row_number() over (order by created_at, id) as rn
    from public.locations
    where tenant_id = v_demo_tenant_id
  )
  select id
    into v_location_1
  from locations_ordered
  where rn = 1;

  if v_campaign_1 is null or v_campaign_2 is null then
    raise exception 'expected at least 2 demo campaigns';
  end if;

  if v_creator_1 is null or v_creator_2 is null or v_creator_3 is null then
    raise exception 'expected at least 3 creators';
  end if;

  if v_offer_1 is null or v_offer_2 is null then
    raise exception 'expected hero offers for the first 2 campaigns';
  end if;

  if v_location_1 is null then
    raise exception 'expected at least 1 demo location';
  end if;

  insert into public.applications (
    id,
    campaign_id,
    creator_id,
    merchant_id,
    status,
    cover_letter,
    note,
    applied_at,
    decided_at,
    decided_by,
    reviewed_at,
    match_score,
    sample_urls,
    created_at,
    updated_at
  )
  values
    (
      '28000000-0000-0000-0000-000000000001',
      v_campaign_1,
      v_creator_1,
      v_demo_merchant_id,
      'pending',
      'I can create a high-energy morning reel with strong neighborhood context.',
      'Prefers Flatiron and SoHo locations.',
      now() - interval '7 days',
      null,
      null,
      null,
      91,
      array['https://demo.push.to/samples/maya-latte-reel'],
      now() - interval '7 days',
      now() - interval '7 days'
    ),
    (
      '28000000-0000-0000-0000-000000000002',
      v_campaign_2,
      v_creator_1,
      v_demo_merchant_id,
      'pending',
      'I can deliver a commuter-focused TikTok that lands before the morning rush.',
      'Open to a two-store shoot plan.',
      now() - interval '6 days',
      null,
      null,
      null,
      88,
      array['https://demo.push.to/samples/maya-commuter-cut'],
      now() - interval '6 days',
      now() - interval '6 days'
    ),
    (
      '28000000-0000-0000-0000-000000000003',
      v_campaign_1,
      v_creator_2,
      v_demo_merchant_id,
      'accepted',
      'I have repeat coffee content that converts well with city audiences.',
      'Ready to film this week.',
      now() - interval '5 days',
      now() - interval '3 days',
      v_demo_user_id,
      now() - interval '3 days',
      95,
      array['https://demo.push.to/samples/noah-latte-story'],
      now() - interval '5 days',
      now() - interval '3 days'
    ),
    (
      '28000000-0000-0000-0000-000000000004',
      v_campaign_2,
      v_creator_2,
      v_demo_merchant_id,
      'accepted',
      'I can package this as a short rush-hour sequence with offer callouts.',
      'Best fit for TikTok-native edit.',
      now() - interval '4 days',
      now() - interval '2 days',
      v_demo_user_id,
      now() - interval '2 days',
      93,
      array['https://demo.push.to/samples/noah-rush-spot'],
      now() - interval '4 days',
      now() - interval '2 days'
    ),
    (
      '28000000-0000-0000-0000-000000000005',
      v_campaign_1,
      v_creator_3,
      v_demo_merchant_id,
      'rejected',
      'I would produce a casual walkthrough and drink review.',
      'Rejected because the audience fit was too broad.',
      now() - interval '3 days',
      now() - interval '1 day',
      v_demo_user_id,
      now() - interval '1 day',
      54,
      array['https://demo.push.to/samples/creator-3-review'],
      now() - interval '3 days',
      now() - interval '1 day'
    ),
    (
      '28000000-0000-0000-0000-000000000006',
      v_campaign_2,
      v_creator_3,
      v_demo_merchant_id,
      'shortlisted',
      'I can test a lighter lifestyle angle if you want reach over offer detail.',
      'Shortlisted for follow-up next week.',
      now() - interval '2 days',
      now() - interval '12 hours',
      v_demo_user_id,
      now() - interval '12 hours',
      79,
      array['https://demo.push.to/samples/creator-3-lifestyle'],
      now() - interval '2 days',
      now() - interval '12 hours'
    )
  on conflict (campaign_id, creator_id) do nothing;

  insert into public.qr_codes (
    id,
    creator_id,
    campaign_id,
    merchant_id,
    short_code,
    poster_type,
    hero_message,
    sub_message,
    disabled,
    scan_count,
    conversion_count,
    verified_customers,
    attributed_revenue,
    last_active_at,
    created_at,
    updated_at
  )
  select *
  from (
    values
      (
        '28100000-0000-0000-0000-000000000001'::uuid,
        v_creator_2,
        v_campaign_1,
        v_demo_merchant_id,
        'MAYAJ007'::citext,
        'table-tent'::public.poster_type,
        'Free latte with Maya''s code',
        'Claim in seconds and redeem in store',
        false,
        0,
        0,
        0,
        0,
        now() - interval '2 days',
        now() - interval '2 days',
        now() - interval '2 days'
      ),
      (
        '28100000-0000-0000-0000-000000000002'::uuid,
        v_creator_2,
        v_campaign_2,
        v_demo_merchant_id,
        'NOAH0007'::citext,
        'window-sticker'::public.poster_type,
        'Morning rush offer with Noah',
        'Show this code in store for the offer',
        false,
        0,
        0,
        0,
        0,
        now() - interval '1 day',
        now() - interval '1 day',
        now() - interval '1 day'
      )
  ) as seed_rows (
    id,
    creator_id,
    campaign_id,
    merchant_id,
    short_code,
    poster_type,
    hero_message,
    sub_message,
    disabled,
    scan_count,
    conversion_count,
    verified_customers,
    attributed_revenue,
    last_active_at,
    created_at,
    updated_at
  )
  where not exists (
    select 1
    from public.qr_codes existing
    where existing.short_code = seed_rows.short_code
       or (
         existing.campaign_id = seed_rows.campaign_id
         and existing.creator_id = seed_rows.creator_id
       )
  );

  insert into public.click_events (
    click_id,
    short_code,
    creator_id,
    campaign_id,
    merchant_id,
    customer_cookie_id,
    push_user_id,
    ip_hash,
    user_agent,
    referrer,
    clicked_at
  )
  values
    ('28200000-0000-0000-0000-000000000001', 'MAYAJ007', v_creator_2, v_campaign_1, v_demo_merchant_id, null, null, 'ip-demo-001', 'Mozilla/5.0 Demo iPhone', 'https://instagram.com', now() - interval '14 days'),
    ('28200000-0000-0000-0000-000000000002', 'MAYAJ007', v_creator_2, v_campaign_1, v_demo_merchant_id, null, null, 'ip-demo-002', 'Mozilla/5.0 Demo iPhone', 'https://instagram.com', now() - interval '13 days'),
    ('28200000-0000-0000-0000-000000000003', 'MAYAJ007', v_creator_2, v_campaign_1, v_demo_merchant_id, null, null, 'ip-demo-003', 'Mozilla/5.0 Demo Android', 'https://tiktok.com', now() - interval '12 days'),
    ('28200000-0000-0000-0000-000000000004', 'MAYAJ007', v_creator_2, v_campaign_1, v_demo_merchant_id, null, null, 'ip-demo-004', 'Mozilla/5.0 Demo Android', 'https://tiktok.com', now() - interval '10 days'),
    ('28200000-0000-0000-0000-000000000005', 'MAYAJ007', v_creator_2, v_campaign_1, v_demo_merchant_id, null, null, 'ip-demo-005', 'Mozilla/5.0 Demo Mac', 'https://google.com', now() - interval '8 days'),
    ('28200000-0000-0000-0000-000000000006', 'MAYAJ007', v_creator_2, v_campaign_1, v_demo_merchant_id, null, null, 'ip-demo-006', 'Mozilla/5.0 Demo Mac', 'https://google.com', now() - interval '6 days'),
    ('28200000-0000-0000-0000-000000000007', 'NOAH0007', v_creator_2, v_campaign_2, v_demo_merchant_id, null, null, 'ip-demo-007', 'Mozilla/5.0 Demo iPhone', 'https://instagram.com', now() - interval '11 days'),
    ('28200000-0000-0000-0000-000000000008', 'NOAH0007', v_creator_2, v_campaign_2, v_demo_merchant_id, null, null, 'ip-demo-008', 'Mozilla/5.0 Demo Android', 'https://tiktok.com', now() - interval '9 days'),
    ('28200000-0000-0000-0000-000000000009', 'NOAH0007', v_creator_2, v_campaign_2, v_demo_merchant_id, null, null, 'ip-demo-009', 'Mozilla/5.0 Demo Android', 'https://tiktok.com', now() - interval '7 days'),
    ('28200000-0000-0000-0000-000000000010', 'NOAH0007', v_creator_2, v_campaign_2, v_demo_merchant_id, null, null, 'ip-demo-010', 'Mozilla/5.0 Demo Windows', 'https://newsletter.push.to', now() - interval '5 days'),
    ('28200000-0000-0000-0000-000000000011', 'NOAH0007', v_creator_2, v_campaign_2, v_demo_merchant_id, null, null, 'ip-demo-011', 'Mozilla/5.0 Demo Windows', 'https://newsletter.push.to', now() - interval '3 days'),
    ('28200000-0000-0000-0000-000000000012', 'NOAH0007', v_creator_2, v_campaign_2, v_demo_merchant_id, null, null, 'ip-demo-012', 'Mozilla/5.0 Demo iPhone', 'https://instagram.com', now() - interval '1 day')
  on conflict (click_id) do nothing;

  insert into public.offer_claims (
    claim_id,
    click_id,
    hero_offer_id,
    campaign_id,
    creator_id,
    merchant_id,
    customer_cookie_id,
    push_user_id,
    phone_hash,
    phone_last_four,
    claim_code,
    claimed_at,
    status,
    updated_at
  )
  values
    (
      '28300000-0000-0000-0000-000000000001',
      '28200000-0000-0000-0000-000000000005',
      v_offer_1,
      v_campaign_1,
      v_creator_2,
      v_demo_merchant_id,
      null,
      null,
      'demo-phone-hash-7891',
      '7891',
      'CLM789',
      now() - interval '4 days',
      'claimed',
      now() - interval '4 days'
    ),
    (
      '28300000-0000-0000-0000-000000000002',
      '28200000-0000-0000-0000-000000000010',
      v_offer_2,
      v_campaign_2,
      v_creator_2,
      v_demo_merchant_id,
      null,
      null,
      'demo-phone-hash-2345',
      '2345',
      'CLM234',
      now() - interval '2 days',
      'claimed',
      now() - interval '2 days'
    ),
    (
      '28300000-0000-0000-0000-000000000003',
      '28200000-0000-0000-0000-000000000012',
      v_offer_1,
      v_campaign_1,
      v_creator_2,
      v_demo_merchant_id,
      null,
      null,
      'demo-phone-hash-1111',
      '1111',
      'CLM111',
      now() - interval '18 hours',
      'redeemed',
      now() - interval '2 hours'
    )
  on conflict (claim_code) do nothing;

  insert into public.qr_scans (
    scan_id,
    qr_id,
    creator_id,
    campaign_id,
    merchant_id,
    scan_lat,
    scan_lng,
    scan_accuracy_meters,
    device_fingerprint,
    ip_hash,
    user_agent,
    referrer,
    session_id,
    created_at
  )
  values (
    '28400000-0000-0000-0000-000000000001',
    '28100000-0000-0000-0000-000000000001',
    v_creator_2,
    v_campaign_1,
    v_demo_merchant_id,
    40.720618,
    -73.998451,
    8,
    'demo-device-redeem-001',
    'ip-demo-redeem-001',
    'Mozilla/5.0 Demo iPhone',
    'https://instagram.com',
    'demo-session-redeem-001',
    now() - interval '6 hours'
  )
  on conflict (scan_id) do nothing;

  insert into public.ai_verifications (
    verification_id,
    scan_id,
    qr_id,
    receipt_url,
    ocr_raw,
    ocr_merchant_name,
    ocr_total_cents,
    ocr_datetime,
    matched_location_id,
    merchant_match_confidence,
    geo_distance_meters,
    decision,
    decision_reason,
    manual_reviewer,
    reviewed_at,
    created_at,
    updated_at
  )
  values (
    '28500000-0000-0000-0000-000000000001',
    '28400000-0000-0000-0000-000000000001',
    '28100000-0000-0000-0000-000000000001',
    'https://demo.push.to/receipts/receipt-001.jpg',
    '{"merchant":"Blank Street Coffee","total_cents":0}'::jsonb,
    'Blank Street Coffee',
    0,
    now() - interval '6 hours',
    v_location_1,
    0.99,
    12,
    'auto_verified',
    'Demo receipt auto-verified for seeded redemption.',
    v_demo_user_id,
    now() - interval '5 hours',
    now() - interval '6 hours',
    now() - interval '5 hours'
  )
  on conflict (verification_id) do nothing;

  insert into public.visit_events (
    visit_id,
    customer_cookie_id,
    push_user_id,
    merchant_id,
    location_id,
    source,
    confirmed_at,
    confirmed_by_user_id,
    linked_claim_id,
    created_at
  )
  values (
    '28600000-0000-0000-0000-000000000001',
    null,
    null,
    v_demo_merchant_id,
    v_location_1,
    'staff',
    now() - interval '3 hours',
    v_demo_user_id,
    '28300000-0000-0000-0000-000000000003',
    now() - interval '3 hours'
  )
  on conflict (visit_id) do nothing;

  insert into public.offer_redemptions (
    redemption_id,
    verification_id,
    hero_offer_id,
    customer_session_id,
    redeemed_at,
    redemption_code,
    created_at,
    claim_id,
    visit_id,
    redeemed_by_user_id,
    merchant_id
  )
  values (
    '28700000-0000-0000-0000-000000000001',
    '28500000-0000-0000-0000-000000000001',
    v_offer_1,
    'demo-session-redeem-001',
    now() - interval '2 hours',
    'RDM111',
    now() - interval '2 hours',
    '28300000-0000-0000-0000-000000000003',
    '28600000-0000-0000-0000-000000000001',
    v_demo_user_id,
    v_demo_merchant_id
  )
  on conflict (redemption_id) do nothing;

  insert into public.threads (
    id,
    merchant_user_id,
    creator_user_id,
    merchant_id,
    creator_id,
    campaign_id,
    created_at,
    updated_at
  )
  values
    (
      '33330000-0000-0000-0000-000000000001',
      v_demo_user_id,
      coalesce(v_creator_1_user_id, v_demo_user_id),
      v_demo_merchant_id,
      v_creator_1,
      v_campaign_1,
      now() - interval '5 days',
      now() - interval '5 days'
    ),
    (
      '33330000-0000-0000-0000-000000000002',
      v_demo_user_id,
      coalesce(v_creator_2_user_id, v_demo_user_id),
      v_demo_merchant_id,
      v_creator_2,
      v_campaign_2,
      now() - interval '3 days',
      now() - interval '3 days'
    )
  on conflict (id) do nothing;

  insert into public.messages (
    id,
    thread_id,
    sender_id,
    sender_role,
    content,
    content_type,
    attachments,
    campaign_ref,
    read_at,
    created_at,
    updated_at
  )
  values
    (
      '44440000-0000-0000-0000-000000000001',
      '33330000-0000-0000-0000-000000000001',
      v_demo_user_id,
      'merchant',
      'We liked your last cafe reel. Are you available for a quick campaign this week?',
      'text',
      '[]'::jsonb,
      null,
      now() - interval '5 days',
      now() - interval '5 days',
      now() - interval '5 days'
    ),
    (
      '44440000-0000-0000-0000-000000000002',
      '33330000-0000-0000-0000-000000000001',
      coalesce(v_creator_1_user_id, v_demo_user_id),
      'creator',
      'Yes, I can shoot a reel and stills if you need both formats.',
      'text',
      '[]'::jsonb,
      null,
      now() - interval '4 days 20 hours',
      now() - interval '4 days 20 hours',
      now() - interval '4 days 20 hours'
    ),
    (
      '44440000-0000-0000-0000-000000000003',
      '33330000-0000-0000-0000-000000000001',
      v_demo_user_id,
      'merchant',
      'Reel is enough. Focus on the free latte hook and store energy.',
      'text',
      '[]'::jsonb,
      null,
      now() - interval '4 days 12 hours',
      now() - interval '4 days 12 hours',
      now() - interval '4 days 12 hours'
    ),
    (
      '44440000-0000-0000-0000-000000000004',
      '33330000-0000-0000-0000-000000000001',
      coalesce(v_creator_1_user_id, v_demo_user_id),
      'creator',
      'Perfect. I will send the first cut tomorrow morning.',
      'text',
      '[]'::jsonb,
      null,
      now() - interval '4 days',
      now() - interval '4 days',
      now() - interval '4 days'
    ),
    (
      '44440000-0000-0000-0000-000000000005',
      '33330000-0000-0000-0000-000000000002',
      v_demo_user_id,
      'merchant',
      'Can you frame the morning rush campaign around the commute moment?',
      'text',
      '[]'::jsonb,
      null,
      now() - interval '3 days',
      now() - interval '3 days',
      now() - interval '3 days'
    ),
    (
      '44440000-0000-0000-0000-000000000006',
      '33330000-0000-0000-0000-000000000002',
      coalesce(v_creator_2_user_id, v_demo_user_id),
      'creator',
      'Yes, I can deliver that with a faster TikTok-first cut.',
      'text',
      '[]'::jsonb,
      null,
      now() - interval '2 days 20 hours',
      now() - interval '2 days 20 hours',
      now() - interval '2 days 20 hours'
    )
  on conflict (id) do nothing;

  insert into public.notifications (
    id,
    recipient_user_id,
    kind,
    title,
    body,
    link,
    read_at,
    created_at,
    updated_at
  )
  values
    (
      '28800000-0000-0000-0000-000000000001',
      v_demo_user_id,
      'application',
      'New application',
      'A new creator application is ready for review.',
      '/merchant/applications',
      null,
      now() - interval '2 days',
      now() - interval '2 days'
    ),
    (
      '28800000-0000-0000-0000-000000000002',
      v_demo_user_id,
      'receipt',
      'Receipt verified',
      'A receipt was verified and redemption has been recorded.',
      '/merchant/redeem',
      null,
      now() - interval '6 hours',
      now() - interval '6 hours'
    ),
    (
      '28800000-0000-0000-0000-000000000003',
      v_demo_user_id,
      'report',
      'Weekly report',
      'Your weekly demo performance report is ready.',
      '/merchant/dashboard',
      now() - interval '1 hour',
      now() - interval '1 day',
      now() - interval '1 hour'
    )
  on conflict (id) do nothing;

  insert into public.billing_invoices (
    id,
    tenant_id,
    merchant_id,
    status,
    subtotal_cents,
    fees_cents,
    total_cents,
    issued_at,
    due_at,
    paid_at,
    metadata,
    created_at,
    updated_at
  )
  values
    (
      '28900000-0000-0000-0000-000000000001',
      v_demo_tenant_id,
      v_demo_merchant_id,
      'paid',
      45000,
      2500,
      47500,
      date_trunc('month', now()) - interval '1 month' + interval '2 days',
      date_trunc('month', now()) - interval '1 month' + interval '12 days',
      date_trunc('month', now()) - interval '1 month' + interval '10 days',
      '{"period":"last_month","source":"demo-seed"}'::jsonb,
      date_trunc('month', now()) - interval '1 month' + interval '2 days',
      date_trunc('month', now()) - interval '1 month' + interval '10 days'
    ),
    (
      '28900000-0000-0000-0000-000000000002',
      v_demo_tenant_id,
      v_demo_merchant_id,
      'pending',
      38000,
      2000,
      40000,
      date_trunc('month', now()) + interval '1 day',
      date_trunc('month', now()) + interval '12 days',
      null,
      '{"period":"current_month","source":"demo-seed"}'::jsonb,
      date_trunc('month', now()) + interval '1 day',
      date_trunc('month', now()) + interval '1 day'
    )
  on conflict (id) do nothing;

  insert into public.billing_invoice_line_items (
    id,
    invoice_id,
    description,
    quantity,
    unit_amount_cents,
    total_amount_cents,
    metadata,
    created_at
  )
  values
    (
      '28910000-0000-0000-0000-000000000001',
      '28900000-0000-0000-0000-000000000001',
      'Platform usage fee',
      1,
      45000,
      45000,
      '{"category":"platform"}'::jsonb,
      date_trunc('month', now()) - interval '1 month' + interval '2 days'
    ),
    (
      '28910000-0000-0000-0000-000000000002',
      '28900000-0000-0000-0000-000000000002',
      'Creator campaign management',
      1,
      38000,
      38000,
      '{"category":"service"}'::jsonb,
      date_trunc('month', now()) + interval '1 day'
    )
  on conflict (id) do nothing;

  insert into public.wallet_balances (
    tenant_id,
    balance_cents,
    available_cents,
    pending_cents,
    created_at,
    updated_at
  )
  values (
    v_demo_tenant_id,
    100000,
    100000,
    0,
    now() - interval '30 days',
    now() - interval '1 day'
  )
  on conflict (tenant_id) do update
  set balance_cents = excluded.balance_cents,
      available_cents = excluded.available_cents,
      pending_cents = excluded.pending_cents,
      updated_at = excluded.updated_at;

  insert into public.wallet_transactions (
    id,
    tenant_id,
    invoice_id,
    kind,
    amount_cents,
    balance_after_cents,
    reference,
    metadata,
    created_at
  )
  values
    (
      '28920000-0000-0000-0000-000000000001',
      v_demo_tenant_id,
      null,
      'topup',
      120000,
      120000,
      'demo-topup-001',
      '{"source":"bank_transfer"}'::jsonb,
      now() - interval '28 days'
    ),
    (
      '28920000-0000-0000-0000-000000000002',
      v_demo_tenant_id,
      '28900000-0000-0000-0000-000000000002',
      'campaign_spend',
      -20000,
      100000,
      'demo-deduction-001',
      '{"source":"campaign_payout"}'::jsonb,
      now() - interval '2 days'
    )
  on conflict (id) do nothing;

  insert into public.payments (
    id,
    tenant_id,
    campaign_id,
    creator_id,
    merchant_id,
    milestone_id,
    amount_cents,
    status,
    created_at,
    paid_at
  )
  values
    (
      '28930000-0000-0000-0000-000000000001',
      v_demo_tenant_id,
      v_campaign_1,
      v_creator_1,
      v_demo_merchant_id,
      null,
      15000,
      'paid',
      now() - interval '12 days',
      now() - interval '10 days'
    ),
    (
      '28930000-0000-0000-0000-000000000002',
      v_demo_tenant_id,
      v_campaign_2,
      v_creator_2,
      v_demo_merchant_id,
      null,
      18000,
      'pending',
      now() - interval '2 days',
      null
    )
  on conflict (id) do nothing;
end
$$;
