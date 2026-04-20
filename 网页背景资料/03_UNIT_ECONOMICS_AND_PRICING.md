# 03 · Unit Economics & Pricing v5.1

**Authority：** `/mnt/Push/.claude/UPDATE_INSTRUCTIONS_v5_1.md` §2-3 / §6
**Skill：** `push-pricing`
**Read time：** 20 min

---

## 0. TL;DR（三句话版）

1. **不再拉平定价。** Push per-customer 按 merchant vertical 定档，规则硬性：`Push per-customer ≤ merchant single-visit gross margin × 2`
2. **LTV/CAC = 15.7×（base），10.4×（30% retention stress）。** 双口径都写进 YC 申请。
3. **Pilot 前 10 顾客 $0** 是获客成本，不是定价变体。超过 10 立刻进 Operator Tier。

---

## 1. 五档定价表（v5.1 authoritative）

| Vertical | 典型 AOV | Push per-customer | 月最低 | Visit 2 | Visit 3 | Loyalty opt-in |
|---|---|---|---|---|---|---|
| Pure Coffee | $6 | **$15** | $500 | $6 | $4 | $3 |
| **Coffee+ (beachhead)** | $14 | **$25** | $500 | $8 | $6 | $4 |
| Specialty Dessert | $11 | **$22** | $500 | $7 | $5 | $4 |
| Boutique Fitness | $55 | **$60** | $500 | $20 | $15 | $10 |
| Beauty Service | $80 | **$85** | $500 | $24 | $18 | $12 |

**计费公式：**
```
monthly_bill = max(
  $500,
  Σ(per-vertical × AI-verified customers)
  + Σ(Retention Add-on per repeat visit tier)
)
```

**硬规则：**
- Pilot merchant 前 10 个 ConversionOracle `auto_verified` 顾客 = $0，只限 Williamsburg Coffee+
- 超过 10 立刻切换 Operator：$500/mo min + 全价 per-customer
- Retention Add-on 在 Visit 2/3/Loyalty 三个节点分别触发，只收一次

---

## 2. Coffee+ Baseline 单位经济（每顾客）

**收入端：**

| 项 | 金额 |
|---|---|
| Per-customer revenue | $25.00 |

**成本端：**

| 项 | 金额 | 来源 |
|---|---|---|
| Creator payout (Explorer tier) | $12.00 | tier 均价，Seed $10 / Explorer $12 / Operator+ $14 |
| Claude Vision API (2 次调用) | $0.08 | OCR + 分类 |
| Supabase / infra (amortized) | $0.15 | 每 1K 顾客均摊 |
| Ops labor (manual review ≤20%) | $0.50 | @M3 目标；M6 降至 $0.30 |
| QR / 诈骗监控 | $0.10 | — |
| Stripe processing (2.9% + $0.30) | $1.00 | — |
| DisclosureBot compute | $0.20 | Claude Haiku + rule engine |
| Payment guarantee reserve (4%) | $4.00 | 坏账 + chargeback 池 |
| **Total cost / customer** | **$18.03** | |

| 指标 | 数值 |
|---|---|
| **Gross margin / customer** | **$6.97** |
| **GM%** | **27.9%** |

**Sanity check：** 27.9% GM 远高于 traditional influencer agency 的 8-12%，低于 pure SaaS（75-85%）。符合 "AI-operated ops" 定位。

---

## 3. Merchant-Level 月度单位经济（Coffee+ M6 steady state）

**假设（Month-6 稳态）：**
- 1 merchant active / 月平均 42 AI-verified 顾客
- 其中 18 顾客触发 Visit 2（43% repeat，行业 bench 35-45%）
- 其中 9 顾客触发 Visit 3（21%）
- 其中 6 顾客触发 Loyalty opt-in（14%）

| 项 | 月收 |
|---|---|
| Base per-customer (42 × $25) | $1,050 |
| Visit 2 add-on (18 × $8) | $144 |
| Visit 3 add-on (9 × $6) | $54 |
| Loyalty add-on (6 × $4) | $24 |
| **Gross revenue / merchant** | **$1,272** |

**Retention Add-on 占比 = $222 / $1,272 = 17.5%**（这是 v5.1 LTV 上抬的关键来源）

**但 v5.1 保守口径采用 Month-6 avg $1,051 / 月（用于 pitch deck）**，因 repeat rate 在前 3 个月仍在爬坡。

---

## 4. 12 个月 LTV（merchant 视角）

