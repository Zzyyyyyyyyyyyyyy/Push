# 07 · Campaign Lifecycle — 6 Phases, SLA, State Machine

**Authority：** `push-campaign` skill / `/mnt/Push/app/api/merchant/campaigns/`
**Read time：** 15 min

---

## 0. TL;DR

- **6 phases，从 Goal Input 到 Auto-Upgrade：** v5.0 是 5 phase，v5.1 加了 Phase 3.5（DisclosureBot compliance review）
- **状态机：** `draft → pending_approval → compliance_review → active → (paused ⇄ active) → completed | cancelled`
- **SLA 分档：** Pilot 72h / Operator 24h / Neighborhood 24h + audit trail export
- **Phase 6 自动升级：** Pilot merchant 11 个 verified customer 自动切 Operator

---

## 1. Phase 1 — Goal Input（60 秒）

**Merchant 输入：**
- Business name
- **Vertical**（required in v5.1）: `coffee | coffee_plus | dessert | fitness | beauty | retail | other`
- ZIP code + confirm address
- **Customer target**（e.g. 20 新顾客）
- Budget ceiling（optional — 系统估算）
- Timeframe（7 / 14 / 30 天）

**UI：** `components/merchant/campaign-wizard/GoalInputStep.tsx`（Wave 2 已 ship）

**Vertical required 的意义：** 定价直接 gate（coffee_plus → $25/customer），brief 模板按 vertical 差异化，creator matching 可用 vertical filter。

---

## 2. Phase 2 — AI Brief Preview（10-70 秒）

**背后 API：** `POST /api/agent/match-creators`

**Agent 流程：**
1. 读 merchant profile + vertical + budget
2. ConversionOracle 预测：过滤 creators 按 (creator × merchant) walk-in probability
3. 返回 top 5 creators + 每个的 "predicted verified customers" + predicted ROI
4. 自动生成 brief draft（headline, CTA, content guidelines, Hero Offer 建议）

**Brief 结构（UI 展示）：**
```
[Merchant Name] × Push
Target: 20 verified customers in 14 days
Budget: $500-800 (estimated)

Top 5 Creators (AI-matched):
1. @foodie_brooklyn — Predicted 7 customers, $180 payout
2. @williamsburg_dan — Predicted 5, $128
3. @caffeine_nyc — Predicted 5, $128
4. @coffee_rituals — Predicted 4, $102
5. @java_jay — Predicted 4, $102

Total predicted: 25 customers, $640 budget
ROI: 3.8× (your GM per customer × 25 ÷ $640)
```

**Prediction 展示为 range（不 单点）：**
- Total: 20-28 customers
- Budget: $500-720
- ROI: 2.9-4.5×

---

## 3. Phase 3 — Merchant Approval（manual）

**Merchant 可以：**
- ✅ Approve as-is → 进入 Phase 3.5
- 🔄 Remove / swap creators（保持 total ≤ 10）
- ✏️ Edit headline / CTA / content guidelines
- 📊 Adjust Hero Offer count（5 / 10 / 15 / 20）
- ❌ Reject → 退回 Phase 1

**不可修改：**
- Per-customer rate（vertical-locked）
- 3-layer verification 流程
- DisclosureBot 合规要求（不能 bypass）

**UI：** `app/(merchant)/merchant/campaigns/new/approve/page.tsx`

---

## 4. Phase 3.5 — DisclosureBot Compliance Review（v5.1 new）

**自动执行，无需 merchant 干预：**

DisclosureBot 检查：
1. Brief 里的 `#ad` / `#sponsored` 标签模板是否可见
2. 是否有 medical/financial claim 不带免责
3. Before/after 内容是否带时间戳要求
4. Platform-specific 标签（IG "Paid partnership", TikTok `#ad`）

**Outcomes：**
- ✅ Pass → 进入 Phase 4 (`active`)
- ⚠️ Warn → merchant 可选择修正或强行推进（带免责）
- ❌ Block → 必须修正 brief 才能推进

**Warn/Block 常见原因：**
- Coffee+ 品牌声称 "clinically proven" → block
- Missing "Results vary" 在 fitness / beauty brief → warn
- Brief 要求 creator 隐藏 `#ad` → block

**Compliance log 存：** `compliance_reviews` 表（新建）

---

## 5. Phase 4 — Campaign Execution（days 1-N）

### 5.1 Creator 端体验

**Creator 接 campaign：**
1. 看到 campaign card（含 AI-predicted walk-ins for them specifically）
2. 1-click accept 或 decline
3. Accept → 自动分配 unique QR code
4. 下载 QR poster (PDF) + 小抖音/IG 专用视觉

**Creator 发布：**
- 每 post 必经 DisclosureBot 预审
- Pass → 可发布，系统记录发布时间
- Fail → 显示具体违规 + 建议修正

### 5.2 Merchant 端

