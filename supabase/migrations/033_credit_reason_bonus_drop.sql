-- 033 — Add 'bonus_drop' to credit_reason enum (v3 Mystery Drop follow-up)
--
-- Migration 031 extended `merchant_redeem_claim` to write a +50 credit_ledger
-- row with reason = 'bonus_drop' when a redemption lands on a bonus position.
-- But 020's credit_reason enum only included {click, visit, redemption,
-- manual_adjust, reward_exchange}. First real bonus hit for a customer with
-- a linked push_user_id would blow up the whole transaction with:
--   invalid input value for enum public.credit_reason: "bonus_drop"
--
-- The 031 smoke test masked this because it used anonymous cookies (no
-- push_user_id), so the credit_ledger block inside the RPC was skipped.
--
-- Adds the value idempotently so repeated runs are safe.

alter type public.credit_reason add value if not exists 'bonus_drop';
