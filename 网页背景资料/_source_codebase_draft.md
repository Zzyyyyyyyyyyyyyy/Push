# Push Codebase Handoff for Z

**Date:** 2026-04-18  
**Status:** v5.1 Strategic Hardening underway; Wave 3 UI (56 routes) shipped on `style/v8.2-premium-editorial` branch; real backend integration pending  
**Tech Stack:** Next.js 16.2 + React 19 + Supabase + GSAP + Leaflet

---

## TASK A: Route Groups & Architecture

### Route structure (all under `app/`)

**Protected route groups:**
- `(admin)/` — admin dashboard + fraud/verification/disputes/finance (Supabase auth-gated via `middleware.ts`)
- `(creator)/` — creator portal: dashboard, explore, campaigns, messages, wallet, verify, disputes, earnings, leaderboard, portfolio, calendar, onboarding, settings
- `(merchant)/` — merchant portal: dashboard, applicants, qr-codes, messages, disputes, campaigns, billing, locations, integrations, payments, settings, onboarding
- `(marketing)/` — public: `/pricing`, `/how-it-works`, `/for-creators`, `/case-studies`, `/about`, `/faq`, `/blog`, `/changelog`, `/help`, `/careers`, `/api-docs`, `/press`, `/contact`, `/status`, `/security`, `/trust`, `/referrals`
- `(public)/` — creator/merchant profiles: `/m/[slug]` (merchant), `/c/[handle]` (creator), `/invite/[code]`

**Special routes:**
- `demo/` — role switcher (`/demo`, `/demo/creator`, `/demo/merchant`, `/demo/admin`)
- `scan/[qrId]/` — QR landing page + verification flow
- `explore/` — public campaign discovery (geo-aware)
- `changelog/`, `api/` — structured content + API routes
- `feed.xml`, `rss/`, `sitemap.ts`, `robots.ts`, `opengraph-image.tsx` — SEO infra

### Middleware (`middleware.ts`)

Gating logic:
- Public prefixes: `/_next`, `/favicon`, `/fonts`, `/images`, `/api`, `/demo`, `/scan`, `/explore`
- Creator-protected: `/creator/dashboard`, `/creator/profile`, `/creator/campaigns`, `/creator/earnings`
- Merchant-protected: `/merchant/dashboard`, `/merchant/campaigns`, `/merchant/payments`
- Demo cookie `push-demo-role=creator|merchant|admin` bypasses real Supabase auth (for local testing)
- Unauthenticated → redirects to `/demo`

---

## TASK B: Components Library (key subdirectories)

| Dir | Representative components | Responsibility |
|-----|---------------------------|---|
| `components/creator/` | `CampaignDetailPanel.tsx`, `PushScore.tsx`, `TierBadge.tsx`, `TierCard.tsx`, `FirstPaycheck.tsx` | Creator tier visuals, campaign drill-down, earnings display |
| `components/merchant/` | `SLRWidget.tsx`, `dashboard/`, `campaign-wizard/`, `qr/` | SLR metrics, QR poster preview, campaign setup wizard |
| `components/layout/` | `Header.tsx`, `Footer.tsx`, `CustomCursor.tsx`, `SmoothScroll.tsx`, `BackToTop.tsx`, `LandingInteractivity.tsx` | Global chrome, smooth scroll provider, landing interaction layer |
| `components/messaging/` | `MessageBubble.tsx`, `Composer.tsx`, `ConversationView.tsx`, `ThreadList.tsx` | Creator↔Merchant DMs (localStorage-backed) |
| `components/disputes/` | `DisputeList.tsx`, `DisputeDetail.tsx`, `AdminDisputeTimeline.tsx`, `AdminDecisionPanel.tsx` | Creator/merchant/admin dispute queues |
| `components/search/` | `CommandK.tsx`, `CommandKProvider.tsx` | Global Cmd-K search overlay (mounted in `app/layout.tsx`) |
| `components/ui/` | `Button.tsx`, `BigNumber.tsx`, `StatCard.tsx`, `EmptyState.tsx`, `GhostText.tsx` | Reusable atoms |
| `components/settings/` | `SettingsShell.tsx`, `SettingsSection.tsx`, `InputRow.tsx`, `SelectRow.tsx`, `ToggleRow.tsx` | Settings form layout pattern |
| `components/onboarding/` | `OnboardingShell.tsx`, `ChecklistItem.tsx`, `ProgressDots.tsx` | Multi-step wizard layout |
| `components/neighborhoods/` | `NeighborhoodsMap.tsx`, `NeighborhoodDetailMap.tsx`, `*Loader.tsx` | Leaflet-powered interactive map (30 NYC neighborhoods) |

