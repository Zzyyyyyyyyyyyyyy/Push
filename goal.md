# Push Merchant Dashboard — 产品目标 + 后端数据契约

> 这份文档是 merchant 端网页的产品目标说明和后端契约清单。我（合作者 A）负责 merchant
> 端代码；合作者 B 负责 creator 端。最终合并时，以下"共享数据契约"必须两边一致。
> 所有当前前端的后端调用都是 mock 数据 —— 真实数据层（Supabase 表 + API route）交给
> 数据 AI 按本文档实现。
>
> ---

## 🎁 v3 产品增强：Mystery Drop 盲盒奖励（2026-04-22，已实现并验证）

在 v2 的四层归因基础上加一个**游戏化层**——creator 发布活动时可以指定"**第 N 个到店的人中大奖**"，客人到店兑换那一刻才揭晓。

### 客人侧体验

**Creator 视频文案样例**：
> "前 50 杯 Free Latte！而且第 3、第 7、第 15 位到店的朋友可以额外拿一台 Breville 咖啡机 🎁 — 谁抢到看手速"

**客人点链接 → landing**：
- 正常展示 creator 推荐 + offer + 门店列表
- **NOT 显示实时余量**，也 NOT 显示"你是第几位"——保持神秘
- 客人领取 6 位兑换码或留手机号

**到店核销**：
- 客人报手机后四位 → 店员在 `/merchant/redeem` 或 `/redeem-terminal` 输入
- 系统原子事务检查：`redeemed_count + 1 === bonus_position`？
- 如果是 → **店员屏幕跳出"🎁 BONUS DROP: Free espresso machine"**，店员告诉客人
- 如果不是 → 店员正常发 Free Latte，客人不知道自己错过了 bonus（不会失望）

### 设计原理

1. **真实稀缺 + 假装余量未知**：客人不知道还剩几个，不敢拖延 → 促进到店转化
2. **失败无感**：没抢到 bonus 的人照样拿到标准 offer，不会失望走掉
3. **社交裂变**：抢到 bonus 的客人大概率会晒社交，creator 关联流量二次发酵
4. **归因完整性不变**：所有点击、到店、兑换仍然 100% 归因到 creator，bonus 只是客人视角的额外惊喜

### 技术实现清单

**新列 / 新表**：
- `hero_offers.bonus_positions: int[]` — e.g. `{3, 7, 15}`（可选，null = 无 bonus）
- `hero_offers.bonus_reward_text: text` — "Free espresso machine"
- `hero_offers.bonus_reward_description: text` — 店员看的详细描述
- 可选：`offer_bonus_drops` 独立表（若未来要 per-position 不同奖励）
- 新 migration：`031_mystery_drop.sql`

**RPC `merchant_redeem_claim` 扩展**：
返回 JSON 加两字段：
```json
{
  "is_bonus_position": true,
  "bonus_reward_text": "Free espresso machine",
  "position_number": 7
}
```
逻辑：在事务里 `new_count = redeemed_count + 1`，查 `bonus_positions @> ARRAY[new_count]`，匹配则标记并记录到 `offer_redemptions.is_bonus_drop` 列。

**Campaign wizard step 5（Hero Offer）扩展**：
- 新 field："Bonus drops (optional)"
- 输入形态：逗号分隔位置列表 + 奖励描述
- 例："3, 7, 15 → Free espresso machine"

**店员端 UI 变化**：
- `/merchant/redeem` / `/redeem-terminal` 的成功闪屏：如果 `is_bonus_position`，背景换成金色 + 大字"BONUS DROP!" + 奖励图 / 文字
- 店员看到必须当面告诉客人；该瞬间是 moment-of-truth

**Creator 端**（合作者 B 范围，本仓库不做）：
- Creator campaign 卡片显示 bonus 信息
- Creator 分析页显示"截至今天，你带来的客人中 N 人中了 bonus"

### 归因数据不变

无论客人是否中 bonus，都写入：
- `click_events` — 点击归因
- `offer_claims` — 领取
- `visit_events` — 到店
- `offer_redemptions` — 兑换（多一列 `is_bonus_drop: boolean`）
- `credit_ledger` — 客人积分（+5 / +10 / 可选 +50 if bonus）

商家看到的 per-creator 归因依然完整。

### 实施结果（2026-04-22）

- ✅ **031 migration** applied live：`hero_offers` 加 `bonus_positions int[]` (GIN-indexed) / `bonus_reward_text` / `bonus_reward_description`；`offer_redemptions` 加 `is_bonus_drop boolean` (partial btree index)；RPC `merchant_redeem_claim` 扩展为原子检查 `bonus_positions @> ARRAY[new_count]`，匹配时返回 `{is_bonus_position, bonus_reward_text, bonus_reward_description, position_number}` 并在 `credit_ledger` 多写一条 `+50 bonus_drop`（总积分 +65 而非 +15）
- ✅ **032 migration** applied live：放宽 `offer_redemptions.verification_id` 为 nullable（v1 OCR 时代遗留的 NOT NULL 约束，v2 RPC 根本不写这一列，之前 RPC 在生产会直接 NULL violation）
- ✅ **TS 类型 + 解析器** 扩展：`HeroOffer` 加三字段；`lib/api/campaigns.ts` 的 `parseHeroOffer` 接受 `number[]` 或逗号/空格/分号分隔字符串，去重+排序+cap 20；`getHeroOfferColumns` 写新列；`redeem.execute()` 返回类型加 bonus 字段
- ✅ **Wizard step 5 UI**（`app/merchant/campaigns/new/page.tsx`）：在 Hero Offer 里加 "BONUS DROPS (OPTIONAL)" 子区块 — 三个字段（positions、reward text、reward description），全英文，Editorial Hard Modern 风格（border-radius 0、offset shadow、CSGenioMono eyebrow），实时解析校验
- ✅ **Redeem UI 金色特效**：
  - `/merchant/redeem` — inline success 卡片有 `.redeem-inline-success--bonus` 变体，金色背景 + 🎁 标题 + bonus reward + "HAND THIS TO THE CUSTOMER" 店员提示
  - `/redeem-terminal` — 全屏 `.rt-success-flash--bonus` 变体，🎁 + "BONUS DROP!" 巨字 + reward 描述 + "+65 CREDIT" + "POSITION #N — HAND PRIZE TO CUSTOMER"
