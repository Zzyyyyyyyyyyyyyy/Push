# 13 — 已知问题 · 仓库差异 · 技术债

**受众：** Z（接手工程 + 判定哪些先修、哪些先搁置）
**权威更新日期：** 2026-04-18
**原则：** 先修 P0（阻碍 Week 0/Pilot 启动），再补 P1（v5.1 对齐），P2/P3 放 backlog

---

## 1. 三仓库现状与差异（必看）

Push 当前有 3 个独立仓库，设计系统和定位在 v5.1 已分叉，短期**只把 `/mnt/Push` 当权威**。

| 仓库 | 路径 | 角色 | v5.1 对齐度 | 是否活跃 |
|---|---|---|---|---|
| **Push Main** | `/mnt/Push/` | 主产品（merchant + creator + marketing + admin） | ✅ 权威（2026-04-19 锁定） | ✅ 每日更新 |
| Project Push | `/mnt/Project Push/` | v5.0 架构参考 + 设计早期版本 | ⚠️ v5.0，部分内容未升级 | ⏸ 冷冻（仅作查阅） |
| Push Portal | `/mnt/Push_Portal/` | GitHub Pages 外站（jiamingw-official.github.io/Push_Portal/） | ⚠️ 设计与主产品割裂 | 🔵 偶尔更新（推广 micro-site） |

### 1.1 设计系统差异

| 维度 | `/mnt/Push/` (v5.1) | `/mnt/Project Push/` (v5.0) | `/mnt/Push_Portal/` (pre-5.0) |
|---|---|---|---|
| 背景色 | Pearl Stone `#f5f2ec` | Papaya Whip `#fdf0d5` | Papaya Whip（或更早） |
| 品牌色数 | 6（加 Champagne + Graphite） | 5 | 5 或以下 |
| Surface 分层 | 3 层（Pearl Stone / Snow / Pure White） | 单层 | 单层 |
| Creator Tier | 6 色（加 Obsidian） | 5 色 | 早期 5 色 |
| Obsidian 3px Flag Red 左边 | ✅ | — | — |
| v5.1 新组件（7 个） | ✅ | — | — |

### 1.2 战略/定位差异

| 维度 | `/mnt/Push/` | `/mnt/Project Push/` | `/mnt/Push_Portal/` |
|---|---|---|---|
| 对外类目 | Vertical AI for Local Commerce | AI-Powered Customer Acquisition A-g-e-n-c-y（v5.0） | 更早（creator m-a-r-k-e-t-p-l-a-c-e） |
| 定价 | Per-vertical $15-85 + Retention Add-on | Flat $40 / subscription | $19.99/mo 旧模型 |
| Beachhead | Williamsburg Coffee+ | Coffee 广义 | 未指定 |
| 北极星 | SLR | GMV 或未定义 | 未定义 |

### 1.3 处理策略

**短期（Week 0-4）：**
- 只在 `/mnt/Push/` 开发，所有 PR merge 到此
- `/mnt/Project Push/` 和 `/mnt/Push_Portal/` 不改（除了禁词 hotfix）
- Portal 的 Design 迭代放 **P3 backlog**（外站流量极小，优先级低）

**中期（M2-M3）：**
- 决定 Portal 去留 → 要么升到 v5.1，要么删除（合并到主站 /community 路由）
- Project Push 作为"v5.0 冷冻参考"，文档仅，不合并

**长期（M6+）：**
- 3 仓库合 1（单 monorepo，分 apps/web + apps/portal + apps/admin）

---

## 2. P0 — 立刻修（阻塞 Pilot 启动）

### P0.1 禁词残留（全仓库 grep）

**状态：** 未知（需要 Week 0 做一次全仓 grep 审计）
**影响：** 对外材料命中禁词 = 投资人/YC 印象损失
**动作：**
1. Z 在 `/mnt/Push/` 跑 `grep -rE "a-g-e-n-c-y|m-a-r-k-e-t-p-l-a-c-e|\\$19\\.99|flat \\$40|performance-based|influencer" .` (把破折号连字去掉实际 grep)
2. 每个命中 → 按 [12_BRAND_VOICE.md](./12_BRAND_VOICE.md) §5 替换
3. CI 加 `lint:brand` job，未来 PR 自动拦截

