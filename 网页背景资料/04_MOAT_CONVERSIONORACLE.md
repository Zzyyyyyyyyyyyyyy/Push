# 04 · Moat — ConversionOracle™ + Creator Productivity Lock

**Authority：** `/mnt/Push/.claude/UPDATE_INSTRUCTIONS_v5_1.md` §4-5
**Skill：** `push-attribution` + `push-strategy`
**Read time：** 20 min

---

## 0. TL;DR（被 YC/VC 问 "你的 moat 是什么" 时直接用）

> **Push has two compounding moats:**
>
> **Layer 1 — ConversionOracle™**: a proprietary walk-in prediction model trained on AI-verified customer ground truth. Every other creator platform measures reach or clicks; we measure walked-in humans. After 50K verified labels, competitors can't catch up without first running 50K verifications themselves — a $4,200 × N cold-start cost.
>
> **Layer 2 — Creator Productivity Lock**: top creators earn 2-3× more per hour on Push than on Aspire/TikTok, because our AI matching uses ConversionOracle to route them only to high-conversion campaigns. Retainer + equity + 48h payout on top makes Push stickier than any single-contract creator network.
>
> **AI verification is a feature, not a moat.** Claude Vision is OpenAI-commodity. The moat is what the verifications become once labeled: training data no one else has.

---

## 1. 为什么 "AI 验证" 不是 moat（反直觉但重要）

**Claude Vision / GPT-4V 的 OCR 质量和 merchant-name matching 都是 API 级别的商品。**

竞品要复制 Push 的 3-layer verification pipeline，只需要：
1. 接 Claude Vision API（任何人都能做）
2. 写 merchant 名字 fuzzy matching（npm install fuse.js）
3. haversine geo-match（维基百科抄 15 行）

**复制成本 = 2 周 + $200 API 预算。** 这不是 moat。

**真正的 moat：verified_customer 这张表上的数据本身。** 你不 run 验证流程你就没 label，你 run 了你也只有你自己 merchant 的 label，不能训练跨商家/跨 vertical 的 ConversionOracle v2+。

---

## 2. Layer 1：ConversionOracle™ 数据飞轮

### 2.1 它是什么

**一个 (creator × merchant × vertical × context) → walked-in probability 的预测模型**，输入是创意/商家/地理/时段等特征，输出是预期走进店里的顾客数。

**输入特征 (22 维)：**
- Creator 维度：tier, Push Score, 过去 30/90 天 conversion rate, content category match score
- Merchant 维度：vertical, AOV, location coordinates, store age, 小时营业密度
- Context 维度：time-of-day, day-of-week, weather, local events, campaign budget
- Historical 维度：该 creator 在该 merchant 历史 verified count（可能 = 0）

**输出：**
- 预期 verified customers (点估计 + 95% 置信区间)
- 预期 ROI = merchant_GM × customers / campaign_cost
- Confidence score (用于 Phase 3 merchant 展示)

### 2.2 数据飞轮的 4 个阶段

| Stage | Verified Labels | Model | 准确率 | 时间线 |
|---|---|---|---|---|
| **1. Cold start** | 500-1K | Claude zero-shot + heuristics (规则引擎) | 不可测 | M0-M2 |
| **2. v1 fine-tune** | 1K-5K | Supervised LightGBM, coffee × Williamsburg only | ±25% | M3-M6 |
| **3. v2 multi-vertical** | 10K-25K | Neural + LTV integration | ±15% | M6-M12 |
| **4. v3 cohort-specific** | 50K-200K | Per-cohort cell + 30s inference, pre-campaign ROI | ±10% | M12+ |

**每阶段切换标准：**
- Stage 1→2：≥1K `auto_verified` + manual_review 的 label
- Stage 2→3：≥10K labels 跨 5+ merchant vertical
- Stage 3→4：≥50K labels，且 per-cohort cell（neighborhood × vertical × time-of-day × creator tier）样本 ≥ 30

### 2.3 为什么这是 moat

**4 层叠加：**

**(a) Data exclusivity**
- 只有 Push 拥有 (creator_id, merchant_id, walked-in YES/NO) 的清洁标签
- 竞品的 "reach" / "clicks" / "followers" 都是代理指标，训练不出 walk-in 预测

**(b) Cold-start 壁垒**
- 新进入者需要 run 至少 500 次 3-layer verification 才能 bootstrap v1 模型
- 每 neighborhood 500 verification = $3,200 Prum + $2,100 payout + $400 ops = **$5,700 sunk cost per neighborhood**
- 10 个 neighborhood = $57K 起步门槛，还没有 revenue

**(c) Long-tail advantage**
- Cohort cell（neighborhood × vertical × time-of-day × creator tier）指数增长
- Push 先进入一个 cell 并在那里积累 30+ label，后来者要并行 run 才能追上
- 5 neighborhood × 3 vertical × 4 time-slot × 6 tier = 360 cells；单 cell 30 label 目标 = 10,800 verified customer 的 cohort 覆盖

**(d) Compound effect**
- 更准的 prediction → 更好的 matching → 更多 verified customers → 更多 label → 更准的 prediction
- 这是 Zuckerberg "feed ranking" 级别的 flywheel，复制需要时间 + 钱 + merchant willingness

