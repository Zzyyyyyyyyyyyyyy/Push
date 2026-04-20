# Push v5.1 Strategy — 战略全景

**Authority:** `/mnt/Push/.claude/UPDATE_INSTRUCTIONS_v5_1.md`
**Lock date:** 2026-04-19

---

## 0. 为什么做 v5.1 —— 动机

v5.0 把 Push 从 marketplace 重定位为 "AI-Powered Customer Acquisition Agency"，踩中了 YC 2026 Spring RFS #5（AI-Powered Agencies）。

但 YC partner mock review + 投资人尽调暴露了 10 个结构性漏洞，这些漏洞不解决，我们连 YC 面试都过不去。v5.1 就是针对这 10 个漏洞的**硬化层**。

**v5.0 → v5.1 核心差异：定位词、beachhead、moat、creator 经济全变，但 outcome-based 底层没变。**

---

## 1. 定位重塑 — 去 "Agency" 化

### 旧（v5.0）

> "Push is an AI-Powered Customer Acquisition Agency."

**问题：** VC 词汇里 "agency" = 人力驱动、线性扩张、不复合。一出现就砍尽调节奏。

### 新（v5.1，对外唯一说法）

> "Push is **Vertical AI for Local Commerce** — a **Customer Acquisition Engine** that delivers AI-verified customers to SMBs on outcome-aligned pricing."

- **Category（分类）：** Vertical AI for Local Commerce
- **Product name（产品名）：** Customer Acquisition Engine

### 投资人 pitch 话术

> "我们的外壳看起来像 outcome-aligned service，是因为 SMB 买家信这种 deal。底层是软件：Software Leverage Ratio 今天 8，M12 目标 25 — 传统 influencer agency 是 3-5。我们是按结果计费的软件，不是 agency。"

### 硬执行（W1 结束前）

- Pitch deck、landing page、YC 申请：grep `agency` = 0
- 替换词库：`Engine` / `Vertical AI` / `network` / `infrastructure`

---

## 2. 北极星切换 — SLR 取代 GMV / MRR

**Software Leverage Ratio (SLR) = active campaigns ÷ ops FTE**

| 时间 | 目标 |
|---|---|
| M3 | ≥ 8 |
| M6 | ≥ 12 |
| **M12** | **≥ 25** |
| M24 | ≥ 50 |

**为什么 SLR？** 它直接回答 "agency 不 scale" 的质疑。每个数字都有对比锚（3-5）。GMV/MRR 不会告诉投资人 Push 是不是软件，SLR 会。

**执行规则：** SLR 连续 30 天低于阶段目标 → 创始人级复盘，哪一层（ConversionOracle / DisclosureBot / 人工 review）在漏。

---

## 3. Beachhead 升级 — Pure Coffee → Coffee+

### v5.0 问题（由 v5.1 §2 Problem 2 记录）

> "AOV $5–7 的纯咖啡，$40/customer 需要 12–15 次复购才回本。SMB 咖啡 50%+ 年 churn。单位经济扛不住。"

### v5.1 修复

**Beachhead = Williamsburg Coffee+**（specialty coffee + bakery / brunch items）

| 维度 | 纯咖啡 | **Coffee+** |
|---|---|---|
| AOV | $6 | **$14** |
| Push per-customer | $15 | **$25** |
| 回本可见度 | 3 次访问 | **2 次访问** |
| 可寻址 Williamsburg | ~120 | **~200** |
| 内容友好度 | 黑咖啡难拍 | **拿铁花 + pastry 上镜** |
| 选择原因 | — | ① 独立店店主决策 ② 店主普遍有 Instagram 账号 ③ AOV 够打 |

### 为什么选 Williamsburg

- Specialty coffee 密度高（全美最密集之一）
- Local Gen-Z creator 密度高（对位匹配）
- v5.0 启动期已在此，有 playbook 雏形
- 60 天可以饱和，不会摊薄注意力

### 硬边界

**60 天内不碰第二个 neighborhood**。Nolita / Brooklyn Heights / LES 仅 W9-10 做 scoping，不做执行。

---

## 4. 定价模型重构（见 `03_UNIT_ECONOMICS_AND_PRICING.md` 深读）

### 废弃模型

- ❌ $19.99/mo subscription（v4）
- ❌ $40 flat per customer（v4.5 → v5.0 过渡期）
- ❌ "Performance-Based" 品牌话术