**Owner：** Z
**预计工时：** 1 天
**DoD：** CI 上禁词 grep = 0，PR 自动守门

### P0.2 `ai_verifications` 表上线 + 3 层验证落地

**状态：** 架构定好，未落库
**影响：** Pilot 启动的核心机制缺失（没有三层验证就没有 ConversionOracle 训练数据）
**动作：**
1. 创建 `ai_verifications` 表（schema 见 [06_ATTRIBUTION_VERIFICATION.md](./06_ATTRIBUTION_VERIFICATION.md)）
2. `/api/verify/receipt` 路由接入 Claude Vision OCR + 商家名 Jaccard 匹配 + 地理 haversine
3. < 8s 延迟预算（并行三层）
4. 5 verdict 分支：auto_verified / auto_rejected / manual_review / human_approved / human_rejected

**Owner：** Jiaming + Z（结对）
**预计工时：** 5 天
**DoD：** 端到端 Pilot 模拟走通 1 次（创作者扫码 → 发小票 → 8s 内 verdict）

### P0.3 Pilot merchant 注册 + 0 费 billing 通路

**状态：** 未实现
**影响：** Prum 谈下来的 LOI 没法立刻签约
**动作：**
1. Merchant onboard 页面加 `pilot_mode` 字段
2. Billing 逻辑：`pilot_mode = true AND verified_count ≤ 10` → $0
3. 10 客户后自动生成 upgrade prompt（邮件 + dashboard banner）

**Owner：** Z
**预计工时：** 3 天
**DoD：** 模拟 pilot 商家 11 个 verified customer，第 11 个自动触发 Operator upgrade

---

## 3. P1 — v5.1 对齐（4-8 周内完成）

### P1.1 设计系统迁移（Papaya Whip → Pearl Stone）

**状态：** 部分页面已迁移，仍有遗留
**动作：**
1. 全局 `:root` 变量从 `--surface: #fdf0d5` 改为 `--surface: #f5f2ec`
2. 加 `--surface-bright` 和 `--surface-elevated` 3 层
3. 加 `--champagne: #c9a96e` 和 `--graphite: #4a5568`
4. Hero Section 背景改 `--surface-bright`
5. Modal 改 `--surface-elevated`

**Owner：** Z
**预计工时：** 2 天
**DoD：** 主站每页 visual regression test 通过；Design.md 所有 token 与实际 CSS 一致

### P1.2 Creator 扩到 6 Tier（加 Obsidian）

**状态：** 5 tier 已实现，Obsidian 是新增
**动作：**
1. DB `creator_tiers` 表插入 `partner` / `obsidian`
2. 前端 badge 组件加 Obsidian 样式（**3px 左 Flag Red 边**必须）
3. 合约模板加 Partner 级（$3,500 retainer + 20% rev-share + 0.05-0.2% equity）
4. DisclosureBot gate：Partner 升级必须 98% 合规率

**Owner：** Z + Prum（合约）
**预计工时：** 3 天
**DoD：** 管理后台能把 creator 手动升到 Obsidian，badge 视觉与 Design.md 一致

### P1.3 Per-vertical 定价页面 + Retention Add-on

**状态：** 定价页是 v5.0 flat 结构
**动作：**
1. `/pricing/[category]` 动态路由（coffee / qsr / fitness / beauty / retail / other）
2. 每个 category 有自己的 unit econ 卡（AOV × 访问 → LTV → Push rate）
3. Retention Add-on 表（Visit 2 / Visit 3 / Loyalty）
4. Pilot Economics 计算器组件（`app/(marketing)/merchant/pilot/economics/*`）

**Owner：** Z
**预计工时：** 4 天
**DoD：** 6 个 category 页面上线，计算器能输入 vertical + AOV + 客户数 → 输出 Pilot 成本 + ROI

### P1.4 DisclosureBot 上线

