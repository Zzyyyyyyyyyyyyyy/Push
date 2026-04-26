-- 031 — Mystery Drop 盲盒奖励（v3 产品增强）
-- Creator 可以在 hero_offer 指定 "第 N 个到店的人中大奖"，客人到店兑换瞬间揭晓。
-- 设计见 goal.md §v3。
--
-- Schema:
--   hero_offers: bonus_positions int[]（e.g. {3,7,15}；null = 无 bonus）
--                bonus_reward_text text（"Free espresso machine"）
--                bonus_reward_description text（店员看的详细描述）
--   offer_redemptions: is_bonus_drop boolean（本次兑换是否撞中 bonus 位）
--
-- RPC `merchant_redeem_claim` 扩展：
--   事务里算 new_count = redeemed_count + 1
--   查 bonus_positions @> ARRAY[new_count]
--   匹配则 offer_redemptions.is_bonus_drop=true + credit_ledger 额外 +50 bonus_drop
--   返回 JSON 多三字段：is_bonus_position / bonus_reward_text / position_number
--
-- 非破坏性：现有前端调用读 ok/redemption_id/offer_remaining 不受影响。

-- ═══════════════════════════════════════════════════════════
-- Schema
-- ═══════════════════════════════════════════════════════════

alter table public.hero_offers
  add column if not exists bonus_positions int[],
  add column if not exists bonus_reward_text text,
  add column if not exists bonus_reward_description text;

-- GIN index for `@>` array containment query inside RPC
create index if not exists idx_hero_offers_bonus_positions
  on public.hero_offers using gin (bonus_positions);

alter table public.offer_redemptions
  add column if not exists is_bonus_drop boolean not null default false;

create index if not exists idx_offer_redemptions_bonus
  on public.offer_redemptions (hero_offer_id)
  where is_bonus_drop = true;

-- ═══════════════════════════════════════════════════════════
-- RPC: merchant_redeem_claim (extended with bonus-drop logic)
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
  v_claim           public.offer_claims%rowtype;
  v_offer           public.hero_offers%rowtype;
  v_visit_id        uuid;
  v_redemption_id   uuid;
  v_new_count       integer;
  v_is_bonus        boolean := false;
  v_bonus_text      text;
  v_bonus_desc      text;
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

  -- ── Mystery Drop: is this position a bonus hit? ──
  v_new_count := coalesce(v_offer.redeemed_count, 0) + 1;
  if v_offer.bonus_positions is not null
     and v_offer.bonus_positions @> ARRAY[v_new_count] then
    v_is_bonus := true;
    v_bonus_text := v_offer.bonus_reward_text;
    v_bonus_desc := v_offer.bonus_reward_description;
  end if;

  -- Write visit
  insert into public.visit_events (
    customer_cookie_id, push_user_id, merchant_id, location_id,
    source, confirmed_by_user_id, linked_claim_id
  ) values (
    v_claim.customer_cookie_id, v_claim.push_user_id, p_merchant_id, p_location_id,
    'staff', p_staff_user_id, p_claim_id
  ) returning visit_id into v_visit_id;

  -- Write redemption (with bonus flag)
  insert into public.offer_redemptions (
    claim_id, visit_id, hero_offer_id, merchant_id, redeemed_by_user_id,
    customer_session_id, redemption_code, is_bonus_drop
  ) values (
    p_claim_id, v_visit_id, v_claim.hero_offer_id, p_merchant_id, p_staff_user_id,
    coalesce(v_claim.customer_cookie_id::text, v_claim.claim_code),
    v_claim.claim_code, v_is_bonus
  ) returning redemption_id into v_redemption_id;

  -- Bump offer counter
  update public.hero_offers
    set redeemed_count = redeemed_count + 1, updated_at = now()
    where id = v_claim.hero_offer_id;

  -- Update claim
  update public.offer_claims set status = 'redeemed', updated_at = now()
    where claim_id = p_claim_id;

  -- Credit ledger: +5 visit, +10 redemption, optional +50 bonus_drop
  if v_claim.push_user_id is not null then
    insert into public.credit_ledger (push_user_id, merchant_id, amount, reason, linked_visit_id)
      values (v_claim.push_user_id, p_merchant_id, 5, 'visit', v_visit_id);
    insert into public.credit_ledger (push_user_id, merchant_id, amount, reason, linked_redemption_id)
      values (v_claim.push_user_id, p_merchant_id, 10, 'redemption', v_redemption_id);

    if v_is_bonus then
      insert into public.credit_ledger (push_user_id, merchant_id, amount, reason, linked_redemption_id)
        values (v_claim.push_user_id, p_merchant_id, 50, 'bonus_drop', v_redemption_id);
      update public.customer_users
        set total_credit = total_credit + 65, updated_at = now()
        where push_user_id = v_claim.push_user_id;
    else
      update public.customer_users
        set total_credit = total_credit + 15, updated_at = now()
        where push_user_id = v_claim.push_user_id;
    end if;
  end if;

  return jsonb_build_object(
    'ok', true,
    'visit_id', v_visit_id,
    'redemption_id', v_redemption_id,
    'offer_remaining', coalesce(v_offer.max_redemptions_total, 0) - v_new_count,
    'position_number', v_new_count,
    'is_bonus_position', v_is_bonus,
    'bonus_reward_text', v_bonus_text,
    'bonus_reward_description', v_bonus_desc
  );
end;
$$;

-- ═══════════════════════════════════════════════════════════
-- Comment documentation (for supabase dashboard hints)
-- ═══════════════════════════════════════════════════════════

comment on column public.hero_offers.bonus_positions is
  'Mystery Drop positions. e.g. {3,7,15} = 3rd/7th/15th redemption gets bonus. null = no bonus.';
comment on column public.hero_offers.bonus_reward_text is
  'Short headline shown on staff screen when a bonus position hits, e.g. "Free espresso machine".';
comment on column public.hero_offers.bonus_reward_description is
  'Longer detail for staff to hand to customer.';
comment on column public.offer_redemptions.is_bonus_drop is
  'True if this redemption landed on a bonus_position. Set atomically by merchant_redeem_claim RPC.';
