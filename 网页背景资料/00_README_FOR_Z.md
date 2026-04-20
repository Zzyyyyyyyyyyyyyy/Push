# Z — Push 项目核心交接包

**From:** Jiaming
**Date:** 2026-04-18
**Version:** v5.1 Strategic Hardening (locked 2026-04-19)
**Package scope:** 战略 / 产品 / 代码 / 设计 / GTM / 融资 — full-stack handoff

---

## 为什么有这个包

你是团队能力最强的人，也是 code + AI pipeline 的 bus factor = 1 风险点。
这个包把我脑子里 + 三个 repo 里散落的内容做一次彻底的 snapshot，让你在任何时间节点都能独立推进 Push，不需要再追问我「上下文是什么」。

三个原则：
1. **精确 > 漂亮** — 所有价格、百分比、路径、commit hash 都可 grep、可验证
2. **v5.1 是权威** — 任何和 v5.0 / v4 矛盾的地方，以 v5.1 为准
3. **英文术语不翻译** — `ConversionOracle™` / `SLR` / `Coffee+` / `DisclosureBot` 是品牌词汇，对外必须原样用

---

## 阅读顺序（Z 第一周建议）

**Day 1 — 战略根基（1.5 小时）**
1. `01_QUICK_REFERENCE.md` — 一页速查，打印贴桌面
2. `02_STRATEGY_v5_1.md` — v5.0 → v5.1 怎么变的，为什么
3. `03_UNIT_ECONOMICS_AND_PRICING.md` — $15-85 按品类分级 + LTV/CAC 15.7x

**Day 2 — 产品核心（2 小时）**
4. `04_MOAT_CONVERSIONORACLE.md` — 真 moat 在哪，为什么 AI 验证只是 feature
5. `05_CREATOR_SYSTEM.md` — 6-tier + Two-Segment 分水岭
6. `06_ATTRIBUTION_VERIFICATION.md` — 三层验证 + ConversionOracle 训练
7. `07_CAMPAIGN_LIFECYCLE.md` — 6-phase 工作流 + SLA

**Day 3 — GTM + 执行（1.5 小时）**
8. `08_GTM_BEACHHEAD.md` — Williamsburg Coffee+ 60 天打透
9. `09_90_DAY_EXECUTION.md` — Week 0 三件硬启动 + 12 周表

**Day 4 — 代码 / 设计（3 小时）**
10. `10_PRODUCT_ARCHITECTURE.md` — Next.js 16 + Supabase + 66 API endpoints
11. `11_DESIGN_SYSTEM.md` — v5.1 6 色 + tier identity + animation tokens
12. `12_BRAND_VOICE.md` — 禁用词/必用词/tone

**Day 5 — 漏洞 + 决策（1 小时）**
13. `13_KNOWN_ISSUES_TECHDEBT.md` — 三个 repo 割裂 + 100+ TODO
14. `14_TEAM_FUNDING_NARRATIVE.md` — 5 人分工 + 融资路径 + 10 个 YC 尽调问答
15. `15_OPEN_QUESTIONS_AND_DECISIONS.md` — 我还没想清楚 / 等你拍板的 17 件事

---

## 文件索引（16 份）

| # | 文件 | 主题 | 字数/估读 |
|---|---|---|---|
| 00 | README_FOR_Z | 这份文件，导读 | 5 min |
| 01 | QUICK_REFERENCE | 数字/术语/路径一页速查 | 5 min |
| 02 | STRATEGY_v5_1 | v5.1 战略全景 | 25 min |
| 03 | UNIT_ECONOMICS_AND_PRICING | 定价 + 单位经济 + Pilot Economics | 20 min |
| 04 | MOAT_CONVERSIONORACLE | 双层 moat 数据+行为锁 | 20 min |
| 05 | CREATOR_SYSTEM | 6-tier + Two-Segment + Push Score | 25 min |
| 06 | ATTRIBUTION_VERIFICATION | QR + Vision + Geo + 反欺诈 | 20 min |
| 07 | CAMPAIGN_LIFECYCLE | 6-phase + SLA + state machine | 15 min |
| 08 | GTM_BEACHHEAD | Williamsburg Coffee+ cold-start | 15 min |
| 09 | 90_DAY_EXECUTION | Week 0 + 12 周 milestone | 20 min |
| 10 | PRODUCT_ARCHITECTURE | 代码库 + 数据模型 + API + middleware | 35 min |
| 11 | DESIGN_SYSTEM | tokens + 组件 + 动画 + 版本 diff | 25 min |
| 12 | BRAND_VOICE | 必用/禁用词 + tone + copy 模板 | 15 min |
| 13 | KNOWN_ISSUES_TECHDEBT | bugs + debt + repo 割裂 delta | 20 min |
| 14 | TEAM_FUNDING_NARRATIVE | 5 人分工 + 融资 + YC 问答 | 20 min |
| 15 | OPEN_QUESTIONS_AND_DECISIONS | 未拍板的 17 件事 | 15 min |

