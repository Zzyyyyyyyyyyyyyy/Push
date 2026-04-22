-- 032 — Drop NOT NULL on offer_redemptions.verification_id (v1 OCR holdover)
--
-- v2 (migration 020) removed the Claude Vision OCR pipeline and introduced
-- `merchant_redeem_claim` RPC which does NOT write verification_id (there's
-- no AI verification step in v2). But the column's NOT NULL constraint is
-- inherited from the v1 migration, so any real redemption via the RPC fails:
--   "null value in column "verification_id" of relation "offer_redemptions"
--    violates not-null constraint"
--
-- Relax to nullable so the v2 RPC path (and v3 Mystery Drop RPC in 031) can
-- succeed. In a future cleanup we can drop the column entirely — for now we
-- preserve any historical verification_id values for data archaeology.

alter table public.offer_redemptions
  alter column verification_id drop not null;
