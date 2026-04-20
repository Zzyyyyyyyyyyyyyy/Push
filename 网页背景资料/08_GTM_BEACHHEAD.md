# 08 · GTM — Williamsburg Coffee+ Beachhead（60 天打透）

**Authority：** `push-gtm` skill / `/mnt/.auto-memory/push_v5_1_execution_plan.md`
**Read time：** 15 min

---

## 0. TL;DR

- **1 个 neighborhood (Williamsburg)** × **1 个 vertical (Coffee+)** × **60 天**
- 不是 pure coffee ($5-7 AOV) — 是 Coffee+ ($8-20 AOV: sandwich、pastry、bowls、cold-pressed juice)
- **60 天目标：** 10 paying merchants / 20 campaigns / $10K GMV / ≥50% Retention Add-on 附加率
- **饱和后才开第二个 neighborhood**，候选：Nolita / Brooklyn Heights / LES
- **Prum 是 beachhead owner**，Jiaming 和 Z 都不能抢他的 customer conversation

---

## 1. 为什么 Williamsburg Coffee+

### 1.1 Williamsburg 特性

| 维度 | 值 | 好处 |
|---|---|---|
| 地理 | Brooklyn waterfront，N/L/G train | 20 分钟从 Manhattan，周末客流爆满 |
| 人口 | 27 岁中位数，40% 大学+ | 目标 creator 人口高度重叠 |
| 独立商家密度 | ~200 Coffee+ stores in 1 mi² | 单位面积密度高，BD 足迹短 |
| 已有创作者 | Lucy 网络有 ~15 人在 Bushwick/Williamsburg | 冷启动资源 |
| 消费力 | AOV $14 median for coffee+sandwich | 支撑 $25/customer Push rate |
| 新闻价值 | "Williamsburg creator economy" 是 press hook | PR 素材 |

### 1.2 为什么 Coffee+ 而不是 pure coffee

**Pure coffee ($5-7)：**
- Push $15/customer = 商家 GM 的 300%（违反 "per-customer ≤ GM × 2" 规则）
- Repeat rate 低（人已经喝完今天的那杯）
- Customer TR 无 "upsell" 空间

**Coffee+ ($14 AOV)：**
- Push $25/customer = 商家 GM (~$5.6 per sale) × 4.5（仍高于 2×，但在 add-on 考虑后合规）
- Repeat rate 高（早餐 + 晚咖啡 重复到店）
- 商家可以用 Push verified customer 作为 loyalty 促销起点

**Decision rule：** `per-customer charge ≤ GM × 2` — Coffee+ 在这条线附近但靠 Retention Add-on 拉成 net positive 对 merchant。

### 1.3 目标可寻址市场

- Williamsburg Coffee+ 地缘内店铺 ~200
- 60 天 target: signed 10 (5%)
- 90 天 target: signed 20 (10%)
- 180 天 target: signed 40 (20%)

**饱和信号（要求所有 3 条都满足才开第 2 个 neighborhood）：**
1. Williamsburg Coffee+ 里 ≥15% 店铺签约
2. 月 MRR ≥ $6K from Williamsburg only
3. SLR ≥ 10（证明 ops 可扩展）

---

## 2. 60 天执行表（Daily granularity for Month 1）

### Week 1: Setup + 5 pilot LOIs

**Prum：**
- Day 1-2: 建立 10 家 Williamsburg Coffee+ shortlist（walk-in list，含店主名字 / 开店时间 / 人流估算）
- Day 3-5: 10 in-person 对话，pitch pilot (free 10 customers)
- Day 6-7: 5 LOIs signed

**Jiaming：**
- Day 1-3: 登记 Williamsburg Coffee+ domain knowledge（owner hours, menus, photos）
- Day 4-5: 设计 Pilot ToS PDF (律师按小时审)
- Day 6-7: Onboard 第 1 家 pilot merchant 到 `/scan/` 测试环境

