# 10 · Product Architecture — Next.js 16 + Supabase + 66 APIs

**Authority：** `/mnt/Push/.claude/CLAUDE_CODE_V5_1_INSTRUCTIONS.md` + `/mnt/Push/.claude/schema-v1.md` + `/mnt/Push/.claude/handoff-v8.3.md`
**Read time：** 35 min

---

## 0. TL;DR

- **3 仓库现状：** `/mnt/Push`（Next.js 主库）/ `/mnt/Push_Portal`（静态 HTML 门户）/ `/mnt/Project Push`（战略文档）
- **代码分支：** `style/v8.2-premium-editorial` 领先 `main` ~101 commits (Wave 1-3 UI done, 56 routes)
- **后端现状：** 66 API endpoints 基本都是 mock，`// TODO: wire to Supabase` 遍布
- **数据库：** 5 migrations, 2 applied, 2 待执行（`qr_scans` 表未创建但被引用）

---

## 1. Tech Stack 全表

| Layer | Tech | Version | Role |
|---|---|---|---|
| Framework | Next.js | 16.2.3 | App Router + Turbopack |
| React | React | 19.2.4 | Server + Client Components |
| DB | Supabase | SSR 0.10.2 / JS 2.103 | Postgres + Auth + Storage + RLS |
| AI | Anthropic SDK | 0.90.0 | Claude Vision + Sonnet |
| Map | Leaflet | 1.9.4 | 30 NYC neighborhoods |
| Map React | react-leaflet | 5.0.0 | Bindings |
| Animation | GSAP | 3.14.2 | ScrollTrigger |
| Smooth scroll | Lenis | 1.3.21 | — |
| Styling | Vanilla CSS | — | Not Tailwind |
| Build | Turbopack | (Next 16) | Dev + prod |
| Deploy | Vercel | team `team_liX7Ifi30IJ4Ty8PqTmuwYt3` | Project `prj_Ejox9v7MkOwztAMVmA0i1srp1z3g` |
| Payments | Stripe | TBD (not wired) | Connect + Billing |
| KYC | TBD | Stripe Identity / Persona / custom | — |
| Email/SMS | Console logs only | Resend or Postmark? | TBD |
| QR gen | `api.qrserver.com` | public API | M1: replace with signed |

---

## 2. 仓库拓扑

### `/mnt/Push` — Main Next.js codebase

**分支：**
- `main` — stable, Wave 0 baseline
- `style/v8.2-premium-editorial` — **working branch**, ~101 commits ahead

**Top-level dirs：**
```
app/              # App Router routes
components/       # Reusable components
lib/              # Business logic, data, API clients
public/           # Fonts, images, icons, manifest
styles/           # Global CSS + tokens
supabase/         # Migrations
middleware.ts     # Auth gating
next.config.ts
tsconfig.json
package.json
.claude/          # AI instructions, schemas, handoffs
Design.md         # Design system (v5.1 authority)
CLAUDE.md         # Workspace rules for Claude Code
```

### `/mnt/Push_Portal` — Static GitHub Pages

- Standalone public portal site
- `index.html`, `pitch-deck.html`, etc.
- URL: `https://jiamingw-official.github.io/Push_Portal/`
- **与主产品设计系统割裂**（用的是 v5.0 / earlier），v5.1 alignment 未同步
- 暂不处理（not beachhead critical）

### `/mnt/Project Push` — Strategy repo

- 本 Z-Handoff 包所在地
- 战略 docx / pptx / 研究文档
- 无代码

---

## 3. Route Groups（`/app/`）

Next.js 16 App Router，用 `(groupName)/` 语法分组。

### 3.1 Protected route groups

| Group | Prefix | Auth | Key Routes |
|---|---|---|---|
| `(admin)/` | `/admin/*` | admin JWT | dashboard, fraud, verifications, disputes, finance, users, campaigns, audit-log, disclosure-audits |
| `(creator)/` | `/creator/*` | creator session | dashboard, explore, campaigns, messages, wallet, verify, disputes, earnings, leaderboard, portfolio, calendar, onboarding, settings, equity-pool |
| `(merchant)/` | `/merchant/*` | merchant session | dashboard, applicants, qr-codes, messages, disputes, campaigns, billing, locations, integrations, payments, settings, onboarding |
| `(marketing)/` | `/*` | public | /pricing, /how-it-works, /for-creators, /case-studies, /about, /faq, /blog, /changelog, /help, /careers, /api-docs, /press, /contact, /status, /security, /trust, /referrals, /conversion-oracle/accuracy |
| `(public)/` | `/*` | public | /m/[slug] (merchant), /c/[handle] (creator), /invite/[code] |

