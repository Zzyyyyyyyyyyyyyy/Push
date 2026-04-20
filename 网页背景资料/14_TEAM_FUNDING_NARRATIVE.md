# 14 — 团队 · 分工 · 融资叙事（含 YC 问答）

**受众：** Z（同步团队结构 + 融资路径 + 随时能复述 YC 问答）
**权威日期：** 2026-04-18
**原则：** 每个人一个主责（不重叠），融资每一轮都要对应 milestone

---

## 1. 创始团队（5 人）

| 成员 | 角色 | 主责 | 独特价值 |
|---|---|---|---|
| **Jiaming** | Co-Founder · CEO | 产品 + 战略 + 融资 | 产品直觉 + 写作 + 投资人关系 |
| **Z** | Co-Founder · CTO | 工程 + 架构 + 数据 | 核心代码 owner + ConversionOracle 训练 |
| **Lucy** | Co-Founder · Head of Creator | Creator 招募、合约、DisclosureBot 规则 | NYC creator 网络（~120 contact） |
| **Prum** | Co-Founder · Head of BD | Merchant 拓展（Williamsburg beachhead） | 本地商家人脉 + sales 执行 |
| **Milly** | Co-Founder · Head of Brand | 视觉 · 文案 · Portal · 社媒 | Figma + 写作 + Portal 维护 |

**原则：** 每个主责明确不重叠。交叉议题（如 creator 合约定价）由两人结对决策，第三人仲裁。

---

## 2. Week 0 阻塞的 3 件事（必须完成才能推进）

### 2.1 v5.1 全员 alignment 会议

**目的：** 5 人口径完全一致（禁词、定价、beachhead、北极星）
**Agenda（2h）：**
1. Jiaming 讲 v5.1 10 个硬化改动（见 `UPDATE_INSTRUCTIONS_v5_1.md`）
2. 每人复述 "我们是做什么的"（15s 电梯）
3. Prum 模拟 3 种商家反对意见应答
4. Lucy 模拟 3 种创作者反对意见应答
5. 决议：禁词 grep、每日禁词守门、每周战略 sync cadence

**Owner：** Jiaming
**截止：** Week 0 Day 3

### 2.2 Founder equity agreement 签字

**目的：** 把股权 lockup 4 年 + 1 年 cliff 白纸黑字落地
**工具：** Clerky 模板（YC 推荐）
**分配建议（待 5 人最后确认）：**

| 成员 | 比例 | 备注 |
|---|---|---|
| Jiaming | 35% | CEO + 产品愿景主 |
| Z | 28% | CTO + 核心工程 |
| Lucy | 14% | Creator 供给 |
| Prum | 13% | Demand 拓展 |
| Milly | 10% | 品牌/视觉 |

**Vesting：** 4 年 vest，1 年 cliff，加速条款（Double-Trigger：收购 + 解雇）
**Option Pool：** 留 10% 给 future hires

**Owner：** Jiaming
**截止：** Week 0 Day 5

**注意：** 上述比例是"建议稿"，最终以 5 人协商签字为准。Z 有权在协商中提出修改。

### 2.3 Prum 启动 10 家 Williamsburg Coffee+ 对话

**目的：** Pilot 漏斗起点（目标：10 对话 → 5 LOI → 3 签约）
**名单（shortlist，见 08_GTM_BEACHHEAD.md）：**
Devoción / Sey Coffee / Partners / Blue Bottle / Toby's Estate / Variety / Devoción Wythe / Gertie / Café Mogador / Brooklyn Roasting

**方法：** 冷邮 + 线下堵门，7 天内走完 10 家
**Owner：** Prum
**截止：** Week 0 Day 7

---

## 3. 融资路径（v5.1 认定版）

### 3.1 路径总览

| 轮次 | 金额 | Cap | 里程碑触发 | 时间窗口 |
|---|---|---|---|---|
| **Pre-Seed** | $100-200K | $5-8M | v5.1 locked + 3 LOI + team equity 签字 | 2026-04 → 2026-05 |
| **YC Batch** | $500K（标准 offer） | — | Pre-Seed 完成 + pilot 6 签约 + AI 验证 ≥ 85% | YC W26 申请（2026-05-25 提交） |
| **Demo Day** | $2-4M | $15-25M | 12 签约 / 150 verified / $8K MRR / SLR ≥ 12 | 2026-08 - 09 |
| **Seed Ext** | $5-8M | $30-50M | M6: 2 neighborhood + $50K MRR + SLR ≥ 18 | 2026-12 |
| **Series A** | $15-25M | $80-140M | M12: 5 neighborhood + $300K MRR + SLR ≥ 25 + LTV/CAC 稳定 12+ | 2027-06 |