**Live dashboard：**
- 已发布 creator posts 数量
- 当日 / 累计 QR scans
- 当日 / 累计 verified customers
- Run-rate: 按当前速度预计总 verified customer
- Predicted vs actual 对比

### 5.3 Customer 端

Creator 的 post 或 story → 扫 QR → Walking to store → 拍 receipt → 触发 3-layer verification

---

## 6. Phase 5 — Per-Customer Settlement（rolling）

**每次 verdict = `auto_verified` 或 `human_approved`：**

**Creator settlement：**
1. Ledger 写入：`+$[per-vertical creator payout]`（T1-T3） 或 `+$[perf bonus]`（T4-T6 besides retainer）
2. Milestone 检查：若累计 monthly verified customers 达 milestone → 额外 bonus

**Merchant billing：**
1. Ledger 写入：`-$[per-vertical Push rate]`
2. 若是 Visit 2/3/Loyalty → 追加 Retention Add-on
3. 若 merchant 月累计账单 < $500 → 补至 $500（min charge）

**Data flow：**
4. Label 写入 ConversionOracle 训练库
5. Push Score update queue triggered
6. Merchant dashboard metrics refresh

**Settlement timing：**
- Creator payout: T+1 (24h) to Stripe for Operator+，T+3 for Explorer，Instant for Seed
- Merchant billing: 月底 aggregated invoice (Stripe)

---

## 7. Phase 6 — Campaign Close / Auto-Upgrade

**触发：**
- Timeframe 到期
- Customer target hit
- Merchant manually cancel
- Budget exhausted

**结算：**
- 所有 pending verified customers 处理完 (max 72h ops review)
- Creator final payout + milestone bonus
- Merchant final invoice（reconciliation）

**v5.1 核心：Pilot → Operator auto-upgrade**
```
if merchant.plan === 'pilot' && verified_customers_total >= 10:
  merchant.plan = 'operator'
  merchant.monthly_minimum = 500
  notify(merchant, "Congratulations on 10 customers! Auto-upgraded to Operator.")
```

**Operator 30-day notice period required to downgrade。**

---

## 8. Campaign State Machine

```
        ┌─────────┐
        │  draft  │
        └────┬────┘
             │ merchant submits
             ▼
    ┌───────────────────┐
    │ pending_approval  │  (mostly auto-approved by AI, merchant review)
    └─────────┬─────────┘
              │ Phase 3 merchant approves
              ▼
   ┌──────────────────────┐
   │ compliance_review    │  (Phase 3.5 DisclosureBot)
   └─────────┬────────────┘
             │ pass
             ▼
        ┌─────────┐     pause     ┌─────────┐
        │ active  │──────────────▶│ paused  │
        │         │◀──────────────│         │
        └────┬────┘      resume   └─────────┘
             │
             │ timeframe end OR target hit OR cancel
             ▼
        ┌─────────────┐
        │  completed  │
        └─────────────┘
        (OR cancelled)
```

**状态转换权限：**
| From | To | 允许方 |
|---|---|---|
| draft → pending | Merchant |
| pending → compliance | System (on approval) |
| compliance → active | DisclosureBot (pass) OR merchant with disclaimer |
| compliance → draft | DisclosureBot (block) |
| active → paused | Merchant OR Admin |
| paused → active | Merchant |
| active → completed | System (timeframe / target) OR Merchant (manual close) |
| active → cancelled | Merchant (24h window) OR Admin (fraud) |

---

## 9. SLA Matrix

### 9.1 By Plan Tier

| Plan | Dispute SLA | AI Match SLA | Support Response | Audit Trail |
|---|---|---|---|---|
| **Pilot** | 72h | 60s | 24h | Not included |
| **Operator** | 24h | 60s | 12h | Not included |
| **Neighborhood** | 24h | 60s | 6h | CSV/JSON/PDF export |

### 9.2 By Phase

| Phase | Target duration | Hard cap |
|---|---|---|
| Phase 1 (Goal input) | 60s | — |
| Phase 2 (AI brief) | 10-70s | 2 min |
| Phase 3 (Merchant approval) | 5-30 min | 48h before auto-cancel |
| Phase 3.5 (Compliance) | 5s | 30s |
| Phase 4 (Execution) | 7-30 days | 90 days max |
| Phase 5 (Settlement) | T+1 (Operator) | T+3 (all) |
| Phase 6 (Close) | 72h wrap | 7 days |

---

## 10. Dispute Resolution

### 10.1 Dispute 可被谁提起

**Creator：**
- 申请 verified customer 但被 `human_rejected`
- Merchant 给 < 3 星 quality rating
- 未收到 payout 超过 SLA

**Merchant：**
- Creator 作弊 / sock puppet 怀疑
- 质量问题 / brand-off 内容
- 未达 predicted walk-in floor（若 campaign 保底条款开启）

**Customer：**
- 个人信息误用
- Repeat scan 被 flag 但非本人

### 10.2 Queue 结构

