# Architecture — 目录结构与职责

> 完整代码树说明。配套 [goal.md](goal.md)（产品契约）、[BACKEND.md](BACKEND.md)（后端接入手册）、[Design.md](Design.md)（视觉系统）。
> 分支：`claude/elastic-merkle-4dd8d6`。

---

## 1. 顶层目录速览

```
elastic-merkle-4dd8d6/
├── app/                    # Next.js 16 App Router — 所有 routes
│   ├── api/                # ← 27 个 Route Handlers（后端）
│   ├── merchant/           # ← 11 个商家后台页面（前端）
│   ├── scan/               # ← 客人扫码公开落地页
│   ├── (creator)/          # ← 旧 creator 端占位（合作者 B 主场）
│   ├── (onboarding)/       # ← 商家初次接入引导
│   ├── page.tsx            # 根页面
│   └── layout.tsx          # 全局 shell
├── components/             # 复用 UI 组件
├── lib/                    # 业务逻辑 + 数据访问
├── public/                 # 静态资源（字体）
├── styles/                 # 全局 CSS
├── supabase/               # DB schema + migrations
├── Design.md               # 视觉设计系统
├── goal.md                 # 产品契约（原始需求）
├── BACKEND.md              # 后端接入手册（本次 Wave 1/2 产出）
├── ARCHITECTURE.md         # 本文档
├── next.config.ts
├── middleware.ts           # 路由中间件（demo role 识别）
├── package.json            # deps + scripts (dev 在 3931 端口)
├── tsconfig.json
└── .claude/                # ECC 本地工具（不入仓）
    └── plan.md             # Wave 实施计划（过程产物）
```

---

## 2. `app/` 路由详解

### 2.1 `app/merchant/` — 商家后台 18 个页面

| 路径 | 文件 | 状态 | 数据源 |
|---|---|---|---|
| `/merchant/dashboard` | `dashboard/page.tsx` | ⚠️ 用 mock-data.ts | 待接 `getAttributionSummary()` |
| `/merchant/campaigns` | `campaigns/page.tsx` | ⚠️ 用 MOCK_CAMPAIGNS | 待接 `api.merchant.getCampaigns()` |
| `/merchant/campaigns/new` | `campaigns/new/page.tsx` | ✅ 用 api-client | `createCampaign()`（5 步 wizard）|
| `/merchant/campaigns/[id]` | `campaigns/[id]/page.tsx` | ✅ 用 api-client | `getAttributionSummary({campaignId})` |
| `/merchant/applicants` | `applicants/page.tsx` | ✅ 用 api-client | `api.merchant.getApplicants()` |
| `/merchant/analytics` | `analytics/page.tsx` | ✅ 用 api-client | `getAttributionSummary()` |
| `/merchant/qr-codes` | `qr-codes/page.tsx` + `QRCodesClient.tsx` | ⚠️ 用 MOCK_QR_CODES | 待接 `api.merchant.qrCodes.list()` |
| `/merchant/locations` | `locations/page.tsx` + `LocationsMap.tsx` | ⚠️ 用 mock-locations | 待接 `api.merchant.getLocations()` |
| `/merchant/locations/[id]` | `locations/[id]/page.tsx` | ⚠️ mock | 同上 |
| `/merchant/messages` | `messages/page.tsx` + `MessagesClient.tsx` | ✅ 用 api-client | `api.merchant.messages.*` |
| `/merchant/billing` | `billing/page.tsx` | ❌ 5 行 stub | **待建**：invoice 列表、topup、支付方式 |
| `/merchant/notifications` | `notifications/page.tsx` | ❌ 5 行 stub | **待建**：通知列表 + mark-read |
| `/merchant/payments` | `payments/page.tsx` | ⚠️ 459 行硬编码 | 待接 `api.merchant.payments()` |
| `/merchant/settings` | `settings/page.tsx` | ⚠️ 1188 行硬编码 | 待接 `api.merchant.settings.*` |
| `/merchant/integrations` + `[slug]` | `integrations/**` | ℹ️ 独立 | 集成市场（非本轮范围）|

### 2.2 `app/api/` — 27 个 Route Handlers（后端）

完整映射见 [BACKEND.md §4](BACKEND.md)。按域分组：