### 3.2 Special routes

| Path | Purpose |
|---|---|
| `demo/*` | Role switcher — `/demo`, `/demo/creator`, `/demo/merchant`, `/demo/admin` |
| `scan/[qrId]/` | QR landing + verification flow |
| `explore/` | Public campaign discovery (geo-aware) |
| `api/*` | 66 API routes |
| `feed.xml`, `rss/`, `sitemap.ts`, `robots.ts` | SEO |
| `opengraph-image.tsx` | Dynamic OG image gen (Darky fonts required) |

### 3.3 Middleware logic（`/middleware.ts`）

```typescript
const publicPrefixes = ['/_next','/favicon','/fonts','/images','/api','/demo','/scan','/explore']
const creatorProtected = ['/creator/dashboard','/creator/profile','/creator/campaigns','/creator/earnings']
const merchantProtected = ['/merchant/dashboard','/merchant/campaigns','/merchant/payments']

// Demo cookie bypass for local dev
if (cookies.get('push-demo-role')) return next() // skip auth

// Redirect unauthenticated to /demo
if (protected && !session) redirect('/demo')
```

**Known issue：** Demo cookie 无 `Max-Age`，会话结束过期（tech debt ticket PR-XX）。

---

## 4. Components Library

### 4.1 目录 + 代表组件

| Dir | Components | Responsibility |
|---|---|---|
| `components/creator/` | `CampaignDetailPanel`, `PushScore`, `TierBadge`, `TierCard`, `FirstPaycheck`, `TierUpgradeModal` (TBD) | Creator tier visuals, campaign drill |
| `components/merchant/` | `SLRWidget`, `dashboard/*`, `campaign-wizard/*`, `qr/*` | SLR metrics, QR poster, wizard |
| `components/layout/` | `Header`, `Footer`, `CustomCursor`, `SmoothScroll`, `BackToTop`, `LandingInteractivity` | Global chrome |
| `components/messaging/` | `MessageBubble`, `Composer`, `ConversationView`, `ThreadList` | Creator↔Merchant DMs (localStorage-backed) |
| `components/disputes/` | `DisputeList`, `DisputeDetail`, `AdminDisputeTimeline`, `AdminDecisionPanel` | Queues |
| `components/search/` | `CommandK`, `CommandKProvider` | Cmd-K overlay |
| `components/ui/` | `Button`, `BigNumber`, `StatCard`, `EmptyState`, `GhostText` | Atoms |
| `components/settings/` | `SettingsShell`, `SettingsSection`, `InputRow`, `SelectRow`, `ToggleRow` | Settings layout |
| `components/onboarding/` | `OnboardingShell`, `ChecklistItem`, `ProgressDots` | Multi-step wizard |
| `components/neighborhoods/` | `NeighborhoodsMap`, `NeighborhoodDetailMap`, `*Loader` | Leaflet 30 NYC |

### 4.2 代表 props

```typescript
// components/creator/TierCard.tsx
interface TierCardProps {
  tier: CreatorTier // 'seed' | 'explorer' | 'operator' | 'proven' | 'closer' | 'partner'
  isActive: boolean
  onClick: () => void
}

// components/creator/CampaignDetailPanel.tsx
interface CampaignDetailPanelProps {
  campaign: Campaign
  creator: Creator
  onClose: () => void
}

// components/merchant/SLRWidget.tsx
interface SLRWidgetProps {
  slr: number
  activeCampaigns: number
  fteMutiplier: number
}

// components/search/CommandK.tsx
interface CommandKProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}
```

---

## 5. Library（`/lib/`）Domain Map

### 5.1 30+ subdirs, core reasoning

| Dir | Purpose | Key files |
|---|---|---|
| `lib/data/` | Mock types & storage | `types.ts`, `mock-store.ts`, `api-client.ts` (with `NEXT_PUBLIC_USE_MOCK` flag) |
| `lib/admin/` | Admin queries + fraud rules | `mock-metrics.ts`, `mock-fraud.ts` (10 rules), `mock-audit.ts` |
| `lib/attribution/` | QR scan, verify | `track.ts` (ConversionOracle logic), `verify.ts` (Claude Vision + OCR mock) |
| `lib/billing/` | Stripe + payouts | `pricing.ts` (v5.1: $15-85 + Retention), `ledger.ts` (earnings calc) — Stripe not wired |
| `lib/creator/` | Creator-specific | `score.ts` (Push Score calc), `tiers.ts` (tier thresholds) |
| `lib/merchant/` | Merchant-specific | `slr.ts` (SLR calc), `campaign.ts` (campaign builder) |
| `lib/disputes/` | Dispute schemas | `mock-disputes.ts` (creator/merchant view), `mock-admin-disputes.ts` (admin — **different shape**) |
| `lib/supabase/` | DB client | `supabase.ts` (browser), `supabase-server.ts` (server) — queries mostly not wired |
| `lib/og/` | OG image gen | `template.tsx` (Darky-based gen) |
| `lib/blog/`, `lib/changelog/`, `lib/cases/` | Content | Hard-coded |
| `lib/neighborhoods/` | NYC geo | 30 Brooklyn/Manhattan neighborhoods |
| `lib/verify/`, `lib/ai/` | AI | Mock Claude Vision (not real) |
| `lib/notifications/`, `lib/messaging/` | Comms | Mock email/SMS (console logs) |