- ✅ **End-to-end RPC smoke test**：live DB 里跑事务 — bonus_positions=`{1,3}`，依次 redeem 3 个 claim，位置 1/3 返回 `is_bonus_position=true`，位置 2 返回 false；`offer_redemptions.is_bonus_drop` 写表 `t/f/t` 正确；测试后整事务 ROLLBACK，线上数据无污染
- ⏳ **`/scan/[shortCode]` 客人端 landing 是否暗示"有神秘奖励"** — 产品决定待定，代码保持不暗示（保持神秘）
- ⏳ **UI 真机点一遍 Chrome MCP**：建议 user 手动跑一遍 wizard 创建带 bonus 的 campaign + `/redeem-terminal` 兑换到 bonus 位置

---

## 📌 v2 产品方向调整（2026-04-20）

原 §4 归因系统用的是"客人扫 creator 的 QR → 拍收据上传 → Claude Vision OCR"流程。
产品方向调整后，改为**四层无摩擦归因 + 客户 credit 系统**：

### 新流程

```
1. Creator 发 IG 视频 + 链接 (push.to/s/ABC123)
        ↓
2. 客人点链接 → 写 click_events（归因立即建立，不依赖后续动作）
        ↓
3. Landing 显示：creator 推荐 / offer 信息 / 限量 10 / 有效 2 天 / 门店地址
   + 大按钮"领取"（可选留手机号）
        ↓
4. 点领取 → 写 offer_claims（留了手机号的升级为永久身份）
        ↓
5. 客人到店 → 告诉店员"我叫 X，手机后四位 ****"
   店员在 /merchant/redeem 输 4 位数字搜 → tap claim → 原子核销
        ↓
6. 写 visit_events + offer_redemptions + credit_ledger
   + 归因 creator 再次确认
```

### 五个定稿决定

| 决定点 | 选择 | 理由 |
|---|---|---|
| **身份机制** | 混合 — 默认匿名 cookie，到一定积分提示留手机号升级 | 零摩擦进入 + 可选永久绑定 |
| **到店 track** | 手机号后四位（店员在 merchant app 搜） | 比扫码 / code / NFC 都轻；客人永远记得自己手机号 |
| **Landing 展示余量** | 只显 "限量 10 / 有效 2 天"，**不显实时剩余** | 避免恐慌抢购；兑完再按实际拒绝 |
| **Claude Vision OCR** | **砍掉** | 归因早在点链接时建立，事后证明是绕远路 |
| **Credit 兑换什么** | **先占位，数据先攒**（方向 D）| 建 credit_ledger 表装数据，具体兑换 reward 以后再定 |

### 数据模型（四张核心表 + ledger）

```
click_events        — 点链接（归因 101）
  {click_id, short_code, creator_id, campaign_id, merchant_id,
   customer_session_id (cookie), push_user_id (null until phone linked),
   ip_hash, user_agent, referrer, clicked_at}

offer_claims        — 客人"声明想领"（可选）
  {claim_id, click_id, hero_offer_id, customer_session_id,
   phone_hash (nullable), claimed_at, status ('claimed'|'redeemed'|'expired')}

visit_events        — 客人到店（店员 manual 确认 / 未来 GPS）
  {visit_id, customer_session_id, push_user_id, merchant_id, location_id,
   source ('staff'|'gps'|'manual'), confirmed_at, confirmed_by_user_id}

offer_redemptions   — 兑换（已有表，改为绑 claim 而不是 ai_verification）
  {redemption_id, claim_id, visit_id, hero_offer_id,
   redeemed_by_merchant_id, redeemed_at}

credit_ledger       — Credit 账本（未来兑 reward 用）
  {id, push_user_id, merchant_id (nullable = platform-wide),
   amount (signed), reason, linked_entity_id, created_at}
  
  规则：click +1, visit +5, redemption +10

customer_users      — 统一客人身份（cookie 升级版）
  {push_user_id, cookie_ids[], phone_hash (nullable), email (nullable),
   total_credit, first_seen_at}
```

### 原 §4 归因设计（v1）状态

§4 描述的 "QR 扫码 → OCR 收据" 流程在 Wave 2 backend 已实现并提交（`lib/attribution/verify/*` + `ai_verifications` 表 + `/api/attribution/verify`）。v2 调整后这部分**全部砍掉**，相关代码在 `feat(api): v2 attribution rework` 那次 commit 删除。归因数据源改为 `click_events`，不再依赖 OCR 决策。

### 实施进度（最后更新 2026-04-21，live Supabase + 真数据 UI 验证通）

**后端全上线**：
- ✅ **v2 migrations**（020 + 021 + 后续 022/023/024/025 对齐修复）
- ✅ **Live Supabase project** `push-merchant`（us-east-1），27 张表 + 1 RPC 全部活
- ✅ **API routes**：31 条，覆盖完整 v2 流（click/claim/redeem/search + 所有 merchant CRUD + analytics + messages + billing + settings + notifications）
- ✅ **RPC `merchant_redeem_claim`**：原子事务锁 + 时窗/库存检查 + 写 visit + redemption + credit ledger + 更新 offer 计数
- ✅ **Frontend**：
  - `/scan/[shortCode]` v2 landing（真实后端数据通了）
  - `/merchant/redeem` 店员搜兑换页
  - MerchantShell + Redeem 导航项
  - Campaign wizard step 5 加 valid_from / valid_until 字段
  - **NEW**：`/auth/login` + `/auth/signup` + `/api/auth/provision-tenant`（商家注册 + 登录接 Supabase Auth）
  - MerchantShell signout 接通 Supabase
  - middleware.ts 保护 `/merchant/*`（仅 production）