**状态：** 规则定好（在 push-campaign skill），未落代码
**动作：**
1. `/api/disclosure/screen` 路由（输入：post 文本 + 图片 URL，输出：pass/block + 缺失标签列表）
2. Campaign Phase 3.5 集成（merchant approve 后 auto-screen）
3. Phase 4 post publish gate（创作者发 post → DisclosureBot 拦截 → 改完再发）
4. Admin audit 页面（`app/(admin)/admin/disclosure-audits/*`）

**Owner：** Z + Lucy（规则细化）
**预计工时：** 5 天
**DoD：** 90 天滚动合规率 dashboard 上线，Partner 级升级 gate 工作

### P1.5 SLRWidget + 北极星 Dashboard

**状态：** 设计稿有（见 Design.md v5.1 §v5.1 新组件），未实现
**动作：**
1. `components/merchant/SLRWidget.tsx`（Darky 900 big number + Champagne 折线 vs Tertiary 目标线）
2. Admin dashboard 加 SLR 板块（active campaigns / ops FTE 实时）
3. Cron job 每日计算 SLR 存 `daily_metrics` 表

**Owner：** Z
**预计工时：** 2 天
**DoD：** Admin 首页第一屏 SLR = 12+（M3 目标）可视化

---

## 4. P2 — 后续优化（M2-M3）

### P2.1 CI `lint:brand` 全面规则

**状态：** P0 的 grep 只是兜底
**动作：**
1. 规则引擎（禁词 + 必带关键词）
2. PR 评论自动提醒命中位置
3. 跨 markdown / JSX / TSX 扫

### P2.2 Repo delta diff 脚本

**状态：** 三仓手动对比
**动作：**
1. `scripts/repo-delta.ts` 对比 `/mnt/Push/` 和 `/mnt/Project Push/` 的 `Design.md` + 关键 skill
2. 生成 delta 报告（Markdown table）
3. 每周跑一次，帮 Z/Jiaming 看差距

### P2.3 Portal v5.1 迁移（或删除）

**状态：** Portal 还在 pre-5.0 设计
**动作：** M2 团队会议决定
- 选项 A：迁到 v5.1（2 天工时）
- 选项 B：删除 Portal，合并到主站 `/community` 路由（3 天工时）

### P2.4 ConversionOracle v2 训练 pipeline

**状态：** v1 heuristic 已够 pilot，v2 fine-tune 要等 1K+ label
**触发条件：** verified customer 数累积到 1K
**动作：** 见 [04_MOAT_CONVERSIONORACLE.md](./04_MOAT_CONVERSIONORACLE.md) §Stage 2

---

## 5. P3 — Backlog（M4+）

### P3.1 Monorepo 合并

3 仓 → 1 monorepo（apps/web + apps/portal + apps/admin + packages/ui + packages/core）。至少 M6 之后做。

### P3.2 跨 neighborhood ConversionOracle fine-tune

扩展 Williamsburg → 2 个新 neighborhood 后训练。Stage 3 模型里程碑。

### P3.3 Tier 升级的自动化

目前是 ops 手动审核。等 3 个月数据后自动化 Explorer → Operator 升级（Score + 完成量双门槛）。

### P3.4 Lenis + Leaflet 圆角修复

Leaflet map pins 是**圆形例外**（`50%`），但其 popup UI 有默认圆角需全局覆写。优先级低。

---

## 6. 已知 Bug 清单（截至 2026-04-18）

| # | 位置 | 现象 | 严重度 | 追踪 |
|---|---|---|---|---|
| BUG-001 | Landing `/` | Hero Lottie 首屏加载阻塞（~800ms） | P2 | Lazy-load + placeholder |
| BUG-002 | Creator Dashboard | Score 更新延迟（Redis cache 60s TTL 过长） | P1 | 改 15s，invalidate on verify |
| BUG-003 | Merchant onboard | 邮箱验证邮件偶发 delivery 失败（~3%） | P2 | 加 retry，备用 SES |
| BUG-004 | `/api/verify/receipt` | Claude Vision 偶发 rate limit（429） | P0 | 加 exponential backoff + queue |
| BUG-005 | QR 生成 | 长 URL 导致 QR 密度过高（不稳定扫描） | P1 | 用 URL shortener（内部） |
| BUG-006 | Campaign 创建 | vertical 字段 optional（应该 required） | P0 | Zod schema + UI gate |
| BUG-007 | Admin audit | DisclosureBot UI 缺少 sidebar（设计稿有，代码未建） | P1 | Build 7 个 v5.1 组件之一 |
| BUG-008 | 全站 | Pearl Stone 迁移遗留页面（3-4 处仍 Papaya Whip） | P1 | Visual regression audit |