### v5.1 三段模型

1. **Pilot $0**（Williamsburg Coffee+ only，首 10 AI-verified customers 免费，60 天自动 flip）
2. **Operator** = `max($500/mo, Σ(per-vertical × customers) + Σ(retention add-on))`
3. **Neighborhood** = $8-12K launch package（5+ 门店 or Push 内部扩张）

### 按品类分级 $15-85

| Vertical | AOV | Per-customer |
|---|---|---|
| Pure coffee | $6 | $15 |
| **Coffee+ / brunch** | **$14** | **$25** |
| Specialty dessert | $11 | $22 |
| Boutique fitness | $55 | $60 |
| Beauty service | $80 | $85 |

**铁律：** `Push per-customer ≤ merchant single-visit gross margin × 2`

### Retention Add-on（v5.1 新增）

Visit-2 / Visit-3 / Loyalty opt-in 各自单独计费。Coffee+ 是 $8 / $6 / $4。这一层把 "churned merchant = LTV 死" 的风险转化为 "retention 上来就多收钱"。

---

## 5. Moat 重塑 — AI 验证只是 feature

### v5.0 宣称（会被打脸）

> "AI verification + 5,000-campaign data = moat"

**问题：** AI 验证是任何对手 6 个月内可以复制的 feature。5,000 campaigns 量级对 FAANG 零威慑。

### v5.1 双层 moat（见 `04_MOAT_CONVERSIONORACLE.md` 深读）

**Layer 1 — ConversionOracle™（数据护城河）**

每次 ConversionOracle-verified 的顾客都生成一条训练数据：

```
Features: (creator_profile, content_style, timestamp,
          merchant_category, neighborhood, offer, weather, time-of-day)
Label: walk_in = 1 (verified) / customer_LTV = $X
```

这套 **walk-in ground truth** 是 Meta / Google / TikTok 都没有的。他们只有 "click" / "view"，我们有"实到店"。

**训练飞轮：**

| 阶段 | Events | 模型 | 准确度 |
|---|---|---|---|
| Day 1-60 | 500-1K | Cold-start Claude API + heuristics | 启发式 |
| Month 3-6 | 1K-5K | ConversionOracle v1 fine-tune | ±25% walk-in |
| Month 6-12 | 10K-25K | v2 walk-in + LTV prediction | ±15% walk-in |
| Month 12-24 | 50K-200K | v3 cohort-specific | ±10% walk-in |

**四层结构护城：**
1. 数据独占 — walk-in ground truth
2. Cold-start 壁垒 — 新玩家需 1K+ verified events 才有 v1，等于 6-12 个月前置窗口
3. 长尾优势 — nano/micro creator 稠密度打大厂
4. 跨 neighborhood transfer — 10 neighborhoods 后 transfer learning 加速扩张

**Layer 2 — Creator Productivity Lock（行为护城）**

CreatorGPT（brief-writer + virality predictor + DisclosureBot + 48h payout）嵌入 creator 日常。离开 Push = $/hour 降 40-60%。

**SCOR 框架量化 lock：**

| 维度 | 量化 |
|---|---|
| **S**upply density | 50+ merchants/neighborhood ⇒ 每月 3-8 campaigns vs Aspire 0.5-2 |
| **C**onversion-aware matching | ConversionOracle 预测 → 2-3× 高 $/hour |
| **O**perations leverage | CreatorGPT 节省 70% 运营时间 |
| **R**eputation portability | Tier 外显，但没 ConversionOracle context 没意义 |

### vs 对手进入

Meta / Google 做这个需要三样：offline walk-in ground truth、local micro-creator supply、SMB 直销动作。他们一个都没有。最可能路径 = 收购（Aspire $240M、Captiv8 $180M 有先例）。Push 的目标是 **$30M+ ARR 前触发战略收购** — 给个 5x+ 底价。

---

## 6. DisclosureBot — FTC 合规变 feature

### 问题（v5.1 §2 Problem 10）

Fohr / Aspire / Grin 依赖 creator 自报 `#ad`。这是运气式合规，FTC 监管升级一到就炸。

### v5.1 架构