### 5.2 关键 single-source 文件

**`/mnt/Push/lib/tier-config.ts`** — 6-tier creator system authoritative config。

```typescript
export const TIER_CONFIG = {
  seed:    { color: '#b8a99a', minScore: 0,  rate: {coffee:10, coffee_plus:20, ...}, commission: 0 },
  explorer:{ color: '#8c6239', minScore: 40, rate: {coffee:12, coffee_plus:25, ...}, commission: 0 },
  operator:{ color: '#4a5568', minScore: 55, rate: {...}, commission: 0.03, milestone: {threshold:30, bonus:15} },
  proven:  { color: '#c9a96e', minScore: 65, retainer: 800, bonus: {coffee_plus:25}, ... },
  closer:  { color: '#9b111e', minScore: 78, retainer: 1800, bonus:40, rev_share: 0.15, equity: 0.0002 },
  partner: { color: '#1a1a2e', minScore: 88, retainer: 3500, bonus:60, rev_share: 0.20, equity: [0.0005, 0.002] },
}
```

---

## 6. API Routes (`/app/api/*`) — 66 endpoints

### 6.1 组织模式

```
/app/api/{domain}/{resource}/[id]/{action}/route.ts
```

### 6.2 关键 endpoints

| Route | Method | Purpose | Backend status |
|---|---|---|---|
| `POST /api/attribution/scan` | POST | QR scan entry | TODO: wire to `ai_verifications` + `qr_scans` |
| `POST /api/attribution/verify` | POST | Claude Vision verify | TODO: wire to `ai_verifications` |
| `POST /api/creator/apply` | POST | Creator → campaign | TODO: wire to `applications` |
| `GET /api/creator/explore` | GET | Campaigns (geo-filtered) | localStorage |
| `POST /api/creator/campaigns/[id]/submissions` | POST | Creator posts | localStorage |
| `GET /api/creator/earnings` | GET | Payout history | TODO: wire `payouts` + `billing_ledger` |
| `POST /api/creator/cashout` | POST | Stripe payout | TODO: Stripe Connect |
| `GET /api/creator/score` | GET | Push Score + tier | localStorage + tier-config |
| `GET /api/creator/leaderboard` | GET | Top creators (geo/category) | mock |
| `POST /api/merchant/campaigns` | POST | Create campaign | localStorage |
| `GET /api/merchant/applicants` | GET | Creator applications | localStorage |
| `POST /api/admin/fraud/[id]/decision` | POST | Admin fraud decision | localStorage |
| `POST /api/admin/verifications/[id]/decision` | POST | Verify decision | localStorage |
| `GET /api/admin/metrics` | GET | DAU/MAU/GMV/SLR | mock |
| `POST /api/agent/match-creators` | POST | Claude agent | raw prompt (no memory) |
| `POST /api/contact` | POST | Form | console.log only |

**Pattern：** 66 routes 几乎都有 `// TODO: wire to Supabase` 注释 at mock boundary。

### 6.3 Route groups by domain

```
/api/
  admin/*         (14 routes)
  agent/*         (4 routes: match-creators, draft-brief, predict-roi, verify-receipt)
  attribution/*   (3 routes: scan, verify, stats)
  contact/*       (1 route)
  creator/*       (11 routes)
  disputes/*      (3 routes)
  merchant/*      (10 routes)
  search/*        (1 route)
  status/*        (1 route)
  threads/*       (3 routes: thread messages)
  v1/*            (stable external API, 15 routes)
```

---

## 7. Data Models & Schema

### 7.1 Migrations 状态

```
supabase/migrations/
  20260412000000_initial_schema.sql      ✅ Applied
  20260412000001_creator_extended.sql    ✅ Applied
  20260418000000_add_pricing_tier_to_merchants.sql    ⏳ Pending
  20260418000001_add_ai_verifications_and_agent_runs.sql  ⏳ Pending
```