**Bug 追踪：** 建议在 Week 0 开 Linear / GitHub Issues 工作区，把这 8 条录入。

---

## 7. 技术债（Tech Debt）

### 7.1 缺测试

- **当前：** 几乎没有 unit 和 integration test
- **计划：** Week 0-4 优先级
  - `lib/attribution/geo-match.ts`（Haversine）unit test
  - `lib/attribution/merchant-name-match.ts`（Jaccard）unit test
  - `/api/verify/receipt` integration test（mock Claude Vision）
- **目标：** 核心归因路径 80% 覆盖，其他 50%

### 7.2 环境变量管理散乱

- 有 `.env.local`、`.env.development`、Vercel 环境变量三处
- **动作：** 集中到 Vercel + `.env.example`，本地用 `vercel env pull`

### 7.3 schema migration 没版本控制

- 目前直接在 Supabase UI 改表
- **动作：** 上 `supabase/migrations/*.sql` + CI deploy

### 7.4 日志与监控

- 只有 Vercel 默认日志
- **M1 添加：** Sentry（错误）+ PostHog（产品事件）+ Supabase Logs（DB）

### 7.5 Skills 重复内容

- `/mnt/Push/.claude/skills/` 下多个 skill 内容有重叠（pricing 在 push-hub / push-pricing / push-strategy 都有）
- **动作：** 规则化 "每个事实只在一处"，其他引用链接

---

## 8. Z 接手时的第一周审计清单

第一周 Z 应该亲自跑完这 10 条：

- [ ] git clone + 本地启动主站（确认本地环境通）
- [ ] 读 `/mnt/Push/.claude/UPDATE_INSTRUCTIONS_v5_1.md` 和 `CLAUDE_CODE_V5_1_INSTRUCTIONS.md`
- [ ] 跑全仓禁词 grep（P0.1）
- [ ] 看 Design.md 和主站实际 CSS 的 gap
- [ ] 找出 8 个已知 bug 里哪几个当天能修（P0 标签）
- [ ] 过一遍 API 66 个端点的路由列表（见 [10_PRODUCT_ARCHITECTURE.md](./10_PRODUCT_ARCHITECTURE.md)）
- [ ] Supabase schema 本地快照（备份 + 导 ERD）
- [ ] 在 Linear（或 GitHub Issues）建 Week 0-4 任务卡
- [ ] 跟 Jiaming 对齐每周 cadence（见 [09_90_DAY_EXECUTION.md](./09_90_DAY_EXECUTION.md)）
- [ ] CI 上加 `lint:brand` + 基础 unit test runner（vitest / jest）

---

## 9. 文档与代码不一致的处理原则

**冲突优先级（由高到低）：**
1. `/mnt/Push/.claude/UPDATE_INSTRUCTIONS_v5_1.md` — 战略 + 硬化规则
2. `/mnt/Push/CLAUDE.md` — 工作区规则
3. `/mnt/Push/Design.md` — UI 权威
4. `/mnt/Push/.claude/skills/push-*/SKILL.md` — 领域细节
5. 代码 —— 现实

当代码与文档冲突：
- 若代码是"尚未迁移到 v5.1" → 改代码
- 若代码已是 v5.1 更细节 → 反向更新文档
- 若矛盾无法判定 → @ Jiaming 裁决

---

**下一份：** [14_TEAM_FUNDING_NARRATIVE.md](./14_TEAM_FUNDING_NARRATIVE.md) — 5 人分工、equity 框架、融资路径、YC 问答