```
app/api/
├── attribution/             # 公开（无登录，service-role 写）
│   ├── scan/route.ts        # POST 扫码事件
│   └── verify/route.ts      # POST 收据核销 + Claude Vision
└── merchant/                # 商家（RLS cookie session）
    ├── campaigns/           # 5.1 — GET/POST/PATCH/DELETE
    │   ├── route.ts
    │   └── [id]/route.ts
    ├── applicants/          # 5.2 — GET/PATCH + batch
    │   ├── route.ts
    │   ├── [id]/route.ts
    │   └── batch-decision/route.ts
    ├── qr-codes/            # 5.3 — 含 poster PDF + analytics
    │   ├── route.ts
    │   └── [id]/
    │       ├── route.ts
    │       ├── poster/route.ts      # ← PDF blob（pdf-lib + qrcode）
    │       └── analytics/route.ts   # ← 单 QR 时序 + 设备分布
    ├── locations/           # 5.4 — GET/POST/PATCH + stats
    │   ├── route.ts
    │   └── [id]/route.ts
    ├── messages/            # 5.5 — threads + messages + read
    │   └── threads/
    │       ├── route.ts
    │       └── [id]/
    │           ├── route.ts
    │           ├── messages/route.ts
    │           └── read/route.ts
    ├── analytics/route.ts             # 5.6 — 仪表盘 KPI
    ├── attribution/summary/route.ts   # 5.6 — 归因汇总
    ├── billing/             # 5.8 — Stripe stub
    │   ├── invoices/
    │   │   ├── route.ts
    │   │   └── [id]/route.ts
    │   ├── payment-methods/route.ts
    │   └── topup/route.ts
    ├── payments/route.ts              # 旧支付查询
    ├── notifications/       # 5.9
    │   ├── route.ts
    │   └── [id]/read/route.ts
    └── settings/route.ts              # 5.10 — section-scoped PATCH
```

### 2.3 `app/scan/[shortCode]/` — 扫码公开落地

| 文件 | 行数 | 干啥 |
|---|---|---|
| `page.tsx` | 740 | 客人扫码/点链接后的 landing — creator 卡、按距离排序的门店列表、hero offer、"上传收据"按钮；页面加载时自动 POST `/api/attribution/scan` 记录扫码 |
| `verify/page.tsx` | 995 | 上传收据 UI — 拍照/选图、提交 multipart 到 `/api/attribution/verify`、展示决策结果（auto_verified / manual_review / auto_rejected）|

两个页都用 `lib/attribution/public-qr.ts` + `lib/attribution/scan-session.ts` 两个 helper。

### 2.4 其他 `app/` 内容

- `app/page.tsx` — 根页面
- `app/layout.tsx` — 全局 shell
- `app/(creator)/creator/**` — 旧 creator 端占位（合作者 B 的工作区，本分支保持空）
- `app/(onboarding)/onboarding/**` — 商家初次接入引导
- `app/creator/**` — 少量遗留 creator 路由（不在本轮范围）

---

## 3. `components/` — UI 组件库

```
components/
├── layout/
│   └── DemoBanner.tsx           # 顶部 demo-role 切换条
├── merchant/
│   ├── shell/
│   │   ├── MerchantShell.tsx    # 商家侧边栏 + 主布局；导航项在这定义
│   │   ├── merchant-shell.css
│   │   └── index.ts
│   ├── shared/                  # ← 8 个共享原子组件
│   │   ├── StatusBadge.tsx      # 状态标签（draft/active/paused/…）
│   │   ├── TierBadge.tsx        # Creator tier 标签（seed → partner）
│   │   ├── PageHeader.tsx       # 每页头部
│   │   ├── KPICard.tsx          # 数据卡
│   │   ├── EmptyState.tsx       # 空态
│   │   ├── FilterTabs.tsx       # 筛选 tab
│   │   ├── Modal.tsx            # 模态
│   │   ├── ProgressBar.tsx      # 进度条
│   │   ├── *.css
│   │   └── index.ts
│   ├── campaign-wizard/         # ← 发布 campaign 5 步向导
│   │   ├── CategoryPicker.tsx
│   │   └── TierSelector.tsx
│   └── qr/
│       └── PosterPreview.tsx    # QR 海报预览组件
├── onboarding/
│   ├── OnboardingShell.tsx
│   ├── ChecklistItem.tsx
│   ├── ProgressDots.tsx
│   └── onboarding.css
└── settings/                    # settings 页专属子组件
```

**设计系统约束**：所有组件遵循 [Design.md](Design.md) — Editorial Hard Modern 风格。`border-radius: 0`、6 色品牌色、Darky + CS Genio Mono 字体、offset shadow、8px grid、仅 light mode。

---

## 4. `lib/` — 业务 + 数据层