---

## 3. Layer 2：Creator Productivity Lock（SCOR 框架）

Top creators 不离开 Push 的 4 个结构性原因：

### 3.1 S — Supply Density（供给密度）

| 平台 | 创作者月均 campaign | 月均 earnings (proven tier) |
|---|---|---|
| **Push（目标 M12）** | 5.2 | $1,500-2,000 |
| Aspire | 1.8 | $400-800 |
| TikTok CC | 0.9 | $200-500 |
| Upfluence | 1.2 | $300-600 |

**为什么 Push 密度 3× 同行：** 我们按 AI matching 路由，creator 被 push 到 5 个 campaign；同行是 "布告板" 模式，creator 要自己投 20 个才中 1 个。

**离开的成本：** 一个 Explorer 创作者从 Push 走，earnings 从 $400 掉到 $150 左右。

### 3.2 C — Conversion-aware Matching

ConversionOracle 在路由前预测 creator×merchant 的 walk-in 概率，只把高匹配度 campaign 推给 creator。

**结果：**
- Creator 的 campaign 接受率 72%（同行 25-40%）
- Creator 的时薪 $60+（同行 $18-30）
- Creator 的 "垃圾 campaign" 感知 ≈ 0

**复制难度：** 需要 ConversionOracle 才能做 conversion-aware matching。没有它，你只能按标签/粉丝数匹配（低准确度）。

### 3.3 O — Operations Leverage（运营减负）

Creator 在 Push 的每 campaign ops 时间：
- Brief 理解：CreatorGPT 10 秒总结（同行 15 分钟）
- 合规检查：DisclosureBot 自动（同行 creator 自己读 FTC 指南）
- 提交内容：App 内一键（同行 5 个平台 + Google Doc）
- 收款：48 小时自动 Stripe 转账（同行 30-60 天 net terms）

**总节省：每 campaign 约 2 小时 ops。**月 5 个 campaign = 10 小时 = creator $500-1,000 机会成本回收。

### 3.4 R — Reputation Portability（品牌 + 数据所有权）

Creator 的 tier badge 和 Push Score 是 **portable reputation** — 可以截图给 brand、写在 portfolio、放 LinkedIn。

但 ConversionOracle 看到的 creator 行为指纹（哪类 vertical 转化最好、哪类 brief 最擅长）只有 Push 能访问。

Creator 带得走名誉，带不走数据。Push 带不走 creator 个人品牌，带得走数据。**双赢 lock-in。**

---

## 4. 双层 moat 的 compound 效应

```
More verified customers
  ↓
Better ConversionOracle accuracy
  ↓
Better creator matching
  ↓
Higher creator time-earnings
  ↓
Creator retention ↑ + referral ↑
  ↓
More supply, more verified customers
  ↓
(loop)
```

**每多 1K verified customer，Push 的两个 moat 同时加厚。**

竞品即使抄了 3-layer verification、抄了 CreatorGPT，仍然需要：
1. 冷启 10+ neighborhood 生成 50K labels（$57K sunk cost × 10 = $570K）
2. 达到 ConversionOracle v2 准确度水平（需要 6-12 月观察窗口）
3. 在此期间，我们的 cohort cells 已经 v3 水平，领先 18 月
4. 还没算 creator 搬家成本

---

## 5. Moat 的可测量指标（YC 尽调必问）

| 指标 | 含义 | 当前 | Month-6 目标 | Month-12 目标 |
|---|---|---|---|---|
| ConversionOracle accuracy (±% walk-in count) | 模型预测 vs 实际 | N/A (cold start) | ±15% | ±10% |
| Verified labels cumulative | 训练数据规模 | 0 | 10K | 50K |
| Creator 月均时薪 | 生产力锁 | N/A | $45 | $65 |
| Creator 30-day churn | 供给稳定性 | N/A | ≤20% | ≤10% |
| Switching cost (creator 走后 earnings 掉幅) | 锁定强度 | N/A | -50% | -65% |
| Cohort cell 覆盖率 (cells with ≥30 labels) | 预测深度 | 0 / 360 | 45 / 360 | 180 / 360 |

---

## 6. 为什么竞品 "抄" 不动 ConversionOracle

### 6.1 Big Tech（Meta / TikTok / Google）

**理论：** 他们有 local business data + creator network，可以 run 3-layer verification。

**现实问题：**
- Meta Ads / TikTok Shop 是 conversion-cost model（CPC / CPM），不是 per-delivered-customer
- 内部 incentive 错位：做 Push-like 产品会吃掉 Shop 的 ad spend
- 数据隔离：他们的 creator platform 和 local business ads 数据不通（反垄断合规）
- 速度：大公司决策 12-18 月，我们 Williamsburg beachhead 6 月打完

### 6.2 Influencer Agencies（Obviously / Collectively / Viral Nation）

**理论：** 他们管理 creator，可以加 verification 层。

