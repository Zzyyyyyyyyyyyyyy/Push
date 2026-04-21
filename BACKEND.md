# Backend — 接入手册

> 配套 `goal.md`（产品契约）。这份文档讲**怎么用**、**接口在哪**、**已知坑**。
> 代码位置全部相对于仓库根目录。分支 `claude/elastic-merkle-4dd8d6`。

---

## 1. 本层做了什么

| 交付 | 文件/目录 | 说明 |
|---|---|---|
| DB Schema | `supabase/migrations/001-018_*.sql` | 18 张基础表 + RLS + demo seed |
| DB 扩展 | `supabase/migrations/019_*.sql` | attribution_infra、storage_buckets、threads_denormalize、billing_settings |
| 服务端 Supabase helpers | `lib/supabase/service.ts`、`lib/supabase/tenant.ts` | service-role client + tenant_id 解析 |
| API routes | `app/api/**/route.ts` | 27 个 Next.js Route Handlers（§4 清单） |
| 查询 helpers | `lib/api/*.ts` | 8 个模块 SQL + 校验逻辑 |
| 归因核心 | `lib/attribution/verify/*.ts` + `lib/pdf/poster.ts` | OCR、geo/name 匹配、fraud、last-click、PDF 海报 |
| 前端接缝 | `lib/data/api-client.ts` | mock ↔ real fetch 切换 |

---

## 2. 本地起一套

### 2.1 需要的环境变量
复制 `.env.example` → `.env.local`，填：

```bash
NEXT_PUBLIC_SUPABASE_URL=            # https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=       # anon/publishable key
SUPABASE_SERVICE_ROLE_KEY=           # service role key (server-only; 扫码/核销路由用)
ANTHROPIC_API_KEY=                   # Claude Vision for receipt OCR (verify 路由用，缺省时降级为 manual_review)
```

### 2.2 应用 migrations
用 Supabase CLI（推荐）：
```bash
supabase link --project-ref <your-ref>
supabase db push
```
或本地 postgres：
```bash
for f in supabase/migrations/*.sql; do psql $DATABASE_URL -f "$f"; done
```

所有 migrations 按文件名字典序应用：`001_` → `018_` → `019_*`。`018_seed_demo.sql` 幂等——重复跑不会复制行。

### 2.3 切到真实后端
`lib/data/api-client.ts` 根据 `NEXT_PUBLIC_USE_MOCK` 切换：
- `NEXT_PUBLIC_USE_MOCK=1` → 全走 localStorage mock（离线调前端 UI）
- 未设或 `=0` → 真实 `fetch('/api/...')`（接 Supabase）

### 2.4 dev
```bash
npm install
npm run dev  # port 3931
```

---

## 3. 认证 / 租户解析

`lib/supabase/tenant.ts` 提供两个函数：

| 函数 | 行为 | 用处 |
|---|---|---|
| `getTenantId()` | 读 Supabase Auth JWT 的 `app_metadata.tenant_id`；无 session 回落 `'demo-tenant-001'` | 只读端点、公开接口后端 |
| `requireTenantId()` | 同上但无 session 时 `throw` | 写端点 |

**当前 Supabase Auth 集成状态**：后端已就绪（routes 调 `createServerSupabaseClient()`，RLS 生效），但前端**还没接 signup/login 流程**——需要再建 `/auth/*` 页面 + OAuth 或邮箱登录。在那之前：
- 用 Supabase Dashboard 手动建 `auth.users` 行 + 在 `app_metadata` 加 `{tenant_id: 'demo-tenant-001'}`
- 或接入 Supabase Auth UI（`@supabase/auth-ui-react`）

---

## 4. API 端点清单

### 4.1 Campaign（商家侧）
| 方法 | 路径 | 请求 | 响应 | 文件 |
|---|---|---|---|---|
| GET | `/api/merchant/campaigns` | — | `Campaign[]` | `app/api/merchant/campaigns/route.ts` |
| POST | `/api/merchant/campaigns` | `CampaignCreatePayload`<sup>1</sup> | `Campaign` | 同上 |
| GET | `/api/merchant/campaigns/[id]` | — | `Campaign`（含 `applicable_location_ids`、`hero_offer`） | `app/api/merchant/campaigns/[id]/route.ts` |
| PATCH | `/api/merchant/campaigns/[id]` | `CampaignPatchInput` | `Campaign` | 同上 |
| DELETE | `/api/merchant/campaigns/[id]` | — | `{ok: true}`（实际 `status='cancelled'` 软删） | 同上 |

<sup>1</sup> 类型在 `lib/data/api-client.ts:259`；校验规则见 `lib/api/campaigns.ts`（`applicable_location_ids.length ≥ 1`、每个 id 必须属于 caller 的 tenant、`hero_offer.value` 按 type 校验）。