### 4.1 前端接缝（frontend ↔ backend）

```
lib/data/
├── api-client.ts        # ★ 核心——唯一调用入口，mock/real 切换
├── types.ts             # Campaign / Creator / Merchant / Location / Application / Payment 等权威类型
├── mock-store.ts        # localStorage 读写抽象（mock 层持久化）
├── mock-applications.ts # 80 条申请者 mock
├── mock-submissions.ts  # Content 提交 mock
├── demo-campaigns-geo.ts# 带 lat/lng 的 campaign mock（用于 explore + map）
└── (其他 demo 文件)
```

### 4.2 后端 helpers（route handlers 用）

```
lib/api/                 # ★ route.ts 的业务 helper 层
├── campaigns.ts         # 489 行 — campaign CRUD + location 校验
├── applicants.ts        # 442 行 — 筛选、decision、short_code 生成 + 重试
├── locations.ts         # 343 行 — CRUD + stats 聚合
├── analytics.ts         # 438 行 — KPI / 时序 / AttributionSummary SQL
├── messages.ts          # 204 行 — camelCase 转换 + participant 合成
├── billing.ts           # 201 行 — invoice 查询 + wallet 事务
├── settings.ts          # 132 行 — section-scoped merge + default 骨架
└── notifications.ts     #  42 行 — list + mark-read
```

### 4.3 Supabase 客户端

```
lib/supabase.ts          # Browser client（preexisting，从 main 沿用）
lib/supabase-server.ts   # Cookie-aware server client（RLS 生效）
lib/supabase/
├── service.ts           # Service-role client（server-only，扫码/核销绕过 RLS）
└── tenant.ts            # getTenantId() / requireTenantId()
```

### 4.4 归因核心逻辑

```
lib/attribution/
├── verify/                      # ← Wave 2B 决策链
│   ├── ocr.ts                   # Claude Vision wrapper（降级：无 API key 返 manual_review）
│   ├── name-match.ts            # Jaccard×0.6 + Levenshtein×0.4
│   ├── geo-match.ts             # Haversine 米级
│   ├── fraud-rules.ts           # MVP 4 条（设备滥用/地理精度/金额异常/非适用门店）
│   ├── last-click.ts            # 30 天窗口 supersede
│   └── decision.ts              # 纯函数：confidence + distance + fraud → decision
├── queries.ts                   # merchant-facing 归因读取
├── public-qr.ts                 # /scan 页用的 short_code 解析
├── scan-session.ts              # 客户端 session_id 持久化（last-click 依赖）
└── mock-qr-codes-extended.ts    # QRCodeRecord 类型源 + mock 数据
```

### 4.5 其他领域

```
lib/messaging/
├── types.ts                 # Thread / Message / ThreadParticipant（camelCase）
├── api-client.ts            # messaging 专用（主要被 messages 页调用）
└── mock-threads.ts

lib/offers/
└── types.ts                 # HeroOffer / HeroOfferType

lib/merchant/
├── mock-locations.ts        # 6 个 NYC 门店 mock（种子数据对齐 supabase seed）
└── mock-public.ts           # 公开 merchant profile（/m/[slug]）

lib/wallet/
└── mock-wallet.ts           # PayoutMethod / Withdrawal / WalletBalance（creator 端主要用）

lib/pdf/
└── poster.ts                # QR 海报 PDF 渲染器（pdf-lib + qrcode）

lib/data/api-client.ts       # ★ 前端统一入口（重要到再列一次）
lib/demo-data.ts             # DEMO_CAMPAIGNS / DEMO_CREATOR / DEMO_PAYOUTS
lib/demo.ts / demo-onboarding.ts
```

---

## 5. `supabase/` — DB schema