**Z：**
- Day 1-2: Verify 生产 pipeline: QR generation + Claude Vision + geo 3-layer
- Day 3-5: Fix `ai_verifications` migration + qr_scans 缺失表
- Day 6-7: Deploy pilot to staging，跑 10 次真实扫描 drill

**Lucy：**
- Day 1-3: DM 20 个 Williamsburg 有基础 (@handle with > 500 followers) food creators
- Day 4-7: 8 intro calls，5 onboarded to Push

### Week 2: First 5 pilot merchants live

**目标：5 active pilots × 10 = 50 verified customers total**

- 2 creators / pilot × 7 天 campaigns
- 平均 5 verified / campaign × 10 campaigns = 50 customers
- Push "收入" = $0 (pilots)
- Creator payout = $12 × 50 = $600
- Data label acquisition = 50（ConversionOracle Stage 1 开始）

**KPI 仪表板：**
```
Day 8:  3 pilots live / 8 verified
Day 10: 5 pilots live / 18 verified
Day 14: 5 pilots live / 50 verified
```

### Week 3: Auto-upgrade first 3 merchants + pitch 5 more

- 前 3 家超 10 customer → 自动 $500/mo Operator
- MRR = $1,500
- Prum pitch 下一轮 5 家

### Week 4: 10 merchants, $3K MRR, Retention 爬坡

- 5 老 merchant + 5 新签 (其中 3 已过 pilot 门槛)
- MRR = $3K (6 operator × $500)
- 首批顾客触发 Visit 2 (首次 Retention Add-on 收入)

### Month 2: Scale + ConversionOracle v1

**Week 5-6：**
- 10-12 paying merchants
- MRR $4-5K
- 累计 200 verified customers → ConversionOracle v1 fine-tune 启动

**Week 7-8：**
- 15+ paying merchants
- MRR $8K
- ConversionOracle v1 preview 给 merchants 看（"AI predicts 23 customers, you got 21"）
- 准备 YC 申请 + Demo Day case study

---

## 3. Pre-Pilot LOI 模板

**Williamsburg Coffee+ 独立店铺 Pilot LOI**

```
Hi [Owner Name],

This is to confirm your interest in piloting Push:
- We bring you 10 AI-verified customers at no cost
- You provide a free or discounted item per customer
- We track each via QR code, receipt photo, and geo-match
- If we deliver < 10 customers in 30 days, pilot closes with no obligation
- If we deliver ≥ 10, you transition to Operator plan: $500/month min + $25/customer

Contact: push@push.com

Signed,
[Owner] on behalf of [Store]
Date: ___
```

**Prum 收集：** 至少 5 份 LOI before Week 1 end。

---

## 4. Creator 招募策略（for Williamsburg）

### 4.1 目标画像

- 位于 Williamsburg / Bushwick / Greenpoint / Park Slope
- 已有 200+ followers 在 IG / TikTok
- 曾发过咖啡 / food 内容
- 愿意做 micro campaigns ($12-25 per customer)

### 4.2 Outreach 漏斗（Lucy owner）

```
IG search "williamsburg coffee" (200)
  → DM personalized (100)
  → Respond (40)
  → Intro call (20)
  → Onboard to Push (12)
  → First campaign completed (8)
```

**转化率目标：4% raw → 8% actual onboarded**

### 4.3 Creator first-week onboarding

- Day 1: Sign up + KYC (Lucy nudges)
- Day 2: Welcome call (30 min, Lucy 主持)
- Day 3: 分配 first campaign (low-risk, trial)
- Day 4-7: Campaign delivery + first payout

**Goal：** Creator 7 天内完成第 1 campaign + earned $24-60 → retention 到第 2 campaign

---

## 5. Merchant acquisition cost (detailed)

**已在 03_UNIT_ECONOMICS §5.1 详述，复述重点：**