### 3.2 Pre-Seed 目标用途（$100-200K）

| 项 | 分配 | 备注 |
|---|---|---|
| 运营 runway（5 人最低生活 6 个月） | $40K | 每月 $6,750 基础（见 09_90_DAY_EXECUTION.md） |
| Pilot 免费客户 margin | $15K | 10 家 × 平均 pilot cost $1,500 |
| 工具栈（Vercel / Supabase Pro / Anthropic API / Clerky） | $12K | 前 6 个月 |
| Creator 初始激励（Seed tier 顶流 + Pilot 补贴） | $20K | Lucy 调度 |
| Legal / 合规（公司注册 + 合约模板 + FTC 咨询） | $8K | 一次性 |
| 营销物料 + Portal 基础运营 | $5K | Milly |
| 预留（工程意外 + 合规意外） | $10-100K | 视到账金额 |

---

## 4. 关键叙事（投资人对话用）

### 4.1 15 秒电梯

> "Push is the Customer Acquisition Engine for local Coffee+. Merchants tell us how many customers they need; our AI matches creators, triple-checks every walk-in, and they pay only for delivered customers. We're building Vertical AI for Local Commerce."

### 4.2 1 分钟版本

> "Local coffee shops have a problem: they can't afford Google Ads, and Instagram promos don't convert. We built the Customer Acquisition Engine — merchants pay per AI-verified customer. Three-layer verification in 8 seconds: QR scan, Claude Vision receipt OCR, geo-match within 200 meters. Every verification trains ConversionOracle, our walk-in prediction model — that's the moat, not the AI verification itself. LTV $6,579 against CAC $420, 15.7× base. We're in Williamsburg Coffee+, 60-day pilot, 3 LOIs signed, targeting 12 paying merchants and $8K MRR by Month-3."

### 4.3 核心差异化（vs 同类）

| 同类 | 他们做的 | 我们不同 |
|---|---|---|
| Aspire / GRIN (influencer SaaS) | 软件 + 自助 match | 我们 operate AI + verify walk-in |
| TikTok Spark Ads | 线上曝光 | 我们交付线下 walk-in |
| Yelp / Google Ads | 未归因曝光 | 我们按 verified customer 计费 |
| 本地广告代理 | 人工 + 慢 + 贵 | 我们 AI 驱动 + 24h SLA + per-customer |

### 4.4 Moat 三层叙事（见 04_MOAT_CONVERSIONORACLE.md）

> "AI verification is a feature, not a moat — anyone can call Claude Vision. The moat is **ConversionOracle**, a walk-in ground-truth model trained only on verified labels. Plus **Creator Productivity Lock** via SCOR: supply density, conversion-aware matching, ops leverage, reputation portability. Competitors can copy the verification flow in 4 weeks. They can't copy our data or our creator lock-in."

---

## 5. YC 申请问答（逐字准备）

### 5.1 "What does your company do?" (一句)

> Push is the Customer Acquisition Engine for local Coffee+ shops. Merchants pay only for AI-verified walk-in customers.

### 5.2 "How did you start working on this idea?" (动因)

> Williamsburg has 200+ Coffee+ operators. They all say the same thing: "I can't justify Google Ads. Instagram promos don't bring people in the door." We realized the bottleneck isn't awareness — it's verified attribution. We built the triple-check (QR + Claude Vision + geo-match) and created outcome-based pricing.

### 5.3 "What's your unfair advantage?" (moat)

> ConversionOracle — we train a walk-in prediction model on data nobody else has (verified labels from our own 3-layer verification). The second moat is creator productivity: 5.2 campaigns per creator per month on Push vs 1.8 on Aspire. Creators can't leave without a 65% earnings drop.

### 5.4 "Why now?" (时机)

> Three things converged: (1) Claude Vision hit production-grade receipt OCR accuracy this year. (2) FTC disclosure enforcement is tightening — DisclosureBot becomes a must-have. (3) Local merchants have been squeezed post-2024 and are hungry for outcome-based advertising. Vertical AI for local commerce is now inevitable; first team to own the walk-in data wins.