```
supabase/
├── README.md                # 应用顺序、env、本地 reset
└── migrations/
    ├── 001_init_extensions.sql       # pgcrypto, citext
    ├── 002_tenants.sql
    ├── 003_locations.sql             # ← 含 tenant_id + business_name 列
    ├── 004_campaigns.sql             # ← 含 creator_tier, campaign_status enums
    ├── 005_campaign_locations.sql    # ← junction table（一 campaign 多 location）
    ├── 006_hero_offers.sql           # ← 1:1 to campaigns
    ├── 007_applications.sql          # ← 含 creators + merchants 基础表
    ├── 008_qr_codes.sql              # ← 含 creator_id 列 + short_code unique
    ├── 009_qr_scans.sql              # ← P0 表：记录每次扫码
    ├── 010_ai_verifications.sql      # ← 含 matched_location_id
    ├── 011_offer_redemptions.sql     # 1:1 to auto_verified verifications
    ├── 012_threads_messages.sql
    ├── 013_notifications.sql
    ├── 014_billing.sql               # invoices + payment_methods + wallet_*
    ├── 015_settings.sql              # merchant_settings 聚合表（jsonb sections）
    ├── 016_agent_runs.sql            # OCR 缓存 + 决策审计
    ├── 017_rls_policies.sql          # ← 全量 RLS（deny-default）
    ├── 018_seed_demo.sql             # 幂等 demo seed（1 tenant / 1 merchant / 6 NYC / 2 campaign）
    ├── 019_attribution_infra.sql     # Wave 2B — 归因附加基础设施
    ├── 019_billing_settings_extensions.sql  # Wave 2D — payments 表 + invoice line items + topup RPC
    ├── 019_storage_buckets.sql       # Wave 2B — `receipts/` bucket 幂等创建
    └── 019_threads_denormalize.sql   # Wave 2C — last_message_* 列 + trigger
```

---

## 6. 数据流

```
┌──────────────────┐
│  浏览器（商家）   │
│                  │
│  前端 page.tsx   │
│      ↓           │
│ api.merchant.X() │── 经 lib/data/api-client.ts ──┐
└──────────────────┘                              │
                                                   │ USE_MOCK? 
                                                   │  yes → localStorage mock
                                                   │  no  → fetch('/api/merchant/...')
                                                   ↓
┌──────────────────────────────────────────────────────────┐
│  Next.js Route Handler (app/api/merchant/**/route.ts)     │
│      ↓                                                    │
│  lib/api/X.ts（业务 helper）                              │
│      ↓                                                    │
│  createServerSupabaseClient()  ← cookie session，RLS 生效  │
│      ↓                                                    │
│  Supabase Postgres                                        │
└──────────────────────────────────────────────────────────┘

公开扫码路径（无登录）：
┌──────────────────┐
│  浏览器（客人）   │
│                  │
│  /scan/[shortCode]           ← page.tsx
│      ↓ auto POST             
│  /api/attribution/scan       ← 写 qr_scans（service-role）
│                  │
│  点"上传收据"     │
│      ↓           │
│  /scan/[shortCode]/verify    ← verify/page.tsx
│      ↓ POST multipart
│  /api/attribution/verify     ← OCR→match→fraud→decision→写 ai_verifications
└──────────────────┘
```

---

## 7. 关键约定

1. **类型权威源**：`lib/data/types.ts`、`lib/messaging/types.ts`、`lib/offers/types.ts`、`lib/attribution/mock-qr-codes-extended.ts`。DB 列与 TS 字段、PG enum 与 TS union 必须 byte-exact 对齐。
2. **Money 全用 cents**：`bigint`，前端也是整数 cents，UI 层才做显示转换。
3. **IDs**：`uuid` PK，`short_code` 是 8-char base62 可见码。
4. **RLS 默认拒绝**：每张表 `enable row level security`，policies 在 `017_rls_policies.sql` 集中。
5. **前端调用入口唯一**：`lib/data/api-client.ts` — 页面不直接 `fetch` 或直接 import mock 文件。
6. **Route 响应裸值**：`NextResponse.json(data)`，`apiFetch()` 自动包成 `ApiResult<T>`。
7. **camelCase 在 messaging 边界**：DB 是 snake_case，`lib/api/messages.ts` 转换。
8. **公开端点用 service-role**：`/api/attribution/scan|verify` 绕过 RLS 写表；商家端点用 cookie session client。

---

## 8. 已删除（2026-04-20）

- `app/merchant/disputes/**`、`lib/disputes/**`、`components/disputes/**`、`MerchantShell` 侧边栏 Disputes 项 — **goal.md 从未列 disputes**，保留前端无对应后端，删除减少维护负担。如果后续要重新引入，从 git 历史恢复即可。

---

## 9. 开发者一眼上手

1. 读 [goal.md](goal.md) — 产品契约
2. 读 [BACKEND.md](BACKEND.md) — 后端接入 + API 清单
3. 读 [Design.md](Design.md) — 视觉系统约束
4. 本文档 §2.1 看前端页面状态，决定下一个要接的页
5. 本文档 §4.2 看每个 route handler 对应的业务 helper
6. 改代码前运行 `npm run dev`（端口 3931），改完运行 `npx tsc --noEmit` 必须 exit 0