```
Creator drafts post
  → Push CreatorGPT pre-screen
    ├─ 缺 #ad/#sponsored/#paidpartnership → Block + revision prompt
    ├─ 披露位置太低 → Warn + reposition
    ├─ 多平台差异（IG/TikTok/YT）→ Auto-rewrite
    └─ 通过 → Approve & timestamp audit log
```

**硬合约条款：** 绕过 DisclosureBot = 没收报酬 + tier 降级 + 二犯 ban。

### 审计 cadence

| 频率 | 动作 | Owner |
|---|---|---|
| 每周 | 10% 随机抽样复查 | AI pipeline |
| 每月 | Flagged / borderline 人工复查 | Ops + 创始人 |
| 每季 | 1% 全量抽样 + 文件导出 | 外部律师 |
| 每年 | 第三方合规审计 | Counsel |

### 风险储备

- Y1：$25K legal reserve
- M6 起：$1M E&O insurance（Hiscox / Chubb）
- 商家 indemnity：每起事件最高 $10K（$5K 保险 + $5K Push cap）

### 投资人定位

> "Fohr/Aspire/Grin 靠 creator 自报，FTC 查就炸。Push 在平台层拦截 = 架构上唯一合规的 creator 平台。企业商家采购为这一点买单。"

---

## 7. Two-Segment Creator Economics（见 `05_CREATOR_SYSTEM.md` 深读）

### 问题（v5.0）

T5/T6 顶级 creator 在纯 per-customer 模型下月收 ~$1K，干不过品牌 deal，留不下来。

### v5.1 分割

**Segment A — T1-T3：per-customer 不变**

| Tier | Coffee+ /customer | 月典型 |
|---|---|---|
| Seed | $20 | $150-400 |
| Explorer | $25 | $300-600 |
| Operator | $35 + 3% commission | $600-1,500 |

**Segment B — T4-T6：retainer + 提成 + rev-share + equity**

| Tier | Retainer | Perf /customer | Rev-share | Equity | 月典型 |
|---|---|---|---|---|---|
| Proven | $800 | $25 | — | — | $1,500-2,000 |
| Closer | $1,800 | $40 | 15% (12-mo, $500/mo cap) | 0.02% (4y vest+1y cliff) | $3,000 |
| Partner | $3,500 | $60 | 20% | 0.05-0.2% | $5,000+ |

**关键：** equity 只到 T4-T6，不往 T1-T3 下沉 — 破坏进阶阶梯。
**DisclosureBot 合规率 ≥98%（90天滚动）是 equity 资格门槛。**

---

## 8. 10 个 YC/VC 尽调漏洞 → v5.1 修复对照

| # | 问题 | v5.1 答案（量化） |
|---|---|---|
| 1 | Agency 不 scale | SLR 今天 8 / M12 25 vs agency 3-5。outcome 定价的软件。 |
| 2 | Coffee AOV 太低 | Coffee+ (AOV $8-20) 不是 pure coffee ($6)。$25/customer 商家 2 次访问回本。 |
| 3 | SMB churn 50% 破 LTV | Base 50% retention → LTV/CAC 15.7×。Stress 30% 仍 10.4×。 |
| 4 | AI 验证是 feature 不是 moat | 承认。Moat = ConversionOracle（walk-in 独占标签）+ Creator Productivity Lock（40-60% $/hour 切换成本）。 |
| 5 | Creator 分层不可强制 | Tier label 是信号不是 moat。真 lock = SCOR。 |
| 6 | $40/customer 不可持续 | 改按品类分级 $15-85 + Retention Add-on。铁律：≤ 商家单次 GM × 2。 |
| 7 | 无 traction | 60/90 天硬承诺：5 → 12 → 15+ merchants；$2.5K → $8K → $15K MRR。没达成不投 YC。 |
| 8 | 团队没 ML 底 | ML Advisor（ex-Scale/Anthropic/HF，0.5-1.5% equity，6 周 ramp）+ M9 senior ML hire。 |
| 9 | Pilot 补贴 = 变相 CAC | 量化：$3,200/neighborhood，60% Pilot-to-Paid，6-mo $9,968 GM/cohort，3.85 mo payback。 |
| 10 | FTC 罚款风险 | DisclosureBot 平台级 AI 预筛 + 季度审计 + $1M E&O + $25K Y1 reserve。 |

---

## 9. 风险寄存器 Top-10（v5.1 §7）