- ✅ **v1 OCR 链路全删**
- ✅ **Analytics 迁移**到 `click_events + visit_events + offer_redemptions`
- ✅ **4 agent 并行审计 & 修复**（Wave 2026-04-21）：所有 API route 的 schema 对齐、queries.ts 重写、service-role 客户端切换、缺失列补齐
- ✅ **Smoke test 20 端点 + POST click 全 HTTP 200**，end-to-end 真实写入 Supabase 验证
- ✅ **UI 真数据渲染**（最后 Wave 2026-04-21）：Chrome 浏览过 T1-T14 14 个流程，剔除所有 server component 的 mock 兜底。改动：
  - `USE_MOCK` 逻辑去掉 `typeof window === 'undefined'` 兜底（之前强制所有 SSR 走 mock）
  - `apiFetch` 加 `cache: 'no-store'`（Next 16 默认缓存 fetch 会 pin 第一次 mock 响应）
  - Dashboard / Campaigns / Applicants / QR Codes / Analytics / Messages / Campaigns[id] 全部从 MOCK_* 切成真实 API 响应
  - page.tsx vs Client.tsx 拆分（去除 styled-jsx 在 server component 报错）
  - null-safe 数字渲染（formatUsd(value ?? 0)、campaign.tags ?? []）→ 消除 $NaN / NaN spots
  - budget cents/100 显示修复
  - 验证：Dashboard 显示 0 active（2 total draft） / 0 pending / $0 MTD / 5 reach == 真实 click_events 数

**待办**：
- ⏳ **Credit 兑换 reward 系统** — 表已建，兑换机制等产品方向（占位 D）
- ✅ **Mystery Drop 盲盒奖励**（v3，Wave 8 complete）— 031 + 032 migration live，TS + wizard + 两个 redeem 页面全部接通；RPC smoke test 事务验证通过（pos 1/3 bonus，pos 2 非 bonus）
- ✅ **028 seed 扩展**（Wave 7 complete）：用 `SELECT auth.users WHERE email` 替硬编码 UUID + `row_number() CTE` 替 `max(uuid)`。应用到 live DB 后 applications=6 / qr_codes=3 / click_events=17 / offer_claims=3 / threads=2 / messages=6 / notifications=3 / billing_invoices=2 / payments=2；商家页面都有真实内容了
- ✅ **Campaign wizard E2E**（Wave 7 complete）：curl POST 完整 payload → 真实 DB 原子插入 1 campaigns + 1 hero_offers + 2 campaign_locations；坏 UUID 友好回退到 "Campaign not found"；migration 029 relax 了 `category/commission_split/tier_target/content_type/platform` 为 nullable（TS 类型不需要这些字段）
- ⏳ **Creator 端**（合作者 B 负责，非本仓库）
- ⏳ **Stripe 真实支付**：billing 端点只存 metadata，TODO 注释在位
- ⏳ **邮件/短信通知发送**：notifications 表有行但无 worker
- ⏳ **push_score / tier 重算 job**：schema 有列，逻辑缺
- ⏳ **恢复严格 RLS**：Wave 4 dev 阶段对 merchants/locations/campaigns 等开了 public SELECT 方便调试；上线前要改回 `is_tenant_member(tenant_id)` 门禁
- ⏳ **Wave 9 Round 3 codex 审查 deferred 两项**：
  - `/api/merchant/qr-codes/[id]/analytics` 仍在读 v1 `ai_verifications`；v2 应该读 `offer_claims / visit_events / offer_redemptions`。现状：QR 分析页 verified 永远显示 0（不影响 campaign-level 分析，只影响 per-QR 分析卡片）
  - 两个 redeem UI (`/merchant/redeem` + `/redeem-terminal`) 都没传 `location_id` 给 POST，导致 `visit_events.location_id` 一直为 null，`lib/api/analytics.ts` 聚合到 "unknown"。需要让店员端能选或默认当前门店
- ⏳ **creators 显示字段**：schema 已加 name/avatar_url 但 seed 是空 —— 自动化 job 或 seed 补齐

---

## 🗓️ 进度追踪（最后更新 2026-04-20）

### ✅ 已完成

**后端数据层（Wave 1 + Wave 2）** — 详见 [BACKEND.md](BACKEND.md)：
- 22 个 Supabase migrations（`001-018` 基础 + 4 个 `019_*` 扩展）+ RLS + demo seed
- 27 个 Next.js API routes，覆盖 §5 全部 10 组契约（campaigns / applicants / qr-codes / locations / attribution scan & verify / analytics / messages / billing / notifications / settings / payments）
- 归因核心链：Claude Vision OCR、Jaccard+Levenshtein 名称匹配、Haversine 地理匹配、4 条 MVP fraud 规则、last-click 30d 窗口、OCR 缓存
- 服务端 helpers：`lib/supabase/{service,tenant}.ts`、`lib/api/*.ts`（8 模块）、`lib/attribution/verify/*.ts`（6 模块）、`lib/pdf/poster.ts`
- 前端接缝：`lib/data/api-client.ts` mock→real fetch 全翻好，保留 `NEXT_PUBLIC_USE_MOCK=1` 本地回退