### 5.5 "How do you make money?" (收入)

> Per-vertical per-customer ($15-85) + Retention Add-on ($8-24). Coffee+ merchants pay $25 per first visit, $8/6/4 for repeats. LTV $6,579 over 12 months at 28% repeat rate. Minimum $500/mo after Pilot. Retainer add-on on top for high-volume Operator and Neighborhood plans.

### 5.6 "What's the biggest risk?" (风险 — 主动暴露）

> Three risks:
> 1. **Cold-start cost per neighborhood is $4,200** — but this is also the moat. We've started in Williamsburg; competitors haven't.
> 2. **Creator supply density** — we need 30 active creators per neighborhood. Lucy has 120+ NYC contacts; Week 0 target is 15.
> 3. **FTC disclosure changes** — we've pre-invested in DisclosureBot. Risk is competitor copy; but our 90-day compliance rate is a creator quality signal competitors can't fake.

### 5.7 "Who are the users and how do you acquire them?" (漏斗)

> Two-sided:
> - **Merchants:** Williamsburg Coffee+ operators. Prum does street BD. Target: 10 conversations per week, 5 LOI conversion.
> - **Creators:** Local 10K-50K follower Instagram / TikTok. Lucy's network + referral program. 120+ NYC contacts, target 30 active in Williamsburg by M3.

### 5.8 "Why this team?" (人)

> - **Jiaming (CEO):** Product + strategy. Previously [insert 背景].
> - **Z (CTO):** Full-stack engineer, built the 3-layer verification and ConversionOracle pipeline.
> - **Lucy:** 120+ NYC creator network, runs the creator side end-to-end.
> - **Prum:** BD, Williamsburg resident, cold-called 30 shops in 2 weeks pre-LOI.
> - **Milly:** Brand + Portal, shipped the v5.1 visual system.

### 5.9 "How will you use YC funding?" (资金用途)

> $500K YC + Demo Day raise will fund:
> 1. Expand to 2 more neighborhoods (Bushwick + East Village) — validates Neighborhood Playbook
> 2. Train ConversionOracle v2 on 10K+ verified labels (cross-neighborhood, cross-vertical)
> 3. First ops hire (M2) to unlock SLR > 18
> 4. 6-month runway through Seed Extension

### 5.10 "If YC invests, what do you spend first?" (第一笔钱花哪)

> Ops hire (M2) and ConversionOracle v2 training data. The 5 founders don't scale — we hire the 6th person when SLR hits 12. That's the north-star play.

### 5.11 "3-year vision" (3 年)

> 25 neighborhoods, $5M ARR, SLR ≥ 30. At that point, Push is the infrastructure layer for any local merchant wanting outcome-based customer acquisition. Vertical AI for Local Commerce becomes a recognized category; we own the data.

---

## 6. Founder 职责矩阵

| 领域 | Primary | Secondary | Escalate to |
|---|---|---|---|
| 产品愿景 | Jiaming | Z | — |
| 工程架构 | Z | Jiaming | 外部顾问 |
| Creator 网络 | Lucy | Milly | Jiaming |
| Merchant BD | Prum | Jiaming | 外部顾问 |
| 品牌/视觉 | Milly | Jiaming | — |
| 融资 | Jiaming | — | 顾问 |
| 合规 | Lucy + Z | Jiaming | 外部律师 |
| 数据/BI | Z | Jiaming | — |
| 人 hire | Jiaming | Z | — |

**Escalation 规则：**
- Primary 决策；Secondary 审阅；5 人之中 2 人反对 → 加 24h 讨论；仍反对 → Jiaming 裁决（创始人最终决策权）

---

## 7. 薪酬与 runway

### 7.1 前 6 个月（Pre-Seed 期）

5 人"最低生活补贴"：每人 **$1,350/mo**（总 $6,750/mo × 6 = $40,500）

适用条件：
- 全职 commit（每周 ≥ 50 小时）
- Equity 作为主要回报

### 7.2 YC 进入后（+$500K）

5 人 "living wage"：$3,500/mo × 5 = $17,500/mo
10 个月 runway = $175K
剩 $325K 用于 ops hire + 产品 + market

### 7.3 Demo Day 后（$2-4M）

Hire 6-10 人（2 个 ops、1 个 growth、1 个 data、2 个工程）
Founder 上调至 market-competitive（最低 $80K base，视 Seed Ext cap）