**Key props (sample):**

`TierCard.tsx`: `{ tier: CreatorTier, isActive: boolean, onClick: () => void }`  
`CampaignDetailPanel.tsx`: `{ campaign: Campaign, creator: Creator, onClose: () => void }`  
`SLRWidget.tsx`: `{ slr: number, activeCampaigns: number, fteMutiplier: number }`  
`CommandK.tsx`: `{ open: boolean, onOpenChange: (open: boolean) => void }`

---

## TASK C: Library (`lib/`) Domain Map

| Dir | Purpose | Key functions |
|-----|---------|---|
| `lib/data/` | Mock types & storage | `types.ts` (Creator, Merchant, Campaign, QRCode, ScanEvent), `mock-store.ts` (localStorage), `api-client.ts` (NEXT_PUBLIC_USE_MOCK flag) |
| `lib/admin/` | Admin queries + rules | `mock-metrics.ts`, `mock-fraud.ts` (10 hard-coded rules), `mock-audit.ts` |
| `lib/attribution/` | QR scan tracking | `track.ts` (ConversionOracle™ logic), `verify.ts` (Claude Vision + OCR mock) |
| `lib/billing/` | Stripe + payouts | `pricing.ts` (v5.1: $15–85 per customer + Retention Add-on), `ledger.ts` (earnings calc) — Stripe not wired |
| `lib/creator/` | Creator-specific | `score.ts` (Push Score calculation), `tiers.ts` (tier thresholds) |
| `lib/merchant/` | Merchant-specific | `slr.ts` (Software Leverage Ratio), `campaign.ts` (campaign builder) |
| `lib/disputes/` | Dispute schemas | `mock-disputes.ts` (creator/merchant view), `mock-admin-disputes.ts` (admin view — different shape!) |
| `lib/supabase/` | DB client setup | `supabase.ts` (browser client), `supabase-server.ts` (server client) — queries mostly not wired |
| `lib/og/` | OG image gen | `template.tsx` (Darky-based OG generator) |
| `lib/blog/`, `lib/changelog/`, `lib/cases/` | Content | Hard-coded post/tag data |
| `lib/neighborhoods/` | NYC geo | 30 Brooklyn/Manhattan neighborhoods with lat/lng + tier info |
| `lib/verify/`, `lib/ai/` | AI/verification | Mock Claude Vision calls (not real) |
| `lib/notifications/`, `lib/messaging/` | Comms | Mock email/SMS (console logs only) |

**Key file:** `lib/tier-config.ts` — single source of truth for 6-tier creator system

---

## TASK D: API Routes (66 endpoints)

**Organization:** `/app/api/{domain}/{resource}/[id]/{action}/route.ts`

| Route | Method | Purpose | Backend status |
|-------|--------|---------|---|
| `POST /api/attribution/scan` | POST | QR scan entry + optional photo | TODO: wire to `ai_verifications` + `qr_scans` |
| `POST /api/attribution/verify` | POST | Claude Vision verification | TODO: wire to `ai_verifications` |
| `POST /api/creator/apply` | POST | Creator applies to campaign | TODO: wire to `applications` |
| `GET /api/creator/explore` | GET | Available campaigns (geo-filtered) | localStorage |
| `POST /api/creator/campaigns/[id]/submissions` | POST | Creator posts content for campaign | localStorage |
| `GET /api/creator/earnings` | GET | Creator payout history | TODO: wire to `payouts` + `billing_ledger` |
| `POST /api/creator/cashout` | POST | Initiate Stripe payout | TODO: Stripe Connect |
| `GET /api/creator/score` | GET | Push Score + tier + next-tier hint | localStorage + `tier-config.ts` |
| `GET /api/creator/leaderboard` | GET | Top creators (geo/category filtered) | mock data |
| `POST /api/merchant/campaigns` | POST | Create campaign | localStorage |
| `GET /api/merchant/applicants` | GET | Creator applications to merchant's campaigns | localStorage |
| `POST /api/admin/fraud/[id]/decision` | POST | Admin marks scan as fraud/legitimate | localStorage |
| `POST /api/admin/verifications/[id]/decision` | POST | Admin approves/rejects verification | localStorage |
| `GET /api/admin/metrics` | GET | DAU, MAU, GMV, SLR, retention curves | mock charts |
| `POST /api/agent/match-creators` | POST | Claude Sonnet agent matches creators to campaign | raw prompt (no memory) |
| `POST /api/contact` | POST | Contact form | console.log only |