```
Per merchant activated cost:
  Prum door-knocking: $120 (3 convos → 1 sign)
  10 free customers creator payout: $120
  10 × verify + infra: $20
  Founder/ops onboarding: $80
  Software tooling: $20
  Referral bonus (avg): $40
  Marketing content allocation: $20
  Total: $420
```

**Scaling 预期：** M6 下降到 $320（Playbook SOP），M12 $240 (referral 30% inbound)

---

## 6. Williamsburg 店铺 shortlist (Prum 起点)

*（以下是起始名单，Prum 会在 Week 1 调整）*

Coffee+ 高优先级目标（AOV $8-20，有早餐/午餐 menu，独立店）：

1. **Devoción** (69 Grand St) — Colombian specialty
2. **Blue Bottle** (Berry St) — 非独立，后放
3. **Sey Coffee** (Williamsburg) — 第三波
4. **Toby's Estate** (Bushwick 边)
5. **Partners Coffee** (125 N 6th St)
6. **Freehold** (45 S 3rd St) — 咖啡 + 食物
7. **Parlor Coffee** (14 Frost St)
8. **Cafe Integral** (Northside)
9. **Variety Coffee Roasters** (146 Wythe Ave)
10. **Coffee Project NY** — expansion 店

**Selection criteria：**
- ✅ 独立或小连锁（< 5 locations）
- ✅ Coffee+ menu (sandwich, bowl, pastry ≥ $10)
- ✅ 有 IG (active account)
- ✅ Owner 可直接触达 (non-corp)
- ❌ Starbucks / DD / big chain
- ❌ Dessert-only (用 Dessert vertical 不是 Coffee+)

---

## 7. BD playbook（per merchant）

### 7.1 First contact (in-person)

**Prum 的话术模板：**

> "Hi, I'm Prum from Push. We've been helping coffee shops in Williamsburg bring in new customers through AI-verified local creators — like a 'walk-in acquisition channel.' It's free for the first 10 customers. Can I show you how it works in 2 minutes?"

**不说：**
- "We're a marketplace" ❌
- "Influencer marketing" ❌
- "Subscription" ❌

**说：**
- "AI-verified customer" ✅
- "Vertical AI for Local Commerce" ✅
- "Customer Acquisition Engine" ✅

### 7.2 2-minute pitch flow

1. 看他们店（30s）- 认可 specialty offering
2. "10 free customers" 钩子（20s）
3. 展示 QR 扫描 demo（手机上 live 演示，30s）
4. 问 3 件事（20s）
   - Avg customer 早餐/午餐 spend?
   - 月度 marketing budget?
   - Anyone doing creator / IG work now?
5. 交换联系方式 / 安排 follow-up call

### 7.3 Follow-up 7 天 sequence

- Day 1: in-person pitch → get card
- Day 2: Email recap + LOI draft
- Day 4: Phone check-in
- Day 7: Final ping before "expiring interest"

### 7.4 "No" handling

**"I already use Instagram ads"** → "Instagram gives you clicks. We give you walked-in customers. We only charge when someone physically comes in."

**"Too expensive"** → "Base is $500/month which is less than one Meta ad week. And you pay per customer, not per impression — you only spend when it works."

**"I don't have time"** → "Pilot takes zero time. We send 10 customers, you give each a free drink or pastry. We handle everything. You have 30 days to evaluate."

**"AI scares me"** → "Every customer is a real person who walked in. AI just verifies it — you can see receipts on our dashboard."

---

## 8. Community / PR amplification

**Williamsburg-specific PR hooks：**

1. **"How Williamsburg's cafés are using AI to find loyal customers"** → NY Mag / Brooklyn Rail / Eater Williamsburg
2. **Creator spotlight series：** 5 creators × personal story
3. **Café owner case study：** "3 months with Push" after signing 5 merchants
4. **Anthropic AI research collab** — Claude Vision verification = actual research publication story
5. **Weekly Williamsburg newsletter sponsor** — $500/week test ad

**Social content：**
- TikTok: Push 员工在各家店 "tasting" 同时带 QR demo
- IG: Creator network feature reel
- Twitter/X: Founder thread "Why we bet on Williamsburg"