**Wave 2 UI（前期）** — 已融合进本分支：
- Campaign 发布 5 步 wizard（新增"适用门店"+"优惠内容"2 步）
- Campaign 详情 per-location 归因拆分显示
- QR codes 页显示每个 QR 的 creator 归属 + 归因营收
- Analytics 页 per-location / per-creator 视图
- `/scan/[shortCode]/{page,verify/page}.tsx` 公开扫码 landing + 收据上传（740 + 995 行）

**Wave 3 UI（本轮 2026-04-20 完成）** — 11 个商家页面全部接通真实后端：

| 页面 | 数据源 |
|---|---|
| `/merchant/dashboard` | `getAttributionSummary()` + `api.merchant.getCampaigns/Applicants()` |
| `/merchant/campaigns` 列表 | `api.merchant.getCampaigns()`（async server component） |
| `/merchant/campaigns/[id]` | `getAttributionSummary({campaignId})` |
| `/merchant/campaigns/new` | `createCampaign(payload)` |
| `/merchant/applicants` | `api.merchant.getApplicants(filters)` |
| `/merchant/analytics` | `getAttributionSummary()` |
| `/merchant/qr-codes` | `api.merchant.qrCodes.list()`（server fetch, initialQRs prop） |
| `/merchant/locations` 列表 + map + [id] | `api.merchant.getLocations()` / `getLocation(id)` |
| `/merchant/messages` | `api.merchant.messages.*` |
| `/merchant/settings` | `fetch /api/merchant/settings` GET on mount + section-scoped PATCH |
| `/merchant/payments` | `api.merchant.payments()` |
| `/merchant/billing` | **新建** — invoice 表、topup、payment methods（Stripe TODO） |
| `/merchant/notifications` | **新建** — 列表 + mark-read + 按日期分组 |

**目录文档**：
- [ARCHITECTURE.md](ARCHITECTURE.md) — 全目录结构 + 每文件职责 + 数据流图
- [BACKEND.md](BACKEND.md) — 27 API endpoints 完整接入手册
- [.claude/plan.md](.claude/plan.md) — Wave 1/2 实施计划过程产物

**移除**：
- Disputes 整块（前后端均无计划）— `app/merchant/disputes/**`、`lib/disputes/**`、`components/disputes/**`、MerchantShell 导航项已删

### ⏳ 后续待办（本仓库范围内）

- **Supabase Auth 前端接入**（signup / login）— **P0 阻塞**：所有写端点需要 session，目前 `requireTenantId()` 抛错时所有商家 API 返回 500。需要建 `/auth/login`, `/auth/signup`, 以及 `app_metadata.tenant_id` 写入逻辑。
- **Stripe 集成** — `app/api/merchant/billing/{payment-methods,topup}/route.ts` 和 `billing/page.tsx` 都有 `// TODO: Stripe integration` — 目前只写 metadata，不实际收款
- **邮件/短信通知发送 worker** — `notifications` 表只写行，没消费者
- **push_score / tier 重算 job** — `creators.push_score` / `tier` schema 有列，逻辑缺；建议 Supabase Edge Function + pg_cron 每日跑
- **Fraud 规则扩展** — 当前 MVP 4 条；完整 10 条见 `网页背景资料/06_ATTRIBUTION_VERIFICATION.md` §7
- **人工反馈回路** — `manual_review` 后的决策没回写 `agent_runs`，无法用于 OCR + 名称匹配器的持续优化
- **`requireTenantId()` 500 → 401 语义** — 小修复，一次性改所有 `app/api/merchant/**/route.ts` 的 catch 分支

### 🚫 非本仓库范围（不做）

- Creator 端（`/creator/*`、`/api/creator/*`）— **合作者 B 负责**
- 合并到公共 monorepo / 共享组件包 — 合并时再决定（见 §2 合并清单）

---
>
> ## ⚠️ 当前范围（2026-04 快照）
>
> **这一阶段只做前端 + mock 层，不做后端数据收集。**
>
> ### 做什么（本轮）
>
> - 扩展 TypeScript 类型（`Campaign`、`QRCodeRecord`、`Location` + 新增 `HeroOffer`）
> - 补 mock 数据填充新字段（creator_id、applicable_location_ids、hero_offer、
>   business_name、tenant_id）
> - 扩展 `lib/data/api-client.ts` 的函数签名（实现仍返回 mock）
> - Campaign 发布 wizard 加 2 个新 step：适用门店 + 优惠内容
> - Campaign 详情页加 per-location 归因拆分显示（mock 数据）
> - QR codes 页显示每个 QR 的 creator 归属 + 归因营收（mock）
> - Analytics 页 per-location / per-creator 视图（mock）
> - 新增 `/scan/[shortCode]` 公开落地页（仅前端 UI，不实现真正 scan 记录）
>
> ### 不做什么（暂缓，以后再交给数据 AI）
>
> - **真实的 Supabase 表创建 / migration**（§7 的表只列清单，不落地）
> - **真实的 `POST /api/attribution/scan` 后端实现**（写 qr_scans 表）
> - **真实的 `POST /api/attribution/verify` 后端实现**（Claude Vision OCR 调用）
> - **真实的 geo-match Haversine + 收据商家名模糊匹配决策逻辑**
> - **真实的 fraud detection 规则引擎**
> - **真实的 last-click 30 天归因窗口逻辑**
> - **真实的 RLS 策略 / Supabase Auth 集成**
> - **真实的 Stripe payout / billing 结算**
>
> 前端所有涉及归因数据的展示都从 mock 读取。等数据 AI 接手时，前端代码零修改 ——
> 只需把 `lib/data/api-client.ts` 里的 mock 返回改成 `fetch('/api/...')`。

---

## 1. 项目概述

Push 是一个连接商家（小型本地商户）和创作者（生活方式博主）的平台：