All routes have `// TODO: wire to Supabase` comment at mock boundary.

---

## TASK E: Data Models & Schema

### Current Supabase schema (5 migrations, 2 active)

**Base tables** (`20260412000000_initial_schema.sql`):
- `public.users` (mirrors `auth.users`) — id (UUID), email, role ('creator'|'merchant'), created_at
- `public.creators` — id, user_id, name, instagram_handle, location, lat, lng, bio, created_at
- `public.merchants` — id, user_id, business_name, address, lat, lng, contact_email, created_at
- `public.campaigns` — id, merchant_id, title, description, payout (NUMERIC), spots_total, spots_remaining, deadline (DATE), status, lat, lng, created_at
- `public.campaign_applications` — id, creator_id, campaign_id, status ('pending'|'accepted'|'rejected'|'withdrawn'), created_at

**Extended** (`20260412000001_creator_extended.sql`):
- Adds `creators.push_score` (0–100), `creators.tier`, `creators.campaigns_completed`, `creators.earnings_total_cents`, `creators.earnings_pending_cents`

**v5.1 additions**:
- `20260418000000_add_pricing_tier_to_merchants.sql` — adds `merchants.pricing_tier` ('Pilot'|'Standard'|'Premium')
- `20260418000001_add_ai_verifications_and_agent_runs.sql` — adds two new tables:

**ai_verifications** (NEW):
```
id, scan_id (FK qr_scans), merchant_id, receipt_image_url, receipt_image_hash,
scan_lat, scan_lng, vision_response (JSONB), vision_model, vision_latency_ms,
vision_cost_usd, merchant_match_confidence (0–1), amount_extracted, 
geo_distance_meters, verdict ('auto_verified'|'auto_rejected'|'manual_review'|
'human_approved'|'human_rejected'), reviewed_by_human, reviewed_by_user_id,
review_notes, created_at, resolved_at
```

**agent_runs** (NEW):
```
id, merchant_id (nullable), agent_type ('match_creators'|'draft_brief'|'predict_roi'|
'verify_receipt'), input (JSONB), output (JSONB), model_used, latency_ms,
cost_usd, error_code, error_message, created_at
```

### Missing tables (not yet in DB but expected by UI):
- `qr_scans` — referenced by `ai_verifications.scan_id` but migration never creates it
- `qr_codes` — QR-campaign bindings with short_code, scan_count, verified_count, conversion_count
- `applications` — creator→campaign join with status
- `payouts` — creator payout history
- `billing_ledger` — merchant charges + credits
- `disputes` — dual schema (creator/merchant vs admin) not resolved
- `notifications` — email/SMS log
- `verifications` — KYC vendor data (schema TBD)

**RLS policies:** Minimal; `ai_verifications` and `agent_runs` have merchant-scoped SELECT but no public-facing UPDATE/DELETE.

---

## TASK F: Engineering Status

### Recent deliverables (Wave 1–3)
- **Wave 1 (8 routes):** Creator core (dashboard, explore, campaigns, messages, wallet, verify, disputes), merchant core (messages, applicants, qr-codes, disputes)
- **Wave 2 (22 routes):** Marketing pages, admin overview, dispute/fraud/verification queues, blog/help/changelog/status
- **Wave 3 (26 routes):** Creator leaderboard/portfolio/calendar/onboarding, merchant locations/integrations/onboarding, admin users/campaigns/finance, public profiles, neighborhoods (30 NYC), security/trust/referrals pages, SEO infra (sitemap, robots, feed, OG)

### Known bugs