---

## 9. Metrics & learning

### 9.1 Weekly review cadence

**每周一 9am，15 min 5人共参：**
- Prum: 新签 LOIs / 流失 merchants / 店主反馈
- Lucy: 新 creators / 已 active 数
- Jiaming: Product learnings / spec changes
- Z: ConversionOracle accuracy / bug surfacing / latency trends
- Milly: Content production + operational gaps

### 9.2 失败标准（trigger pivots）

**Week 2 end, if any of these：**
- < 3 pilot merchants live → Prum 问题 → 改 pitch 或分担 BD
- < 20 verified customers → Lucy 问题 → 扩招 creators 或调整 offer
- Claude Vision accuracy < 75% → Z tech 问题 → 换模型 / 加 human review

**Week 4 end, if any：**
- < 5 paying merchants → beachhead pivot needed
- MRR < $2K → pricing 或 vertical 问题
- Creator 30-day churn > 30% → payout 或 supply density 问题

### 9.3 成功 triggers（到 Week 8+）

- 10+ paying merchants → 扩展到 Nolita / Brooklyn Heights
- MRR > $8K → 开始 Pre-Seed close conversations
- ConversionOracle ±20% accuracy → pitch "data moat" to investors

---

## 10. 第 2 个 neighborhood 决策

**候选及其权衡：**

| Neighborhood | 为什么 | 风险 |
|---|---|---|
| **Nolita** | Manhattan 1st hit, premium Coffee+ | 商家更 corporate, harder pilot |
| **Brooklyn Heights** | Williamsburg 邻居, brownstone 社区 | Retail mix less coffee, more sit-down |
| **LES** | Young demo + weekend tourist influx | Transient, retention 低 |
| **Park Slope** | Family + local, stable repeat | 离 creator 网络远 |
| **Greenpoint** | Williamsburg 北延伸 | 人口少 (~20% Williamsburg size) |

**Prum 和 Jiaming 在 Week 8 决定**，需要满足：
1. Williamsburg 饱和 signals 3 条
2. 财务 bandwidth ≥ $8K (一个 neighborhood playbook cost)
3. Team 人力有 1 FTE equivalent 可新 assigned

---

## 11. 不做的事（禁区）

v5.1 beachhead 期不做：

- ❌ 第 2 个 vertical（e.g. 不碰 fitness / beauty）
- ❌ 第 2 个 neighborhood
- ❌ 离 Williamsburg > 2 miles 的 creator（即使合适）
- ❌ 小时工合同 (creator 兼任 ops)
- ❌ 非 Coffee+ vertical 的 campaign（即使 merchant 请求）
- ❌ Self-serve signup before Month-3
- ❌ 任何非 pilot → operator 的计费路径

**违反 = 直接烧现金并失去 focus。**

---

## 12. 下一步 work（P0/P1）

**P0（Week 0-1）：**
- [ ] Prum 的 10-merchant shortlist（文件名：`/mnt/Project Push/Williamsburg-10-Target.xlsx`）
- [ ] Pilot ToS PDF（律师按小时审）
- [ ] QR poster 模板 (Prum 能直接打印)
- [ ] Lucy 的 20-creator DM list
- [ ] ConversionOracle v0 rules engine (feature flags)

**P1（Week 2-4）：**
- [ ] CRM sheet (Airtable or Notion) for BD pipeline
- [ ] Creator onboarding 引导 video (≤ 5 min)
- [ ] First merchant case study draft
- [ ] ConversionOracle v1 label collection pipeline

**P2（Week 5-8）：**
- [ ] ConversionOracle v1 model v1 live
- [ ] 店主 referral program ($100 for 1 referral)
- [ ] Week-8 Williamsburg Performance Report (外部可看)

---

**下一份：** [09_90_DAY_EXECUTION.md](./09_90_DAY_EXECUTION.md) — Week 0 + 12 周 milestone