- **Creator 侧**（队友负责）：创作者浏览/申请 campaign、发布带 QR 的内容、追踪收入
- **Merchant 侧**（本仓库 = 我负责）：商家发布 campaign、筛选申请者、管理多门店、看
  creator 带来的真实到店转化、消息沟通、账单

最终形态：创作者发内容带 Push 链接/QR → 他的粉丝扫码到店消费 → 商家后台看到"每个
creator 带来多少真实客流 + 多少营收 + ROI"。

---

## 2. 合作边界与合并检查清单

### 双方必须一致的数据契约（类型定义）

这些类型的字段名称、枚举值、必填性在合并时两边要完全一致。建议合并前用 git diff 对
比以下文件（merchant 端路径）：

- `lib/data/types.ts` — `Campaign`、`CreatorProfile`、`Merchant`、`Location`
- `lib/data/mock-applications.ts` — `MockApplication`、`ApplicationStatus`
- `lib/attribution/mock-qr-codes-extended.ts` — `QRCodeRecord`、`PosterType`
- `lib/messaging/types.ts` — `Thread`、`Message`、`UserRole`、`MessageContentType`

### 两边唯一实现、但共享同一 API 路径契约的端点

- `POST /api/creator/campaigns/[id]/apply` — creator 端发送，merchant 端只读结果
- `POST /api/creator/campaigns/[id]/accept` — creator 端发送
- `GET /api/creator/campaigns` — creator 端实现，但接收的 campaign 字段必须与
  merchant 发布时写入的字段一致（尤其是 `applicable_location_ids` 必须带全）

### 两边都要渲染、共享 UI 组件

考虑合并时抽到共享 npm 包或 monorepo：`StatusBadge`、`TierBadge`、`MessageBubble`、
`QRPosterPreview`、`LocationCard`。

---

## 3. 主要功能模块（merchant 端）

### 3.1 发布 campaign → 流向 creator 端

- 入口：`/merchant/campaigns/new`（当前 4 步 wizard，需扩为 5 步）
- 步骤顺序（含新增）：
  1. 基础信息（title、description、category）
  2. 预算 & 分成（budget、commission_split、tier_target）
  3. 交付要求（content_type、platform、due_date）
  4. **适用门店（新增，必选）** — checkbox 列出本账号下所有 location，至少勾 1 个；
     支持"全选"快捷键；只有 1 家店时自动预选但仍显式传字段
  5. **优惠内容（新增，必选）** — percent_off / fixed_amount / free_item / bogo；
     设定 value、单客最多兑换次数、总兑换上限
  6. 预览
- 发布时调用：`POST /api/merchant/campaigns`（负载见 §5.1）
- 发布后：creator 端通过 `GET /api/creator/campaigns` 能看到这条新 campaign，
  creator 端 UI 必须显示"本 campaign 适用于哪些门店"
- **合并待办**：当前 wizard 缺 location selector / hero offer / image upload，合并
  前都要补齐

### 3.2 多品牌 / 多门店管理

- 当前 mock 是单租户（`merchant_id = 'demo-merchant-001'`）硬编码
- 目标：一个 merchant 账号能切换并管理多个 brand/venue 实体
- **合并前需要**：引入 `tenant_id` 层，每个 campaign / location / QR 归属于具体 tenant
- 相关页面：`/merchant/locations`（已有，显示 6 个 NYC 门店 mock）
- **建议数据模型**：

  ```
  User (1) ──< (N) Tenant ──< (N) Location
                     │
                     └──< (N) Campaign ──< (M) applicable_locations  (多对多)
  ```

- Campaign 与 Location 是**多对多**关系（一个 campaign 可覆盖多门店，一个 location
  可参与多个 campaign），落到数据库层可以用 `campaign_locations` junction table 或
  `Campaign.applicable_location_ids: uuid[]` 列（PostgreSQL 数组）。推荐 junction
  table 便于未来加 per-location 的覆盖字段（如 per-location hero_offer override）。

### 3.3 申请者收件箱（applicant inbox）← 流入 creator 端数据

- 页面：`/merchant/applicants`
- 当前：读 `MOCK_APPLICATIONS`（`lib/data/mock-applications.ts`）
- **真实接入时**：
  - creator 在 creator 端 POST `/api/creator/campaigns/[id]/apply`
  - 数据写入共享 Supabase `applications` 表
  - merchant 端 GET `/api/merchant/applicants?campaignId=...` 读同一张表
  - merchant 决定：`PATCH /api/merchant/applicants/[id]` { decision: 'accept' | 'reject' | 'shortlist' }
  - `accept` 触发后端副作用：系统自动生成唯一 QR code 并写入 `qr_codes` 表（见 §4）

### 3.4 消息页 ↔ 与 creator 互通

- 页面：`/merchant/messages`
- 当前：硬编码 `MERCHANT_ID = 'demo-merchant-001'` 读 `mock-threads.ts`
- **真实接入**：
  - 统一共享 Supabase `threads` + `messages` 表
  - merchant 端 GET/POST `/api/merchant/messages/threads[...]`
  - creator 端 GET/POST `/api/creator/messages/threads[...]`（队友实现）
  - 同一 `thread_id` 两边都能访问；RLS 控制只能看到自己参与的 thread
  - `senderRole: 'creator' | 'merchant'` 区分来源

### 3.5 归因系统（护城河）

详见 §4。

### 3.6 分析仪表板

- 页面：`/merchant/analytics`、`/merchant/dashboard`
- 核心指标：scans、verified customers、ROI、creator leaderboard（按归因营收排序）
- **含 per-location 拆分**：campaign 详情页显示"每家参与门店的扫码/转化/营收"
- 数据来源：`GET /api/merchant/analytics?period=...`（见 §5.6）
- **真实接入**：从 `qr_scans` + `ai_verifications` 表聚合查询