| File | Issue | Impact |
|------|-------|---|
| `app/(admin)/admin/audit-log/page.tsx` | Missing page; CSS shipped without component | `/admin/audit-log` 404 |
| `app/opengraph-image.tsx` | Requires Darky + CSGenioMono TTFs in `public/fonts/` | OG routes error if fonts not committed |
| `components/disputes/` | Dual schema (camelCase vs snake_case) — no adapter layer | Admin and creator views store different shapes |
| `lib/referrals/` | `referrals.css` exists, page dropped from agent | Nav link dead; need page or remove link |
| `middleware.ts` | Demo cookie expires on session end (no Max-Age) | "Stay logged in as creator" resets after close |
| Turbopack cache | Intermittent 500s when `.next/` gets stale | `rm -rf .next` + restart fixes |

### Tech debt

1. **100+ `// TODO: wire to Supabase`** across all `/api/*` routes — all mocks, no real DB calls
2. **No Stripe wire-up** — `/creator/wallet` and `/admin/finance` speak Stripe in comments but no account connected
3. **KYC vendor not chosen** — `/creator/verify` is wizard-complete but `/admin/verifications` assumes 3-field schema (vendor TBD)
4. **QR code generation** — using `api.qrserver.com` public API; needs signed server-side payloads
5. **Email/SMS delivery** — all notifications log to console only (no Resend/Postmark)
6. **Demo data stale** — uses real NYC neighborhood names + fictional merchants; no design-partner brands
7. **Worktree cleanup** — `.claude/worktrees/` holds ~65 dirs from agent parallel runs; safe to delete

### Decisions pending

- **PR #13 timing:** Merge `style/v8.2-premium-editorial` → `main` now or iterate longer?
- **Real Supabase schema:** Design FK relationships, indexes, migration plan
- **Stripe Connect vendor:** Separate flows for creator payout vs merchant subscription
- **KYC vendor pick:** Stripe Identity (fast) vs Persona (better UX) vs custom
- **Dispute arbitration SLA:** Currently "24h" copy unsupported; needs cron/Realtime trigger

---

## TASK G: Dependencies & Configuration

### `package.json` (core stack)
```json
{
  "next": "16.2.3",
  "react": "19.2.4",
  "@supabase/ssr": "^0.10.2",
  "@supabase/supabase-js": "^2.103.0",
  "@anthropic-ai/sdk": "^0.90.0",
  "gsap": "^3.14.2",
  "leaflet": "^1.9.4",
  "lenis": "^1.3.21",
  "react-leaflet": "^5.0.0"
}
```

### Environment variables (`.env.local` template)
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_ANTHROPIC_API_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
NEXT_PUBLIC_USE_MOCK=1  # Toggle mock vs real backend
```

### Build commands
```bash
npm run dev           # Next.js 16 + Turbopack (port 3000)
npm run build         # Production build
npm run start         # Production serve
npm run typecheck     # TSC (run before push, enforced by git hook)
npm run lint          # ESLint (app, components, lib, middleware)
npm run preflight     # typecheck + build
npm run ship          # typecheck + git push
```

### Next.js config (`next.config.ts`)
- Image optimization: AVIF/WebP formats
- Remote pattern whitelists: `images.unsplash.com`, `api.qrserver.com`, `api.dicebear.com`, `avatars.githubusercontent.com`
- Redirects: legacy pricing query params → pilot/performance tiers
- Vercel team: `team_liX7Ifi30IJ4Ty8PqTmuwYt3`; project: `prj_Ejox9v7MkOwztAMVmA0i1srp1z3g`

---

## TASK H: 6-Tier Creator System (`lib/tier-config.ts`)

Exact thresholds + earnings:

| Tier | Push Score | Base rate | Commission | Milestone bonus | Max concurrent | minScore–maxScore |
|------|---|---|---|---|---|---|
| Seed | 0–39 | $0 | 0% | $0 | 1 | "Just getting started" |
| Explorer | 40–54 | $12 | 0% | $0 | 2 | "Building momentum" |
| Operator | 55–64 | $20 | 3% | $15 @ 30 txn/mo | 3 | "Consistent performer" |
| Proven | 65–77 | $32 | 5% | $30 @ 40 txn/mo | 4 | "Track record established" |
| Closer | 78–87 | $55 | 7% | $50 @ 60 txn/mo | 5 | "Elite results maker" |
| Partner | 88+ | $100 | 10% | $80 @ 80 txn/mo | 6 | "Top 1% creator" |

**Special rules:**
- `SEED_UPGRADE_RULE`: 2 campaigns completed + score ≥ 40 → Explorer + $5 cash bonus
- `FAST_TRACK_RULE`: score ≥ 55 + avg merchant rating ≥ 4.0 → skip to Operator
- `DEMOTION_POLICY`: 30-day grace period; commission drops to next-lower tier

**Tier colors** (from v4.1):
- Seed: `#b8a99a` (Clay)
- Explorer: `#8c6239` (Bronze)
- Operator: `#4a5568` (Steel)
- Proven: `#c9a96e` (Champagne Gold)
- Closer: `#9b111e` (Ruby/Flag Red variant)
- Partner: `#1a1a2e` (Obsidian)