### 4.2 Applicants（申请审核）
| 方法 | 路径 | 请求 | 响应 |
|---|---|---|---|
| GET | `/api/merchant/applicants` | query: `campaignId`、`status`（逗号分隔 array）、`tiers`、`sort`、`search`、`page`、`limit` | `{data: MockApplication[], total: number}` |
| PATCH | `/api/merchant/applicants/[id]` | `{decision: 'accept'\|'decline'\|'shortlist'}` | `{application, qr_code?}`（accept 时原子插入 qr_codes 行） |
| POST | `/api/merchant/applicants/batch-decision` | `{ids: string[], decision}` | `MockApplication[]` |

### 4.3 QR Codes
| 方法 | 路径 | 请求 | 响应 |
|---|---|---|---|
| GET | `/api/merchant/qr-codes` | query: `campaignId`、`posterType`、`status` | `QRCodeRecord[]` |
| POST | `/api/merchant/qr-codes` | `QRCreateInput`<sup>2</sup> | `QRCodeRecord` |
| GET | `/api/merchant/qr-codes/[id]` | — | `QRCodeRecord` |
| PATCH | `/api/merchant/qr-codes/[id]` | `{disabled?, regenerate?}` | `QRCodeRecord` |
| DELETE | `/api/merchant/qr-codes/[id]` | — | `{deleted: true}` |
| GET | `/api/merchant/qr-codes/[id]/poster` | query: `size=a4\|table-tent\|window-sticker\|cash-register` | `application/pdf` blob（含 QR 图、活动标题、hero offer、适用门店列表） |
| GET | `/api/merchant/qr-codes/[id]/analytics` | query: `from`、`to` | `{scans_by_day, verified_by_day, device_mix, by_location}` |

<sup>2</sup> `lib/data/api-client.ts:246`。

### 4.4 Locations（门店）
| 方法 | 路径 | 请求 | 响应 |
|---|---|---|---|
| GET | `/api/merchant/locations` | — | `Location[]` |
| POST | `/api/merchant/locations` | `{name, business_name, address, lat, lng, hours?, phone?}` | `Location` |
| GET | `/api/merchant/locations/[id]` | — | `Location & {stats: {campaigns, total_scans, verified, revenue}}` |
| PATCH | `/api/merchant/locations/[id]` | 部分字段 | `Location` |

### 4.5 归因（公开，无需登录）
| 方法 | 路径 | 请求 | 响应 |
|---|---|---|---|
| POST | `/api/attribution/scan` | `{short_code, lat?, lng?, accuracy_meters?, device_fingerprint, user_agent?, referrer?, session_id?}` | `{creator, applicable_locations: Location[] with distance_meters, hero_offer, cta_upload_receipt_url}` |
| POST | `/api/attribution/verify` | multipart: `scan_id`、`customer_session_id`、`receipt_image` File | `{verification, redemption_code?}` |

**服务端路径特性**：这两条公开端点用 `lib/supabase/service.ts`（service role），绕过 RLS 写 `qr_scans` / `ai_verifications` / `offer_redemptions`。决策链见 `lib/attribution/verify/`：`ocr.ts` → `name-match.ts` + `geo-match.ts` → `fraud-rules.ts` → `decision.ts` → `last-click.ts`。

对应的公开落地页：`app/scan/[shortCode]/page.tsx`（扫后 landing）+ `app/scan/[shortCode]/verify/page.tsx`（上传收据）。

### 4.6 Analytics / Attribution Summary
| 方法 | 路径 | 请求 | 响应 |
|---|---|---|---|
| GET | `/api/merchant/analytics` | query: `period=7d\|30d\|90d` | `{kpis, time_series, top_campaigns, top_creators, top_locations}` |
| GET | `/api/merchant/attribution/summary` | query: `campaignId`、`creatorId`、`locationId`、`from`、`to` | `AttributionSummary`<sup>3</sup> |

<sup>3</sup> 形状见 `lib/data/api-client.ts:281`，含 `by_creator`、`by_location`、`by_day` 三个 breakdown。

### 4.7 Messages
所有响应 camelCase（`threadId`, `senderId`, `createdAt`, `lastMessage`）。数据库 snake_case，边界转换在 `lib/api/messages.ts`。

| 方法 | 路径 | 请求 | 响应 |
|---|---|---|---|
| GET | `/api/merchant/messages/threads` | query: `filter=all\|unread\|campaigns\|direct` | `Thread[]` |
| GET | `/api/merchant/messages/threads/[id]` | — | `Thread & {messages: Message[]}` |
| POST | `/api/merchant/messages/threads/[id]/messages` | `SendMessagePayload`（去掉 `threadId`） | `Message` |
| PATCH | `/api/merchant/messages/threads/[id]/read` | — | `{ok: true}` |