3 个独立 queue：
- `/admin/disputes/creator-initiated`
- `/admin/disputes/merchant-initiated`
- `/admin/disputes/customer-initiated`

**Schema 问题：** `components/disputes/` 目前 camelCase vs snake_case 双 schema，需要 adapter 层（tech debt P1）。

### 10.3 Resolution flow

```
Dispute filed
  ↓
Auto-triage: priority (P0-P3) + SLA clock start
  ↓
Ops 24h/72h 内 review (by plan tier)
  ↓
Decision: uphold dispute / deny / split
  ↓
Action executed:
  - Uphold: refund / payout / tier change
  - Deny: no change, notify both sides
  - Split: partial refund, both notified
  ↓
Both parties notified + appeal window 7 days
```

### 10.4 Neighborhood plan 的 audit trail export

**export 格式：**
- CSV：所有 ai_verifications rows
- JSON：同上 + full Claude Vision response
- PDF：人工可读版，含 receipt thumbnails + geo maps

**用途：** merchant 向保险 / accounting / legal team 证明 marketing spend 真实性

---

## 11. Campaign Metrics（Merchant Dashboard）

```
┌──────────────────────────────────────┐
│ Campaign: @FoodCafe × Push           │
│ Status: Active · Day 8 of 14        │
├──────────────────────────────────────┤
│                                      │
│  Target      Verified   Run-rate    │
│  20          13         21.3 ETA    │
│                                      │
│  Budget      Spent      Remaining   │
│  $600        $325       $275        │
│                                      │
├──────────────────────────────────────┤
│ AI Prediction accuracy: +8% vs actual│
│ (ConversionOracle learning...)      │
└──────────────────────────────────────┘
```

**Key metrics：**
- Verified customers / day (bar chart)
- Per-creator contribution (ranked)
- Hero vs Sustained offer split
- Geo heatmap of customer origins
- Repeat-visit rate (feeding Retention Add-on billing)

---

## 12. AI Agent Logs

每个 `/api/agent/match-creators` 调用写入 `agent_runs` 表（已创建 in migration `20260418000001`）：

```json
{
  "id": "uuid",
  "merchant_id": "uuid",
  "agent_type": "match_creators",
  "input": {
    "vertical": "coffee_plus",
    "budget": 800,
    "target_customers": 20,
    "zip": "11211"
  },
  "output": {
    "creators": [...],
    "predicted_verified_customers_p50": 25,
    "predicted_verified_customers_p95_low": 20,
    "predicted_verified_customers_p95_high": 30,
    "predicted_roi": 3.8
  },
  "model_used": "claude-3-5-sonnet-20241022",
  "latency_ms": 1840,
  "cost_usd": 0.042,
  "error_code": null,
  "created_at": "2026-04-19T..."
}
```

**Use cases：**
- Train prompt engineering team
- Audit AI decisions for bias
- Cost tracking per campaign / merchant
- Identify flaky prompts (high error_code rate)

---

## 13. 边缘情况 & Failure modes

### 13.1 Campaign 没吸引到 creator（Phase 3 过 48h 无 accept）

**动作：**
- 系统自动扩展 matching pool（tier floor +1，geo radius +50%）
- 若 7 天仍无 accept → 通知 merchant "low supply"，退回 Phase 1 refine

### 13.2 Campaign 超 budget 速度（Phase 4 中 verified rate > predicted 2×）

**动作：**
- 通知 merchant "running hot"
- 提供：pause / increase budget / cap mid-campaign 三选项
- 默认不自动停（merchant approve required）

### 13.3 Compliance 反复 block

**动作：**
- 第 2 次 block → 系统建议 "contact Push compliance specialist"
- 3 次 block → brief 被 escalate 到 ops 审核（非 DisclosureBot 可自动 pass）

### 13.4 Creator 质量反复不过关

**动作：**
- 被 2+ merchants 给 < 3 星连续 → tier demotion
- `lib/creator/score.ts` 自动推送 retraining resources

---

## 14. 下一步 work（P0/P1）

**P0（Month-1）：**
- [ ] Phase 3.5 DisclosureBot 接入（目前完全 mock）
- [ ] Compliance_reviews 表 migration + ops UI
- [ ] `/api/agent/match-creators` 真实调用 ConversionOracle v1（今天是 raw Claude prompt）

**P1（Month-2）：**
- [ ] Dispute schema 统一（camelCase ↔ snake_case adapter）
- [ ] SLA countdown timer UI (creator + merchant + admin)
- [ ] Auto-upgrade logic in `/api/merchant/billing/upgrade-check` (nightly cron)

**P2（Month-3）：**
- [ ] Campaign predictive bar-chart (p50/p95 range)
- [ ] Neighborhood plan audit export CSV/JSON/PDF
- [ ] Agent_runs analytics dashboard (founder / investor facing)

---

**下一份：** [08_GTM_BEACHHEAD.md](./08_GTM_BEACHHEAD.md) — Williamsburg Coffee+ 60 天打透