---

## TASK I: Brand & Design Compliance

### Design system (ref: `Design.md`)
- **Border radius:** Always `0` (sharp corners); exceptions: map pins `50%`, filter chips, back-to-top button
- **5 brand colors (v5.1):** Flag Red `#c1121f`, Molten Lava `#780000`, Pearl Stone `#f5f2ec` (bg), Deep Space Blue `#003049`, Steel Blue `#669bbc`
- **6th color added v5.1:** Champagne Gold `#c9a96e`
- **Fonts:** Darky (display/headers, preloaded as ExtraLight + Black), CS Genio Mono (body/UI/labels)
- **Spacing:** 8 px grid throughout
- **Background:** Pearl Stone `#f5f2ec` (surfaces: Light `#f5f2ec` → Bright `#fafaf8` → Elevated `#ffffff`)
- **Interactions:** GSAP ScrollTrigger + Lenis smooth scroll; no glassmorphism, no gradients, no rounded corners on cards
- **Mode:** Light mode only
- **References:** ashleybrookecs.com (editorial big type), sanrita.ca (minimal art), Sticky Grid Scroll (progressive reveal)

---

## TASK J: Critical Paths & Next Steps

### For Z's kickoff
1. **Branch state:** `style/v8.2-premium-editorial` is 101 commits ahead of `main` (Wave 1–3 UI complete)
2. **Real backend gap:** Every API route returns localStorage/mock; Supabase schema only 50% designed
3. **Decision needed:** Merge PR #13 now (ship Wave 3) or iterate UI further before backend wire-up?

### P0 actions (immediately)
1. Fix `/admin/audit-log` tech debt (scaffold or remove)
2. Verify fonts in `public/fonts/` (Darky + CSGenioMono TTFs)
3. `npm run build` + `npm run start` smoke test
4. Open PR #13 or continue iterating

### P1 actions (week 1)
1. **Design + build real Supabase schema** — `qr_scans`, `qr_codes`, `applications`, `payouts`, `billing_ledger`, `disputes`, `notifications`, `verifications`
2. **Stripe wire-up** — creator payout (Connect) + merchant subscription (Billing)
3. **KYC vendor pick** — Stripe Identity or Persona
4. **Real QR generation** — signed server-side payloads
5. **Email/SMS** — Resend or Postmark
6. **Mobile QA** — visual breakpoint verification

### Files to coordinate with team
- **Strategy:** `.claude/UPDATE_INSTRUCTIONS_v5.md` (v5.0 base) + `.claude/UPDATE_INSTRUCTIONS_v5_1.md` (v5.1 authority)
- **Engineering:** `.claude/CLAUDE_CODE_V5_1_INSTRUCTIONS.md` (P0–P3 execution checklist)
- **90-day plan:** `.auto-memory/push_v5_1_execution_plan.md`

---

## GOTCHAS FOR Z

- **Demo role cookie:** Not persisted across sessions (no Max-Age). Add if "stay logged in" needed.
- **Turbopack cache:** Restart dev server after `rm -rf .next`; don't clear while running.
- **Dispute schema duplication:** `lib/disputes/mock-*.ts` + two separate page hierarchies. Adapter layer or migration needed.
- **Next.js 16 breaking changes:** `params: Promise<>` in dynamic routes, `ssr: false` imports must live in client components. Already fixed repo-wide.
- **`gh` not authenticated:** Use browser PR creation or run `gh auth login`.

---

**Status:** Ready for handoff to Z. All 56 routes in Wave 1–3 pass typecheck + build. Real backend integration unstarted. Ask Jiaming about v5.1 strategy alignment before major architecture changes.