**总读时：~5 小时。** 建议 Day 1-5 分天读，每天读完标一次是否理解。

---

## 权威文档优先级（冲突时后者覆盖前者）

1. `/mnt/Push/.claude/UPDATE_INSTRUCTIONS_v5.md` — v5.0 基础
2. `/mnt/Push/.claude/UPDATE_INSTRUCTIONS_v5_1.md` — **v5.1 战略权威**
3. `/mnt/Push/.claude/CLAUDE_CODE_V5_1_INSTRUCTIONS.md` — **工程执行手册**
4. `/mnt/Push/Design.md` — **设计系统权威**
5. `/mnt/Push/CLAUDE.md` — Next.js repo 工作规则
6. `/mnt/.auto-memory/push_v5_1_execution_plan.md` — 90 天行动计划
7. 本 Z-Handoff 包 — 对上述文档的结构化重组与浓缩

如果本 Handoff 包和 1-6 任一权威文档冲突，**以权威文档为准**，并回来告诉我修正。

---

## Z 的特殊职责（团队已定）

| 领域 | Z | 协作 |
|---|---|---|
| **AI pipeline** | 主导 | ML Advisor（待招，W1-2 启动 LinkedIn outreach） |
| **Next.js codebase** | 主导 | Jiaming 做 product 决策 |
| **ConversionOracle 训练** | 主导 | 外部 ML advisor 顾问 |
| **DisclosureBot** | 主导 | 外部合规律师按小时 |
| **数据库 schema** | 主导 | Supabase RLS + migration |
| **code review** | 主审 | Jiaming secondary |

**你是 bus factor = 1 —** 所有代码 + AI 部分都必须有至少一个 doc / 视频 / writeup 让 Jiaming 在 48 小时内能接。这是 v5.1 风险寄存器第 8 条。

---

## 禁区提醒（三条红线）

1. **不要扩展到第二个 neighborhood**（Williamsburg 60 天做透前）
2. **不要做非 60-day Pilot 必需的 feature**（你只做 AI 验证 + DisclosureBot + 三层验证）
3. **不要在 Pre-Seed 关闭前雇全职员工**（ML Advisor = 股权；legal = 按小时）

违反任一 = 资金烧死。详见 `09_90_DAY_EXECUTION.md` §5。

---

## Week 0 三件硬启动（本周内）

- [ ] **60 分钟 v5.1 alignment 会议** — 5 人全到，过三条核心变化
- [ ] **Founder equity 签字** — 4 年 vest + 1 年 cliff + reverse vesting（Clerky $300）
- [ ] **Prum 启动 10 家 Williamsburg Coffee+ 店主对话** → 5 家 Pre-Pilot LOI

**这三件事都没做完，Week 1 的 AI MVP 也别开动。** 前 2 周的 code 会因为话术/定位没对齐而浪费重写。

---

## 有问题找谁

| 问题域 | 默认人 |
|---|---|
| 战略 / 定位 / YC | Jiaming |
| AI / DB / code | Z（本人决策） |
| Creator 招募 / influencer 关系 | Lucy |
| 商家 BD / Coffee+ 对话 | Prum |
| 素材 / 助手 / 运营支持 | Milly |
| ConversionOracle ML 方法 | ML Advisor（W1-2 启动招募）|
| 合规 / FTC / 合同 | 外部律师（按小时）|

---

**下一步：** 打开 `01_QUICK_REFERENCE.md`。所有数字和术语都在那一页。