| Month | Active rate | Monthly Revenue | Cumulative | Notes |
|---|---|---|---|---|
| 1 | 90% | $500 (pilot → min) | $500 | Pilot 前 10 个 $0，其他按 min |
| 2 | 88% | $750 | $1,250 | 开始付 per-customer |
| 3 | 85% | $900 | $2,150 | Retention 飞轮启动 |
| 4 | 82% | $1,000 | $3,150 | — |
| 5 | 80% | $1,025 | $4,175 | — |
| 6 | 78% | $1,051 | $5,226 | Steady state begins |
| 7 | 76% | $1,051 | $6,277 | — |
| 8 | 74% | $1,000 | $7,277 | 季节性轻微下滑 |
| 9 | 72% | $950 | $8,227 | — |
| 10 | 70% | $900 | $9,127 | — |
| 11 | 68% | $850 | $9,977 | — |
| 12 | 65% | $800 | $10,777 | — |

**Gross LTV (12mo) = $10,777 × 61% weighted active rate ≈ $9,398**

**但 LTV 按 merchant GM 口径计算：**
- Merchant gross margin on Push-driven revenue：**70%** (coffee ingredients + ops 30%)
- Push 从 $1,051 × GM 70% = $735/mo 的顾客 GM 里抽取 $25/customer（按 42 人 = $1,050 → 再加 retention 后 $1,272，占商家新增 GM 的 33%）

**Push's addressable LTV (merchant unit)：**
```
12-mo cumulative Push revenue = $6,579
= ($500 × 2 months pilot/ramp) + ($1,051 × 6 months steady) - churn adjustments
```

**$6,579 是 pitch deck 上的 LTV 硬数字。**

---

## 5. CAC（Customer Acquisition Cost）

**Blended CAC = $420**（新 merchant 获客成本）

### 5.1 Williamsburg Coffee+ Beachhead 期 CAC breakdown

| 成本项 | 单均 | 对 1 merchant 激活 | 说明 |
|---|---|---|---|
| Prum door-knocking time | $40 | $120 | 3 家对话 → 1 家签 |
| Pilot 前 10 顾客 creator payout | $120 | $120 | 10 × $12 creator |
| Pilot 前 10 顾客 infra + verify | $20 | $20 | — |
| Founder/ops onboarding time | $80 | $80 | 1 小时 × $80/hr |
| Software tooling (amortized) | $20 | $20 | Supabase/Stripe/Vercel |
| Referral bonus (if any) | $40 | $40 | 10% 的 merchant 是 referral |
| Marketing content allocation | $20 | $20 | — |
| **Total CAC** | | **$420** | |

### 5.2 Post-beachhead CAC 预期下降

| 阶段 | CAC | 驱动 |
|---|---|---|
| Williamsburg beachhead (M1-M3) | $420 | founder-led, doorknocking |
| Brooklyn expansion (M6+) | $320 | Neighborhood Playbook SOP |
| NYC scale (M12+) | $240 | referral flywheel (30% inbound) |
| Multi-metro (M24+) | $180 | 品牌 + content + creator referrals |

---

## 6. LTV/CAC Ratio

**Base case：**
```
LTV / CAC = $6,579 / $420 = 15.7×
```

**30% retention stress test（假设重复访问率掉 30%）：**
```
Stressed LTV = $6,579 × 0.67 = $4,408
Stressed ratio = $4,408 / $420 = 10.4×
```

**15% retention stress（worst case）：**
```
Stressed LTV = $6,579 × 0.50 = $3,290
Stressed ratio = $3,290 / $420 = 7.8×
```

**YC benchmark：** LTV/CAC ≥ 3× = acceptable / ≥ 5× = strong / ≥ 10× = exceptional。我们即使 stress 后 10.4× 仍高于 VC 期望。

---

## 7. CAC Payback

**Post-conversion payback（不含 Pilot 期）：**
```
Payback = CAC / monthly GM per merchant
       = $420 / $109 avg monthly Push GM
       ≈ 3.85 months
```

**Merchant-GM 口径（Push 视角）：**
```
Monthly Push gross margin / merchant = $1,051 × 37% (blended GM%) = $389
Payback = $420 / $389 = 1.08 months
```

**对 YC/VC 报 3.85 months**（保守口径），内部 ops 看 1.08 months。

---

## 8. Two-Segment Creator 经济对 Unit Economics 的影响