### 4.8 Billing（Stripe 未接）
| 方法 | 路径 | 请求 | 响应 |
|---|---|---|---|
| GET | `/api/merchant/billing/invoices` | query: `from`、`to` | `Invoice[]` |
| GET | `/api/merchant/billing/invoices/[id]` | — | `Invoice` with line items |
| POST | `/api/merchant/billing/payment-methods` | `{brand, last_four, external_provider?, external_id?}` | `PaymentMethod`（只存 metadata，**不跑 Stripe**） |
| POST | `/api/merchant/billing/topup` | `{amount_cents}` | `WalletTransaction`（**不实际收款**；事务中 INSERT transaction + UPDATE balance） |
| GET | `/api/merchant/payments` | — | `Payment[]` |

### 4.9 Notifications / Settings
| 方法 | 路径 | 请求 | 响应 |
|---|---|---|---|
| GET | `/api/merchant/notifications` | — | `Notification[]` |
| PATCH | `/api/merchant/notifications/[id]/read` | — | `{read_at}` |
| GET | `/api/merchant/settings` | — | `{profile, team, api_keys, notification_prefs}` |
| PATCH | `/api/merchant/settings` | `{section: 'profile'\|'team'\|'api_keys'\|'notification_prefs', data: object}` | 更新后的 section |

---

## 5. 前端怎么用

### 5.1 统一入口
**永远**走 `lib/data/api-client.ts` 的函数，不要直接 `fetch('/api/...')`——这层做了：
- `NEXT_PUBLIC_USE_MOCK=1` 走 localStorage mock
- `ApiResult<T>` 解包
- 参数序列化（comma-delimited array 等）

示例：
```ts
import { api, getAttributionSummary, createCampaign } from '@/lib/data/api-client';

// Campaign 列表
const res = await api.merchant.getCampaigns();
if (res.ok) console.log(res.data); // Campaign[]

// 申请者
const { data, total } = await api.merchant.getApplicants({ campaignId: 'cmp_001' });

// 接受申请（后端原子生成 QR）
const app = await api.merchant.decideApplication('app_123', 'accept');

// 归因汇总（顶层函数，直接返回 unwrapped）
const summary = await getAttributionSummary({ campaignId: 'cmp_001', from: '2026-04-01', to: '2026-04-20' });

// 发布 campaign
const campaign = await createCampaign({
  title: '...', description: '...', /* ... */
  applicable_location_ids: ['loc_1', 'loc_2'],
  hero_offer: { type: 'percent_off', value: 20, max_redemptions_per_customer: 1, max_redemptions_total: null }
});
```

### 5.2 响应约定
Route handler 返回 `NextResponse.json(data)`（裸值）。`apiFetch` 自动包装成：
- 200 → `{ok: true, data}`
- 非 200 → `{ok: false, error, status}`

错误 body 约定：`{error: string}`。

---

## 6. 已知限制 / TODO

| 项目 | 状态 | 文件 |
|---|---|---|
| Supabase Auth signup/login 前端 | ❌ 未接 | `app/auth/**` 待建 |
| Stripe 支付 | ⚠️ 只存 metadata | `app/api/merchant/billing/payment-methods/route.ts` + `topup/route.ts` 都有 `TODO: integrate Stripe` |
| 邮件/短信通知发送 | ❌ 只写 notification 行 | `lib/api/notifications.ts` |
| `requireTenantId()` 错误 → 500（应 401） | ⚠️ 小语义坑 | 所有 route handler try-catch 可改 |
| Receipt OCR 无 `ANTHROPIC_API_KEY` 时 | ✅ 已降级 `manual_review` | `lib/attribution/verify/ocr.ts` |
| Supabase Storage bucket `receipts` | ✅ 自动创建 | `supabase/migrations/019_storage_buckets.sql` |
| PDF 海报 | ✅ 能出（pdf-lib + qrcode） | `lib/pdf/poster.ts`；视觉未细调 |
| Fraud 规则金额异常（商家 90d 中位数） | ⚠️ 历史不足时跳过 | `lib/attribution/verify/fraud-rules.ts` |
| Creator 端 routes（`/api/creator/*`） | ❌ 合作者 B 范围 | 本仓库不做 |

---

## 7. 文件位置速查