**Tables ⚠️ referenced but not created：**
- `qr_scans` — `ai_verifications.scan_id` 引用但 migration 未定义 (P0 fix)
- `qr_codes` — QR-campaign binding (P0)
- `applications` — creator→campaign join
- `payouts` — creator payout ledger
- `billing_ledger` — merchant charges + credits
- `disputes` — dual schema (creator/merchant vs admin) not resolved
- `notifications` — email/SMS log
- `verifications` — KYC vendor data (schema TBD)

### 7.2 核心 tables 概览

**`public.users`** (mirrors `auth.users`)
- id (UUID), email, role ('creator'|'merchant'|'admin'), created_at

**`public.creators`**
- id, user_id (FK), name, instagram_handle, location, lat, lng, bio
- `push_score` NUMERIC(5,2), `tier` TEXT, `campaigns_completed` INT
- `earnings_total_cents` BIGINT, `earnings_pending_cents` BIGINT

**`public.merchants`**
- id, user_id, business_name, address, lat, lng, contact_email
- `pricing_tier` ('Pilot'|'Standard'|'Premium') [v5.1]
- `vertical` ('coffee'|'coffee_plus'|'dessert'|'fitness'|'beauty'|'retail'|'other')

**`public.campaigns`**
- id, merchant_id, title, description, payout NUMERIC, spots_total, spots_remaining
- deadline DATE, status ('draft'|'pending_approval'|'compliance_review'|'active'|'paused'|'completed'|'cancelled')
- lat, lng, created_at

**`public.campaign_applications`**
- id, creator_id, campaign_id, status ('pending'|'accepted'|'rejected'|'withdrawn'), created_at

**`public.ai_verifications`** (v5.1 migration pending)
- id, scan_id FK, merchant_id, receipt_image_url, receipt_image_hash
- scan_lat, scan_lng
- vision_response JSONB, vision_model, vision_latency_ms, vision_cost_usd
- merchant_match_confidence, amount_extracted, geo_distance_meters
- verdict (5 states), reviewed_by_human BOOLEAN, reviewed_by_user_id, review_notes
- created_at, resolved_at

**`public.agent_runs`** (v5.1 migration pending)
- id, merchant_id (nullable), agent_type ('match_creators'|'draft_brief'|'predict_roi'|'verify_receipt')
- input JSONB, output JSONB, model_used, latency_ms, cost_usd
- error_code, error_message, created_at

### 7.3 RLS Policies

**Minimal (M1 expansion needed)：**
- `creators`, `merchants`: SELECT = own row only
- `campaigns`: SELECT = own merchant OR public if status='active'
- `ai_verifications`: SELECT = own merchant only (no UPDATE/DELETE for public)
- `agent_runs`: SELECT = own merchant + admin

---

## 8. Branch State & Wave History

### 8.1 Branches

- `main` — stable baseline, Wave 0 (basic scaffolding)
- `style/v8.2-premium-editorial` — **active**, 101 commits ahead
  - Wave 1: 8 routes (Creator + Merchant core)
  - Wave 2: 22 routes (Marketing + Admin queues + Blog/Help/Changelog/Status)
  - Wave 3: 26 routes (Creator portfolio/leaderboard, Merchant integrations/locations, Admin users/campaigns/finance, public profiles, 30-neighborhood map, SEO infra)

**PR #13 pending：** `style/v8.2-premium-editorial` → `main`。Decision: merge now vs iterate more?

### 8.2 命令 check

```bash
# 确认分支 lead
cd /mnt/Push && git log --oneline main..style/v8.2-premium-editorial | wc -l

# check remote sync
git fetch origin && git status

# 禁用词 grep
grep -rEi "agency|marketplace|influencer|\\$19\\.99|\\$40 flat|performance.based" \
  app/ components/ lib/ --include="*.tsx" --include="*.ts" --include="*.md"
# 期望：0 行
```

---

## 9. Known Bugs

| File | Issue | Impact | Priority |
|---|---|---|---|
| `app/(admin)/admin/audit-log/page.tsx` | Missing page; CSS shipped without component | `/admin/audit-log` 404 | P0 |
| `app/opengraph-image.tsx` | Requires Darky + CSGenioMono TTFs in `public/fonts/` | OG routes error if fonts not committed | P0 |
| `components/disputes/` | Dual schema (camelCase vs snake_case), no adapter | Admin + creator views store different shapes | P1 |
| `lib/referrals/` | `referrals.css` exists, page dropped from agent | Nav link dead | P1 |
| `middleware.ts` | Demo cookie expires on session end (no Max-Age) | "Stay logged in" breaks | P2 |
| Turbopack cache | Intermittent 500s on stale `.next/` | `rm -rf .next` + restart fixes | Dev only |