### 3.7 账单

- 页面：`/merchant/billing`、`/merchant/payments`
- 流程见 `网页背景资料/07_CAMPAIGN_LIFECYCLE.md` Phase 5 结算章节
- per-vertical rate 乘 verified conversion count + retention add-on

---

## 4. 归因系统详细设计（最重要的模块）

### 4.1 基本原理

每个 creator 加入 campaign 后，系统生成一个 **(qr_id × creator_id × campaign_id ×
merchant_id)** 四元组的唯一 QR code（payload 是 signed JWT）。扫此 QR 的所有行为都
归因到这个 creator。

**关键约束：优惠只在该 campaign 发布时选定的 `applicable_location_ids` 范围内有效。**

### 4.2 QR 生成与分发

- 触发点：merchant 在 `/merchant/applicants` 点 "accept" 那一刻
- 后端操作：
  1. 生成 short_code（8-char base62）
  2. 写入 `qr_codes` 表：
     ```
     {qr_id, creator_id, campaign_id, merchant_id, short_code, created_at}
     ```
  3. 返回 QR image URL（可下载 PDF 海报）
- creator 端可通过 `GET /api/creator/qr-codes/[id]/poster` 下载海报 PDF
- merchant 端通过 `GET /api/merchant/qr-codes` 看所有已分发的 QR
- **海报 PDF 上必须印出适用门店列表**（客人看到后知道去哪家店用），数据源取自
  campaign.applicable_location_ids

### 4.3 客户扫码流程（Layer 1）

1. 客户扫 QR → 浏览器跳 `push.to/s/[short_code]` 或 `/scan/[qrId]`
2. 后端 `POST /api/attribution/scan`（公开端点，无需登录）：
   - 验证 JWT
   - 写入 `qr_scans` 表：
     ```
     {scan_id, qr_id, creator_id, campaign_id, merchant_id,
      scan_lat, scan_lng, scan_accuracy_meters,
      device_fingerprint, ip_hash, user_agent, referrer, created_at}
     ```
   - 返回 landing page 数据：
     - creator 信息（"由 @creator 推荐"）
     - **适用门店列表**：展示每家 applicable location 的 name / address / hours / 到
       用户 GPS 的距离，按距离排序
     - hero offer 详情（优惠类型 + 值 + 单客最多兑换次数）
     - CTA："上传收据核销优惠"
3. `scan_count` +1，merchant dashboard 实时可见

### 4.4 收据验证流程（Layer 2）—— 真实转化

1. 客户在 landing page 拍收据照 → `POST /api/attribution/verify` with multipart
2. 后端：
   - 上传到 S3 / Supabase Storage（resize to 1024px）
   - Claude Vision OCR（model `claude-3-5-sonnet-20241022`）提取
     `{merchant_name, total_amount, datetime, items[]}`
   - **商家名模糊匹配（对齐 applicable_location_ids）**：
     - 从 scan 的 `qr_id` 取 `campaign_id` → 拉 campaign.applicable_location_ids
     - 对每一家 location 的 business_name 跑 Jaccard(0.6×) + Levenshtein(0.4×)
     - 取最高分作为 `merchant_match_confidence`，记录 `matched_location_id`
   - **地理匹配（同样对齐）**：
     - Haversine(scan位置, **最近的 applicable location**) → 距离米数
   - 决策：
     - 商家名 ≥0.85 + 距离 ≤200m → `auto_verified`
     - 商家名 0.35-0.85 或 距离 200-800m → `manual_review`（送 admin ops 队列）
     - 商家名 <0.35 或 距离 >800m → `auto_rejected`
     - **收据商家名对 applicable_location_ids 任何一家都匹配分 <0.35** → `auto_rejected`
       （客人去了不参与 campaign 的门店，不应得优惠）
   - 写入 `ai_verifications` 表（含 `matched_location_id`）
3. `verified_customer_count` +1，创作者 payout 进入结算队列
4. 客人得到核销凭证（QR / 短码）回商家核销优惠

### 4.5 防欺诈规则（MVP 至少实现这 3 个）

| 规则 | 检测条件 | 动作 |
|---|---|---|
| 设备滥用 | 同一 device_fingerprint 24h 内扫 >5 个不同 QR | `manual_review` |
| 位置异常 | scan_accuracy >500m | 强制 `manual_review`，geo 容差放宽到 300m |
| 金额异常 | 收据金额为商家 90 天中位数的 3× 以上 | `manual_review` |
| 非适用门店（新） | 收据商家不在 applicable_location_ids 任何一家 | `auto_rejected` |

完整 10 条规则见 `网页背景资料/06_ATTRIBUTION_VERIFICATION.md` §7。

### 4.6 Last-Click 30 天归因窗口

同一客户（匿名 session = cookie + device fingerprint）30 天内扫了多个 QR，最新那个赢。
逻辑在 `POST /api/attribution/verify` 验证成功后执行。

### 4.7 Merchant 端看到的归因数据

UI 位置 + 数据源：

- `/merchant/dashboard`：总扫码数、总验证转化、归因 ROI 三大 KPI
- `/merchant/campaigns/[id]`：
  - 这个 campaign 的总扫码/转化明细
  - top 3 creator 排行
  - **per-location 拆分**：每家参与门店的扫码数 / 核销数 / 归因营收
- `/merchant/analytics`：creator leaderboard by 归因营收
- `/merchant/qr-codes`：每个 QR 的 scan_count / verified_count
- `/merchant/locations/[id]`：这家店参与过的所有 campaign、总扫码 / 核销 / 营收
- 新增端口：`GET /api/merchant/attribution/summary?campaignId=&creatorId=&locationId=&from=&to=`
  返回 `{scans, verified, revenue_attributed, roi, fraud_flags, by_location, by_creator, by_day}`