| 风险 | 概率 | 影响 | 缓解 |
|---|---|---|---|
| AI 验证准确度 M2 < 80% | Medium | High | 20% 人工 fallback + Opus escalation + 周 dashboard |
| Williamsburg Pilot-to-Paid < 50% | Medium | Critical | Pre-Pilot LOI 锁定价 |
| T4-T6 creator M3→M6 churn > 40% | Medium | Medium | Retainer + rev-share + equity 捆绑 |
| Y1 FTC 查询 | Low | High | DisclosureBot + 审计 + $1M E&O + $25K reserve |
| Google/Meta M12-18 入场 | Medium | Critical | 冲到 $30M+ ARR 锁 5× 收购底价 |
| 联创冲突 / 1 人退出 | Medium | High | 4y vest + 1y cliff + reverse vest + Pre-Seed 前签 |
| Pilot 补贴超 $4,200 | Medium | Medium | Opex 硬顶 + 第 5 个 Pilot auto-pause |
| **Z bus factor = 1** | **High** | **Critical** | **ML Advisor M2 / senior ML M9 / code doc SOP Day-1** |
| ConversionOracle M6 A/B lift < 15% | Medium | High | A/B 承诺；失败 → moat 改 ops leverage |
| Q1 冬季季节性掉 | High | Medium | Loyalty 组合 + 定价 flex + M12 Fitness 反季节 |

---

## 10. 融资节奏（见 `14_TEAM_FUNDING_NARRATIVE.md` 深读）

| 轮 | 时间 | Raise | 估值 | 触发 | 稀释 |
|---|---|---|---|---|---|
| Pre-Seed F&F | Apr-Jul 2026 | $100-200K | $5-8M cap SAFE | Williamsburg Pilot live + AI MVP | 2-4% |
| YC Standard | 录取 | $500K | $1.7M + MFN | YC 录取 | ~7% 累计 |
| Demo Day | +1-3mo | $2-4M | $15-25M cap SAFE | 90-day milestone + $15K MRR + AI ≥90% + DisclosureBot + SLR ≥18 | 12-20% |
| Seed Ext / Pre-A | +12-18mo | $5-8M | $30-50M post | $2-4M ARR + 5 neighborhoods + LTV/CAC>5 + Oracle v2 + 第二 vertical | 15-22% |
| Series A | +24-36mo | $15-25M | $80-140M post | $10-18M ARR + 4 verticals + SLR ≥25 + 15 metros | 17-20% |

**硬规则：**
1. Pre-YC 最多 $200K（cap 天花板）
2. $30K+ MRR 前不走 priced round
3. 60/90 天 milestone = deck slide #5
4. YC 视频仅 Z + Jiaming 出镜

---

## 11. Skills 架构（知识存哪）

所有领域知识存 `.claude/skills/`，按需加载：

| Skill | 域 |
|---|---|
| `push-hub` | 主路由器 + 速查 |
| `push-strategy` | 定位 / moat / 竞争 |
| `push-creator` | 6-tier + Two-Segment + 评分 |
| `push-pricing` | 按品类分级 + 单位经济 |
| `push-attribution` | QR / 验证 / 反欺诈 |
| `push-campaign` | Campaign 工作流 + SLA |
| `push-gtm` | 12 周冷启动 + 扩张 |
| `push-metrics` | KPI / SLR / dashboard |
| `push-website` | 品牌视觉规范 |
| `push-brand-voice` | 品牌声音 / copy 模板 |
| `push-ui-template` | 页面结构 / 组件库 |

**入口：** 每次任务先读 `push-hub/SKILL.md` 路由。

---

## 核心 invariants（不变量）

**无论 v5.1 后续再怎么迭代，以下永远为真：**

1. 付费单位 = **AI-verified customer**（不是 visit / click / impression）
2. 铁律：`Push price ≤ merchant single-visit GM × 2`
3. 北极星 = **SLR**
4. 三层验证：**QR + Claude Vision + geo-match**
5. 合规 = **DisclosureBot 平台级拦截**，不是 creator 自报
6. Beachhead = **Williamsburg Coffee+ 60 天做透**，不跳区
7. Pre-Seed 前不雇全职员工
8. 60/90 天 milestone 未达 = **YC 申请暂停**

---

**下一篇：** `03_UNIT_ECONOMICS_AND_PRICING.md` — 按品类分级定价 + LTV/CAC + Pilot Economics 细拆。