---

## 10. Tech Debt (critical)

1. **100+ `// TODO: wire to Supabase`** — 全部 API routes mocked
2. **No Stripe wire-up** — `/creator/wallet`, `/admin/finance` 仅 comments
3. **KYC vendor not chosen** — `/creator/verify` wizard complete, but `/admin/verifications` 3-field schema assumed
4. **QR code generation** — 用 `api.qrserver.com` 公共 API；需要 signed server-side
5. **Email/SMS delivery** — all notifications console-only (no Resend/Postmark)
6. **Demo data stale** — real NYC neighborhoods + fictional merchants (no real partner data)
7. **Worktree cleanup** — `.claude/worktrees/` holds ~65 agent-run dirs；safe to delete

---

## 11. 工程决策待定

- **PR #13 timing** — Merge `style/v8.2-premium-editorial` → `main` now or iterate?
- **Real Supabase schema** — FK relationships, indexes, migration plan for M1
- **Stripe Connect vendor** — Separate flows creator payout vs merchant subscription
- **KYC vendor** — Stripe Identity (fast) / Persona (UX) / custom
- **Dispute arbitration SLA mechanism** — "24h" 文案无支撑, 需 cron/Realtime trigger
- **Mobile responsive** — breakpoints 未 QA 过

---

## 12. 环境变量

`.env.local` template：

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Anthropic
NEXT_PUBLIC_ANTHROPIC_API_KEY=

# Stripe (not wired yet)
STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=

# Dev toggle
NEXT_PUBLIC_USE_MOCK=1  # Toggle mock vs real backend
```

---

## 13. 关键命令 runbook

```bash
# Dev
cd /mnt/Push
npm run dev              # localhost:3000 (Turbopack)
npm run build            # prod build
npm run start            # prod serve

# Checks
npm run typecheck        # TSC (pre-commit hook enforces)
npm run lint             # ESLint on app, components, lib, middleware
npm run preflight        # typecheck + build
npm run ship             # typecheck + git push

# DB (when real Supabase)
npx supabase db reset    # local only
npx supabase migration new <name>
npx supabase db push     # to remote

# Worktree cleanup (safe)
rm -rf .claude/worktrees/

# Stale Next cache
rm -rf .next && npm run dev
```

---

## 14. 对 Z 的 kickoff checklist

### Day 1
- [ ] `git checkout style/v8.2-premium-editorial`
- [ ] `npm install && npm run dev`
- [ ] Visit `/demo`, explore all 3 roles
- [ ] Read `/mnt/Push/.claude/CLAUDE_CODE_V5_1_INSTRUCTIONS.md`
- [ ] Read `/mnt/Push/.claude/schema-v1.md`
- [ ] Read `/mnt/Push/.claude/handoff-v8.3.md` (latest engineering state)

### Day 2-3
- [ ] Fix `/admin/audit-log` (P0)
- [ ] Verify fonts in `public/fonts/` (P0)
- [ ] `npm run preflight` smoke test
- [ ] Open PR #13 decision conversation with Jiaming

### Week 1
- [ ] 设计 Supabase schema expansion (missing 8 tables)
- [ ] Claude Vision 实接入 replacing mock
- [ ] `qr_scans` + `qr_codes` migrations
- [ ] Stripe Connect wire-up plan
- [ ] KYC vendor decision meeting

### Week 2-4
- [ ] ConversionOracle v1 pipeline (Stage 1: Claude zero-shot + rule engine)
- [ ] DisclosureBot MVP (pre-publish compliance check)
- [ ] Dispute schema adapter
- [ ] Real email (Resend) for notifications
- [ ] 手机 breakpoint QA

---

## 15. 代码风格 & 提交惯例

**从 `/mnt/Push/CLAUDE.md` + 项目历史：**

- 代码简洁可读，不过度工程化
- 优先 vanilla CSS（不是 Tailwind）
- 仅逻辑不明显时加注释
- Commit prefix: `feat:` / `fix:` / `style:` / `refactor:` / `chore:` / `docs:`
- 每 commit 前 `npm run typecheck` 必过
- PR 描述包含 "What / Why / Testing"
- 每个 task 结束检查 `Design.md` 是否需要更新

**Branch 命名：**
- `style/*` for UI
- `feat/*` for new features
- `fix/*` for bug fixes
- `hot/*` for hotfixes (rare)

---

**下一份：** [11_DESIGN_SYSTEM.md](./11_DESIGN_SYSTEM.md) — v5.1 design tokens + 组件规范