---

## 5. 后端 API 端点契约（数据 AI 的交付清单）

下面所有端点当前都是 mock（在 `lib/data/api-client.ts` 里）；交给数据 AI 按本契约
实现为真实 Supabase 查询。

### 5.1 Campaign 发布端口

`POST /api/merchant/campaigns`
请求 body：
```json
{
  "title": "string",
  "description": "string <= 400 chars",
  "category": "coffee | fitness | retail | ...",
  "budget_total": "number (USD cents)",
  "commission_split": "0-100 (%)",
  "tier_target": "seed | explorer | operator | proven | closer | partner",
  "content_type": "post | video | story",
  "platform": "instagram | tiktok | red",
  "due_date": "ISO date",
  "applicable_location_ids": ["string"],
  "hero_offer": {
    "type": "percent_off | fixed_amount | free_item | bogo",
    "value": "number | string",
    "max_redemptions_per_customer": "number (default 1)",
    "max_redemptions_total": "number | null"
  },
  "image_url": "string (optional)",
  "tags": ["string"]
}
```

响应：`{ id, ...Campaign, created_at }`

**校验规则（后端 AI 必须实现）**：
- `applicable_location_ids` 每个 id 必须属于发布者的 tenant
- `applicable_location_ids` 长度 ≥ 1
- 如果 merchant 只有 1 个 location，可以自动预选（但仍显式传字段）
- `hero_offer.value` 按类型校验：percent_off 是 0-100，fixed_amount 是 cents，
  free_item 是商品名字符串

**给 creator 端**：新 campaign 自动出现在 `GET /api/creator/campaigns` 结果里，
payload 包括 `applicable_locations: Location[]`（完整门店详情供 UI 显示）

### 5.2 Applicants 端口

- `GET /api/merchant/applicants?campaignId=&status=` → `MockApplication[]`
- `PATCH /api/merchant/applicants/[id]` body: `{decision: 'accept' | 'reject' | 'shortlist'}`
- `POST /api/merchant/applicants/batch` body: `{ids: string[], decision: ...}`
- **副作用（accept 时）**：后端自动创建 QR code 记录，前端不用管

### 5.3 QR Codes 端口

- `GET /api/merchant/qr-codes?campaignId=` → `QRCodeRecord[]`
- `GET /api/merchant/qr-codes/[id]/poster?size=a4|table-tent|window-sticker|cash-register` → PDF blob
- `GET /api/merchant/qr-codes/[id]/analytics?from=&to=` → `{scans_by_day, verified_by_day, device_mix, geo_heatmap, by_location}`

### 5.4 Locations / 多门店端口

- `GET /api/merchant/locations` → `Location[]`（含 lat/lng、每门店 QR 列表、POS 集成状态）
- `POST /api/merchant/locations` body: `{name, address, lat, lng, hours, phone, business_name}`
- `PATCH /api/merchant/locations/[id]` — 更新
- `GET /api/merchant/locations/[id]` → Location + 聚合数据（本店参与的 campaign + 总扫码/转化/营收）

### 5.5 Messages 端口

- `GET /api/merchant/messages/threads?merchantId=` → `Thread[]`
- `GET /api/merchant/messages/threads/[id]` → `Thread & {messages: Message[]}`
- `POST /api/merchant/messages/threads/[id]/messages` body: `{content, contentType, attachments?, campaignRef?}`
- `PATCH /api/merchant/messages/threads/[id]/read` — 标记已读
- **共享合同**：两边写入同一张 `threads` + `messages` 表；`senderRole` 区分

### 5.6 Analytics / Attribution Summary 端口

- `GET /api/merchant/analytics?period=7d|30d|90d` → `{kpis, time_series, top_campaigns, top_creators, top_locations}`
- `GET /api/merchant/attribution/summary?campaignId=&creatorId=&locationId=&from=&to=`
  返回：
  ```json
  {
    "scans": 1247,
    "verified_customers": 203,
    "revenue_attributed": 4832.50,
    "roi": 3.4,
    "fraud_flags": 2,
    "by_creator": [{creator_id, scans, verified, revenue, roi}],
    "by_location": [{location_id, scans, verified, revenue}],
    "by_day": [{date, scans, verified}]
  }
  ```

### 5.7 归因（公开端口，交给数据 AI + creator 端共同实现）

- `POST /api/attribution/scan` — 客人扫 QR 触发，写 `qr_scans` 表
- `POST /api/attribution/verify` — 客人上传收据，触发 Claude Vision + 决策写 `ai_verifications`
- `GET /scan/[shortCode]` — 公开 landing page（Next.js route，不是 API）
  - 必须显示：creator 信息 + applicable locations 列表 + hero offer + 上传收据 CTA

### 5.8 Billing 端口

- `GET /api/merchant/billing/invoices?from=&to=` → invoice list
- `GET /api/merchant/billing/invoices/[id]` → invoice detail
- `POST /api/merchant/billing/payment-methods` — 添加卡
- `POST /api/merchant/billing/topup` body: `{amount}` — 充值 wallet

### 5.9 Notifications 端口

- `GET /api/merchant/notifications` → 通知列表
- `PATCH /api/merchant/notifications/[id]/read`

### 5.10 Settings 端口

- `GET /api/merchant/settings` → profile + team + api keys + notification prefs
- `PATCH /api/merchant/settings` — 分区段更新

---

## 6. Mock 数据策略

### 6.1 当前状态

所有数据从 `lib/data/*` 和 `lib/attribution/*` 的 mock 文件读取，通过
`lib/data/api-client.ts` 作为**唯一调用入口**（front-end 组件不直接 import mock
文件，全部走 api-client 函数）。