```
.env.example                         # 环境变量模板
supabase/
  README.md                          # Supabase setup + table reference
  migrations/001-018_*.sql           # Wave 1 基础 schema + RLS + demo seed
  migrations/019_*.sql               # Wave 2 扩展 (attribution, storage, threads, billing)
lib/
  supabase/service.ts                # service-role client (server-only)
  supabase/tenant.ts                 # getTenantId / requireTenantId
  supabase-server.ts                 # cookie-aware server client (preexisting)
  supabase.ts                        # browser client (preexisting)
  data/api-client.ts                 # 前端统一入口（mock ↔ real 切换）
  data/types.ts                      # Campaign / Application / Location / 其他核心类型
  offers/types.ts                    # HeroOffer / HeroOfferType
  messaging/types.ts                 # Thread / Message / ThreadParticipant
  attribution/mock-qr-codes-extended.ts  # QRCodeRecord 型态
  attribution/verify/{ocr,name-match,geo-match,fraud-rules,last-click,decision}.ts
  attribution/{queries,public-qr,scan-session}.ts   # scan page 支持
  pdf/poster.ts                      # 海报渲染
  api/{campaigns,applicants,locations,analytics,messages,billing,settings,notifications}.ts
                                     # route handler 用的 SQL + 校验 helper
app/api/**                           # 27 个 Route Handlers（§4 清单）
app/scan/[shortCode]/{page,verify/page}.tsx   # 扫码公开落地页
goal.md                              # 产品契约（原始需求）
BACKEND.md                           # 本文档
.claude/plan.md                      # Wave 1/2 实施计划（开发过程产物）
```

---

## 8. 数据流图

```
┌─────────────┐      ┌──────────────┐      ┌──────────────────────────┐
│  Browser    │      │   Next.js    │      │       Supabase           │
│             │      │              │      │                          │
│  Frontend   │ ──→  │ lib/data/    │ ──→  │ Postgres (RLS enforced)  │
│  Component  │      │ api-client   │      │                          │
│             │      │              │      │ ┌──────────────────────┐ │
│  (page/     │      │  USE_MOCK?   │      │ │ campaigns / applications │ │
│   form)     │      │      ↓       │      │ │ qr_codes / qr_scans  │ │
└─────────────┘      │ apiFetch()   │      │ │ ai_verifications     │ │
                     │      ↓       │      │ │ threads / messages   │ │
                     │ /api/merchant│      │ └──────────────────────┘ │
                     │      ↓       │      │                          │
                     │ Route Handler│      │ via supabase-server      │
                     │      ↓       │      │ (cookie session, RLS)    │
                     │ lib/api/...  │      └──────────────────────────┘
                     │      ↓       │
                     │ supabase-    │
                     │ server.ts    │
                     └──────────────┘

公开扫码路径（无 session）：
┌──────────────┐      ┌──────────────┐      ┌──────────────────────────┐
│ Customer     │      │  Next.js     │      │  Supabase (service-role) │
│  (未登录)    │ ──→  │ /api/        │ ──→  │  RLS 绕过，直写 scan     │
│  扫 QR       │      │ attribution/ │      │                          │
│  /scan/{sc}  │      │ scan, verify │      │  Claude Vision 调 OCR    │
└──────────────┘      └──────────────┘      └──────────────────────────┘
```

---

## 9. 下一步建议

1. **接 Supabase Auth 前端**：这是解锁所有 merchant 端 API 的前置。
2. **把 `requireTenantId()` 的 500 → 401** 语义修一下（一次性全局改 `app/api/merchant/**/route.ts` 的 catch 分支）。
3. **Stripe 接入**：先 payment_intents，再 webhook 同步状态到 `billing_invoices`。
4. **邮件/短信 worker**：在 `notifications` 行写入后触发，或用 Supabase Edge Function 定时扫。
5. **合并 creator 端**：合作者 B 的 `/api/creator/*` 完成后，`threads`/`messages` 两边共用同一张表，RLS 需要两边都写对应策略。

---

## 10. 合并前 checklist（对齐合作者 B）

`goal.md §8` 的原始清单已大部分落：
- [x] 两边 `types.ts` 字段对齐（本仓库就是 source of truth）
- [x] API 路径契约对齐（§4 即权威）
- [x] 硬编码 `merchant_id`/`tenant_id` 移除（demo tenant 只在无 session 时回落）
- [x] Wizard 已带 location selector + hero offer（`claude/elastic-merkle-4dd8d6` Wave 2 UI commit）
- [x] `QRCodeRecord.creator_id` ✅
- [x] `Campaign.applicable_location_ids` + `hero_offer` ✅（前者通过 `campaign_locations` 联表，API 响应已展开）
- [x] `Location.business_name` ✅（OCR 匹配用）
- [ ] Supabase Auth 双边共享机制 — **待办**
- [ ] 扫码 landing page 归属 — 本仓库已实现 `/scan/[shortCode]`；建议最终抽公共包
- [ ] 共享 UI 组件（StatusBadge、TierBadge、MessageBubble、QRPosterPreview、LocationCard）decide 抽不抽 monorepo