---

## 8. Board 与治理

### 8.1 Pre-Seed 阶段

- **董事会：** 5 founder（每人 1 票） + 1 观察员席位（Pre-Seed 领投人）
- **季度会议：** 每季度末 + 任何融资事件
- **决议门槛：** 日常 majority；equity/董事/解雇 supermajority 4/5

### 8.2 YC / Demo Day 阶段

- 加入 1 投资人董事（通常 lead investor）
- 5 founder 中 Jiaming + Z 任 director，其他 3 人保留 equity 但不占董事席
- Option Pool 10% 建立

### 8.3 Series A 阶段

- 标准 5 人董事会：2 founder + 2 investor + 1 independent
- CEO 保留 60% 日常运营决策权；strategic pivot 需 board 4/5

---

## 9. Advisor 与网络（建议）

**Week 0-M2 需要接触的类型：**

| 类型 | 人选方向 | 交换 |
|---|---|---|
| Local commerce advisor | Yelp / OpenTable / Toast 早期员工 | 0.25% equity / 4yr vest |
| Vertical AI advisor | 已上市垂直 SaaS 的 founder（Ramp / Samsara） | 0.25% |
| Creator economy advisor | TikTok Creator Fund / Patreon / Substack 前高管 | 0.1-0.25% |
| FTC / 合规律师 | 熟 influencer 合规的律师（小时费 + 小 equity） | hourly + 0.05% |

**Option Pool 分 2% 给前 4-6 位 advisor，每人 0.1-0.25%。**

---

## 10. 融资时间线（文字化）

```
2026-04  v5.1 lock → team alignment → Pre-Seed 启动（$100-200K）
2026-05  YC W26 申请提交（5/25 截止）
2026-06  YC 面试 + Pre-Seed 到账 + Pilot 签约 6 家
2026-07  YC Accept → Batch 入营
2026-08-09  Demo Day（$2-4M @ $15-25M cap）— 到达 12 签约 / $8K MRR
2026-12  Seed Ext（$5-8M @ $30-50M）— 到达 M6 2 neighborhood + $50K MRR
2027-06  Series A（$15-25M @ $80-140M）— 到达 M12 5 neighborhood + $300K MRR + SLR ≥ 25
```

---

## 11. 核心财务假设（投资人可能追问）

| 假设 | 数值 | 敏感度 |
|---|---|---|
| Coffee+ AOV | $8-20 | 低（本地市场稳定） |
| Repeat 率 | 28% | 中（v5.1 base，stretch 35%） |
| Creator 留存（T1-T3 月留存） | 55% | 中 |
| CAC（per neighborhood + 创作者激励） | $420 | 中 |
| LTV（12 个月） | $6,579 | 中 |
| LTV/CAC | 15.7×（base）/ 10.4×（stressed）/ 7×（极端） | 高 |
| SLR 目标 | M3 ≥ 12 / M6 ≥ 18 / M12 ≥ 25 | 高 |
| Payback 月数 | 3.85 | 中 |

Stressed 场景怎么做：Repeat 降到 20%、Creator 留存降到 40%、CAC 上到 $620。算完 LTV/CAC ≈ 10.4×，仍健康。

---

## 12. 和 Z 的第一次 founder sync（议程建议）

**时长：** 3 小时
**地点：** 线下 + 白板

**Agenda：**
1. Z 复述"我们是做什么的"（15s + 1min）→ 过口径
2. Equity agreement 条款逐条确认（重点：vesting、cliff、加速）
3. Z 的"第一周审计清单"（见 [13_KNOWN_ISSUES_TECHDEBT.md](./13_KNOWN_ISSUES_TECHDEBT.md) §8）
4. YC 申请 Q&A 过一遍（11 题，Z 至少能复述 5 题）
5. 每周 cadence 确认（Mon standup / Tue-Thu sync / Fri KPI）
6. 第一个月 engineering roadmap 对齐（P0.1 / P0.2 / P0.3 → P1.1）
7. 意见分歧点：Z 有什么地方不同意 Jiaming 的战略，**现在说**

**Commitment：** 结束前，5 个人各签 1 页 "I commit to v5.1" 白纸声明（仪式，但有效）。

---

**下一份：** [15_OPEN_QUESTIONS_AND_DECISIONS.md](./15_OPEN_QUESTIONS_AND_DECISIONS.md) — 待决议清单、决策 owner、截止日期