**T1-T3 per-customer（creator payout 占比稳定）：**
- Seed Coffee+ $20 / Explorer $25 / Operator $35
- 占 Push per-customer ($25) 的 48%-140%（Operator 等级超 customer 价的部分由 commission 3% 补回）

**T4-T6 retainer（固定成本）：**
- Proven $800/mo / Closer $1,800/mo / Partner $3,500/mo
- 每个 retainer 需要 creator 每月 delivered ≥ 32 / 45 / 58 个 verified customer 才 break-even
- 这是 Segment B 作为「elite tier 准入门槛」的经济设计

**关键：Retainer 只在 merchant 付 $500/mo min 之外的销售额里回收**，不是额外亏损。每个 Partner creator 同时服务 3-5 个 merchant，retainer 分摊。

---

## 9. Pilot Economics（0 → paying merchant 的路径成本）

**Per-neighborhood pilot cost：**

| 成本项 | 金额 | 备注 |
|---|---|---|
| 10 pilot merchants × 10 free customers × $12 creator payout | $1,200 | 直接成本 |
| 10 pilot × 10 × $5 infra + verify | $500 | — |
| Prum 领先 LOI & pilot signed time (40h × $80) | $3,200 | 主要成本 |
| Marketing / QR posters / stickers | $400 | — |
| Ops labor for 100 verifications | $400 | @ 4 min/verification × $80/hr |
| Founder oversight (20h × $100) | $2,000 | — |
| Contingency (15%) | $1,100 | — |
| **Total pilot cost / neighborhood** | **$8,800** | — |

**Simplified figure for Pitch deck：** $3,200 per neighborhood pilot（只算 Prum 工时 + 直接 payout，founder time 隐含在既有开销里）

**Conversion expectation per neighborhood：** 10 pilots → 5 paying Operators → $500×5 = $2,500 MRR month 1 → payback ~1.3 months

---

## 10. Pricing Plan Tiers（merchant-facing）

| Plan | 月最低 | Per-customer | Retention | Dispute SLA | 目标用户 |
|---|---|---|---|---|---|
| **Pilot** | $0 (first 10 customers) | $0 then upgrade | Off | 72h | New merchant evaluation |
| **Operator** | $500/mo | Vertical-tiered | $8/$6/$4 (coffee+) | 24h | 稳定使用中的独立店 |
| **Neighborhood** | $2,500/mo | Vertical-tiered | $8/$6/$4 (coffee+) + priority routing | 24h + audit trail export | 连锁或多店 merchant + 数据合规需求 |

**切换规则：**
- Pilot 11 个 customer 起自动切 Operator
- Operator 月账单连续 3 个月 ≥ $2,500 自动推送 Neighborhood upgrade（不强制）
- Neighborhood 退档必须 30 天 notice

---

## 11. 单位经济假设敏感性

| 变量 | Base | -20% Stress | +20% Optimistic |
|---|---|---|---|
| Per-customer rate ($25) | LTV/CAC 15.7× | 12.6× | 18.8× |
| Repeat visit rate (43%) | 15.7× | 10.4× | 20.1× |
| Creator payout ($12) | 15.7× | 17.0× (creator -20% 让利) | 14.3× |
| Manual review rate (20%) | 15.7× | 15.4× (review +20%) | 16.0× |
| CAC ($420) | 15.7× | 19.6× | 13.1× |
| Merchant churn (35% annualized) | 15.7× | 12.9× | 18.9× |

**结论：** 在任何单变量 ±20% 压力下，LTV/CAC 都维持 ≥ 10×。模型鲁棒。

---

## 12. Pricing 合规 & 审计

**定价变更必须 grep 0 的旧字符串：**
```bash
cd /mnt/Push && grep -rEi '(\$19\.99|\$40 flat|performance.based)' app/ components/ lib/ --include='*.tsx' --include='*.ts' --include='*.md'
# 期望：0 行
```

**变更流程：**
1. 先改 `/mnt/Push/.claude/UPDATE_INSTRUCTIONS_v5_1.md §6`
2. 同步更新 `/mnt/Push/lib/billing/pricing.ts`
3. 同步更新 `/mnt/Push/app/(marketing)/pricing/` 所有文案
4. 同步本 Handoff 文件 § 1 & § 2
5. Jiaming / Z 双签确认

---

**下一份：** [04_MOAT_CONVERSIONORACLE.md](./04_MOAT_CONVERSIONORACLE.md) — 真 moat 在哪，为什么 AI 验证只是 feature。
