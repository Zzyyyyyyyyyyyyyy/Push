alter table public.offer_claims
  add column if not exists phone_last_four text;

create index if not exists idx_offer_claims_phone_last_four
  on public.offer_claims (merchant_id, phone_last_four)
  where phone_last_four is not null and status = 'claimed';