**现实问题：**
- 传统 agency ratio = 3-5 campaigns/FTE，我们目标 SLR = 25。人工不是 software 的对手
- 他们的价值主张是 "brand access"（大品牌、高预算），不是 "AI for local"
- 他们不会建 ConversionOracle，因为他们的客户（$10K-100K/month brand）不在乎 walked-in ground truth

### 6.3 Local 搜索 / Yelp / Google My Business

**理论：** 他们已经有 local business 清单 + 评论数据。

**现实问题：**
- 没有 creator supply side
- 没有 payment 基础设施
- 不会做 per-delivered-customer billing

### 6.4 新创业公司

**理论：** 另一个 Y Combinator 公司抄 Push。

**现实问题：**
- 需要同时 run creator acquisition + merchant acquisition + AI pipeline + verification ops
- 每个 neighborhood 冷启 $5,700
- 而我们 v5.1 + YC + Demo Day 之后已经有 $3M+ 弹药 + 12-24 月数据领先

---

## 7. Moat 深化路线图（M6 / M12 / M24）

### Month 6（Pilot 之后、Seed Extension 之前）
- 3 neighborhood active（Williamsburg + Nolita + Brooklyn Heights）
- 10K+ verified labels
- ConversionOracle v2 达 ±15% walk-in accuracy
- Creator 时薪 ≥ $45

### Month 12（YC Demo Day 后）
- 5 neighborhood × 3 vertical active
- 50K+ verified labels
- ConversionOracle v3 cohort cells ≥ 180 / 360
- Creator retainer (Proven+) ≥ 30 人
- FTC DisclosureBot 合规率 ≥ 98%

### Month 24（Series A 之后）
- 15+ metros, 3 coasts
- 200K+ verified labels
- ConversionOracle 在 10+ vertical 达 ±10%
- Creator Partner 层 (Obsidian) ≥ 50 人，累计 equity vest started
- 发布 Push Neighborhood Playbook 为开源 framework（品牌举措）

---

## 8. 如果 moat 失败的 fallback plan

**场景 A：ConversionOracle v2 准确度卡在 ±25% 不下。**
- 继续用规则 + Claude zero-shot，但 positioning 从 "Vertical AI" 降级为 "AI-assisted creator network"
- 提高 creator retainer 依赖度（Segment B 扩招）
- LTV/CAC 预期从 15.7× 降到 8-10×，但仍然 > VC 期望

**场景 B：一个 Big Tech 发布类似产品。**
- 关键是 neighborhood dominance：如果我们在 5 个 neighborhood 100% 渗透，Big Tech 进来需要 takeover cost 极高
- Brand defense：Williamsburg 地标 + 咖啡店 grassroots 故事 + 创作者 loyalty
- M&A 路径：我们 $30-50M 估值被 Meta/Google $100-200M 收，回报 OK 但不是最大

**场景 C：FTC 对 creator economy 新规导致 DisclosureBot 变成必选合规基础设施。**
- 这对我们是机会：把 DisclosureBot 拆成独立产品 licensing 给竞品 ($2-5/post compliance fee)
- 变成 moat 额外一层（"合规 as a service"）

---

## 9. 对 "如果 Claude API 涨价 / Anthropic 不接单" 的应对

**现状：** 我们 API 成本 ≈ $0.08 / customer，占 GM 1.1%。

**Scenario：Anthropic 涨价 10×（不现实但 stress test）。**
- 成本变 $0.80 / customer，占 GM 11%
- 应对：
  - 本地化 OCR（TrOCR + custom fine-tune）替代 Vision API
  - 或接 OpenAI GPT-4V / Google Gemini 做多模型冗余
  - 这是 engineering work，不是战略风险

**Scenario：Anthropic 停止 API 业务。**
- 不可能（Claude API 是 Anthropic core business）
- 但多模型冗余应该 Month-6 前部署（`push-attribution` skill 已计划）

---

## 10. 对外 moat 话术（verbatim）

### 10.1 VC 版本（30 秒电梯）

> "Our moat isn't AI verification — that's a feature anyone can build. Our moat is what the verifications become: the only dataset on earth of (creator, merchant, walked-in human) triples. After 50K labels, our ConversionOracle predicts walk-ins to ±10%. To catch up, a competitor has to spend $5,700 per neighborhood to generate the same data, and we're 18 months ahead in cohort cells. Creators earn 2-3× more on Push because we route them only to high-conversion matches. That's a compounding flywheel."

### 10.2 Creator 版本（招募用）

> "Other platforms send you everything. Push uses AI to send you only the campaigns where you'll actually convert. That's why Push creators earn 2-3× more per hour. As you work, you build a Push Score and a tier badge that boosts your market rate everywhere — but the data on what kind of campaigns you're best at lives here. That's our part of the deal."

### 10.3 Merchant 版本（BD 用）

> "You're not buying reach — you're buying walked-in customers. We charge $25 per AI-verified customer, not per impression. Our AI predicts which creator will drive the most walk-ins for *your* store before you spend a dollar. After 12 months, we'll know your customer patterns better than any ad platform."

---

**下一份：** [05_CREATOR_SYSTEM.md](./05_CREATOR_SYSTEM.md) — 6-Tier × Two-Segment × Push Score × equity pool