### 6.2 真实接入时

1. 保留 `lib/data/api-client.ts` 的**所有函数签名**不变
2. 把函数实现从 `return MOCK_X` 换成 `fetch('/api/merchant/...')`
3. 前端页面零修改
4. 删除 `lib/**/mock-*.ts`（或保留作为测试数据生成器）

### 6.3 Mock 数据里缺失、合并前需补的字段

- `QRCodeRecord` 缺 `creator_id`、`attributed_revenue` —— **必须补**才能做 creator
  归因
- `Campaign` 缺 `applicable_location_ids: string[]`、`hero_offer: HeroOffer`、`tenant_id`
  —— **必须补**才能实现门店限制 + 优惠
- `Location` 缺 `tenant_id`、`business_name`（用于收据 OCR 模糊匹配）
- `MockApplication.creator` 缺 `instagram_handle`、`tiktok_handle` —— 合并时对齐

---

## 7. 数据库 Schema 待创建清单（交给数据 AI）

参考 `网页背景资料/06_ATTRIBUTION_VERIFICATION.md` 和 `10_PRODUCT_ARCHITECTURE.md`：

| 表 | 状态 | 备注 |
|---|---|---|
| `users`, `creators`, `merchants`, `campaigns`, `campaign_applications` | ✅ 已 migration | 基础表 |
| `qr_codes` | ❌ 缺失 | 需新建 migration |
| `qr_scans` | ❌ 缺失（**P0 阻塞**） | 需新建 migration，字段见 §4.3 |
| `ai_verifications` | ⚠️ migration 未 apply | `20260418000001`，需加 `matched_location_id` 列 |
| `campaign_locations` | ❌ 缺失（**新增**） | junction table 实现 campaign × location 多对多 |
| `hero_offers` | ❌ 缺失（**新增**） | 关联 campaign，存 type/value/max_redemptions |
| `offer_redemptions` | ❌ 缺失（**新增**） | 客人兑换优惠的记录，关联 verification |
| `threads`, `messages` | ⚠️ 未知 | 需确认 schema 与 mock 契约一致 |
| `locations` | ⚠️ 部分 | 缺 tenant_id + business_name 列 |
| `tenants` | ❌ 缺失（**新增**） | 多品牌管理基础表 |
| `agent_runs` | ❌ 缺失 | 归因决策日志 |
| `billing_ledger`, `payouts`, `disputes`, `notifications` | ⚠️ 大部分 mock | 非核心优先级 |

### RLS 策略（数据 AI 必须实现）

- `tenants`：SELECT only if user is member
- `creators` / `merchants`：SELECT own row
- `campaigns`：`SELECT own tenant_id OR status='active'`（active campaign 任意 creator 可见）
- `applicable_locations`（campaign_locations）：继承 campaign 的 RLS
- `qr_scans` / `ai_verifications`：SELECT only own merchant_id
- `threads` / `messages`：SELECT only if participant

---

## 8. 合并前的检查清单

- [ ] 两边 `types.ts` 的字段字面对齐（用 tsc 在合并分支上跑）
- [ ] API 路径契约对齐（本文档 §5 是权威）
- [ ] 所有 mock `merchant_id` / `tenant_id` 硬编码移除
- [ ] Wizard 补齐：location selector (step 4)、hero offer (step 5)、image upload
- [ ] `QRCodeRecord.creator_id` 字段加上
- [ ] `Campaign.applicable_location_ids` + `hero_offer` 字段加上
- [ ] `Location.business_name` 字段加上（用于收据 OCR 匹配）
- [ ] 共享 UI 组件决定去留（是否抽 monorepo 包）
- [ ] 两边登录/Session 机制协调（Supabase Auth 共享）
- [ ] 扫码 landing page（`/scan/[shortCode]`）由谁实现 —— 建议放在共享 public repo
- [ ] creator 端 UI 能显示"本 campaign 适用门店列表"

---

## 9. 当前 merchant 端已完成的内容（便于合并时 context）

- 13 个 merchant 页面 + onboarding 全部用共享 `MerchantShell` 重构
- 8 个共享组件：`StatusBadge`、`TierBadge`、`PageHeader`、`KPICard`、`EmptyState`、
  `FilterTabs`、`Modal`、`ProgressBar`
- 设计系统：Editorial Hard Modern（6 色、Darky + CS Genio Mono、border-radius 0、
  offset shadow、8px grid）
- 归因 mock 数据：`lib/attribution/mock-qr-codes-extended.ts`（6 个 demo QR，**无
  creator_id**，待补）
- 申请者 mock 数据：`lib/data/mock-applications.ts`
- 消息 mock 数据：`lib/messaging/mock-threads.ts`（15 threads，8 campaign-linked）
- Campaign mock 数据：`app/merchant/campaigns/mock.ts`（**无 applicable_location_ids
  / hero_offer**，待补）

---

## 10. 下一步建议执行顺序

1. **先补 mock 数据字段**（merchant 端独立可做，无需等队友）：
   - `Campaign` 加 `applicable_location_ids` + `hero_offer`
   - `QRCodeRecord` 加 `creator_id`
   - `Location` 加 `business_name` + `tenant_id`
2. **前端补 Wizard 的 step 4/5**（门店选择 + 优惠内容）
3. **前端补归因 UI**：scan landing page 的门店列表、campaign 详情的 per-location
   breakdown
4. **把本文档丢给数据 AI** 让它实现 Supabase schema + migration + API routes
5. **合并时与队友对齐**：types.ts diff 比对、API 契约比对、共享组件决定

---

**本文档更新责任**：merchant 端任何 API 端口变更或数据结构变更都要同步到本文档，让
creator 端和数据 AI 能同步对齐。
