# Backend Data Layer — Implementation Plan

**Spec**: `goal.md` §4–7
**Branch**: `claude/elastic-merkle-4dd8d6` (worktree)
**State**: No migrations, no API routes, no service-role client. Fully greenfield backend.

## Design principles (apply to all subagents)

1. **Preserve `lib/data/api-client.ts` signatures.** Backend agents **do NOT touch** this file. Claude does the final mock→fetch swap after Wave 2 returns. Every agent must document the exact endpoint URL + request/response shapes they expose.
2. **Next.js 16 App Router conventions**: Route Handlers in `app/api/**/route.ts` with named `GET`/`POST`/`PATCH`/`DELETE` exports. Use `NextRequest`/`NextResponse`. Async `params` per Next 16.
3. **Server clients**:
   - RLS-respecting routes (merchant-authenticated) → `lib/supabase-server.ts` (cookie session).
   - Public / service-role routes (scan, verify, admin backfill) → new `lib/supabase/service.ts` (server-only, never imported from `'use client'`).
4. **Return shape**: match `ApiResult<T>` from `lib/data/types.ts` — `{ ok: true, data }` on success, `{ ok: false, error, status }` on failure. Route handlers return JSON with the same shape and appropriate HTTP status.
5. **Validation**: manual type guards on request bodies. Reject with 400 on schema violation, 401 on missing session, 403 on tenant mismatch, 404 on missing row, 422 on business-rule violation (e.g., `applicable_location_ids` empty).
6. **tenant_id resolution**: read from Supabase Auth JWT claim `app_metadata.tenant_id` when session exists; fall back to `'demo-tenant-001'` for local dev. Helper in `lib/supabase/tenant.ts` (Wave 1 ships this).
7. **Money**: store in **integer cents** everywhere (`bigint`). `budget_total`, `revenue_attributed`, `fixed_amount` offer value all cents. Convert at UI boundary only.
8. **IDs**: `uuid` primary keys via `gen_random_uuid()`. Public-facing `short_code` on `qr_codes` is 8-char base62, unique.
9. **Timestamps**: every table has `created_at`, `updated_at` with `trigger_set_updated_at`.
10. **No soft deletes** (per `.claude/schema-v1.md` §5). `campaigns.status = 'cancelled'` preserves history.
11. **RLS: deny by default.** Every new table: `alter table … enable row level security;` + explicit policies.
12. **Never break frontend**: Wave 2 agents must match the endpoint paths in `goal.md` §5 exactly.

## Architecture

```
Browser
  │
  ├─ (authenticated merchant)
  │    lib/data/api-client.ts (fetch)
  │      → /api/merchant/* (Route Handler)
  │         → lib/supabase-server.ts (RLS-respecting, cookie session)
  │            → Supabase Postgres (RLS enforced)
  │
  └─ (public scan/verify, no login)
       /api/attribution/* (Route Handler)
         → lib/supabase/service.ts (service-role, server-only)
            → Supabase Postgres (RLS bypassed by service role)

Claude Vision OCR (attribution verify) — new dep @anthropic-ai/sdk
   server-only, env var ANTHROPIC_API_KEY
```

## Wave 1 — Foundation (1 agent, serial, no worktree)

### Agent 0 — Schema + RLS + service-role client

**Owns:**
- `supabase/migrations/001_init_extensions.sql`
- `supabase/migrations/002_tenants.sql`
- `supabase/migrations/003_locations.sql` (includes `tenant_id`, `business_name`, lat/lng)
- `supabase/migrations/004_campaigns.sql` (includes `applicable_location_ids` via junction table)
- `supabase/migrations/005_campaign_locations.sql` (junction table, many-to-many)
- `supabase/migrations/006_hero_offers.sql`
- `supabase/migrations/007_applications.sql`
- `supabase/migrations/008_qr_codes.sql` (with `creator_id`, `short_code` unique)
- `supabase/migrations/009_qr_scans.sql` (P0 table)
- `supabase/migrations/010_ai_verifications.sql` (includes `matched_location_id`)
- `supabase/migrations/011_offer_redemptions.sql`
- `supabase/migrations/012_threads_messages.sql`
- `supabase/migrations/013_notifications.sql`
- `supabase/migrations/014_billing.sql` (invoices, payment_methods, wallet_balances)
- `supabase/migrations/015_settings.sql` (merchant profile + api_keys + notification_prefs)
- `supabase/migrations/016_agent_runs.sql` (attribution decision log)
- `supabase/migrations/017_rls_policies.sql` (all policies in one file for review)
- `supabase/migrations/018_seed_demo.sql` (demo tenant + merchant + 6 NYC locations, idempotent)
- `supabase/README.md` (apply instructions + table reference)
- `lib/supabase/service.ts` (service-role client, server-only)
- `lib/supabase/tenant.ts` (resolve tenant_id from session, fallback to demo)
- `.env.example` additions: `SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`

**Does NOT touch:** any `app/api/**`, `lib/data/api-client.ts`, `lib/data/mock-*`, frontend components.

**Acceptance:**
- `supabase db reset` or equivalent applies all migrations cleanly against a fresh DB.
- RLS policies enforce:
  - `tenants.SELECT`: membership only.
  - `campaigns.SELECT`: own tenant OR `status='active'`.
  - `qr_scans`, `ai_verifications`, `applications`: own merchant_id only.
  - `threads`, `messages`: participants only.
- Types align with `lib/data/types.ts` — enum values byte-identical (`CampaignStatus`, `ApplicationStatus`, `CreatorTier`, `HeroOfferType`, `PosterType`).
- `supabase/README.md` documents the exact ENV vars required and apply order.

**Validate**: `npx tsc --noEmit` passes (no frontend changes; this only checks `lib/supabase/service.ts` + `tenant.ts` typecheck).

## Wave 2 — Routes (4 parallel agents, worktree isolation, after Wave 1 commits)

Each worktree branches from post-Wave-1 HEAD.

### Agent A — Merchant core CRUD APIs (§5.1, 5.2, 5.4)

**Owns:**
- `app/api/merchant/campaigns/route.ts` (GET list, POST create)
- `app/api/merchant/campaigns/[id]/route.ts` (GET, PATCH, DELETE)
- `app/api/merchant/applicants/route.ts` (GET list with `?campaignId=&status=`)
- `app/api/merchant/applicants/[id]/route.ts` (PATCH `{decision}`; **side effect on accept: insert into `qr_codes` + return new QR**)
- `app/api/merchant/applicants/batch/route.ts` (POST `{ids, decision}`)
- `app/api/merchant/locations/route.ts` (GET list, POST create)
- `app/api/merchant/locations/[id]/route.ts` (GET with aggregated stats, PATCH)
- `lib/api/campaigns.ts`, `lib/api/applicants.ts`, `lib/api/locations.ts` — shared request validation + DB query helpers

**Reads only (never writes):** Wave-1 schemas, `lib/data/types.ts`, `lib/data/mock-*.ts` (reference shapes), `lib/offers/types.ts`.

**Do NOT touch:** `lib/data/api-client.ts`, `app/api/attribution/**`, `app/api/merchant/qr-codes/**`, `app/api/merchant/analytics/**`, `app/api/merchant/messages/**`, `app/api/merchant/billing/**`, `app/api/merchant/notifications/**`, `app/api/merchant/settings/**`.

**Acceptance:** endpoints match `goal.md` §5.1, 5.2, 5.4 byte-exact. Accept triggers atomic QR insert in same transaction. `applicable_location_ids` validated: length ≥ 1, each id must belong to caller's tenant (tenant mismatch → 403).

### Agent B — QR + Attribution (§5.3, 5.7) ⭐ most complex

**Owns:**
- `app/api/merchant/qr-codes/route.ts` (GET list with `?campaignId=`)
- `app/api/merchant/qr-codes/[id]/route.ts` (GET)
- `app/api/merchant/qr-codes/[id]/poster/route.ts` (GET PDF blob, sizes: a4, table-tent, window-sticker, cash-register)
- `app/api/merchant/qr-codes/[id]/analytics/route.ts` (GET scans_by_day, verified_by_day, device_mix, by_location)
- `app/api/attribution/scan/route.ts` (public, writes `qr_scans`, returns landing-page data)
- `app/api/attribution/verify/route.ts` (public, Claude Vision OCR, fraud rules, decision, last-click)
- `app/scan/[shortCode]/page.tsx` — replace mock with server fetch of scan data (keep UI unchanged)
- `lib/attribution/verify/ocr.ts` — Claude Vision wrapper
- `lib/attribution/verify/geo-match.ts` — Haversine vs applicable_location_ids
- `lib/attribution/verify/name-match.ts` — Jaccard 0.6 + Levenshtein 0.4
- `lib/attribution/verify/fraud-rules.ts` — MVP 4 rules (device, geo accuracy, amount, non-applicable-store)
- `lib/attribution/verify/last-click.ts` — 30-day window resolver
- `lib/attribution/verify/decision.ts` — auto_verified / manual_review / auto_rejected
- `lib/pdf/poster.ts` — PDF generator (server-only; pick a lib: `pdfkit` or `@react-pdf/renderer`)
- Adds to `package.json`: `@anthropic-ai/sdk`, PDF lib, `jsqr` or `qrcode` for QR rendering

**Reads only:** Wave-1 schemas, `lib/data/types.ts`, `lib/attribution/types.ts`, campaign + location tables (for applicable_location_ids + business_name during OCR match).

**Do NOT touch:** `lib/data/api-client.ts`, `app/api/merchant/campaigns/**`, `app/api/merchant/applicants/**`, `app/api/merchant/locations/**`, `app/api/merchant/analytics/**`, other agents' routes.

**Acceptance:** 
- `POST /api/attribution/scan` with valid short_code inserts `qr_scans` row, returns `{creator, applicable_locations, hero_offer, cta}`.
- `POST /api/attribution/verify` with image blob: uploads to Storage, OCRs, runs 4 fraud rules, decides, writes `ai_verifications` with `matched_location_id` + `decision`. Non-applicable-store match < 0.35 → `auto_rejected`.
- Fuzzy match returns confidence 0–1, picks highest scorer across applicable_location_ids.
- Last-click: newest verified scan within 30 days for same device_fingerprint wins.
- `/scan/[shortCode]` page server-fetches real data; no mock import remaining.

### Agent C — Analytics + Messages (§5.5, 5.6)

**Owns:**
- `app/api/merchant/analytics/route.ts` (GET `?period=7d|30d|90d`)
- `app/api/merchant/attribution/summary/route.ts` (GET, filters: campaignId, creatorId, locationId, from, to)
- `app/api/merchant/messages/threads/route.ts` (GET list with `?merchantId=` — actually from session)
- `app/api/merchant/messages/threads/[id]/route.ts` (GET thread + messages)
- `app/api/merchant/messages/threads/[id]/messages/route.ts` (POST send)
- `app/api/merchant/messages/threads/[id]/read/route.ts` (PATCH mark read)
- `lib/api/analytics.ts` — aggregation SQL helpers (rollups by day/creator/location)
- `lib/api/messages.ts` — thread + message query helpers

**Reads only:** Wave-1 `qr_scans`, `ai_verifications`, `threads`, `messages`, `campaigns` tables; `lib/messaging/types.ts`, `lib/data/types.ts`.

**Do NOT touch:** `lib/data/api-client.ts`, other agents' routes.

**Acceptance:**
- Analytics endpoint returns `{kpis, time_series, top_campaigns, top_creators, top_locations}` shape.
- Attribution summary supports all 4 filters + time range, returns `by_creator`/`by_location`/`by_day` arrays.
- Thread endpoints enforce participant-only access (RLS + explicit check).
- `senderRole` populated from session role at write time.

### Agent D — Billing + Notifications + Settings (§5.8, 5.9, 5.10)

**Owns:**
- `app/api/merchant/billing/invoices/route.ts` (GET list with `?from=&to=`)
- `app/api/merchant/billing/invoices/[id]/route.ts` (GET detail)
- `app/api/merchant/billing/payment-methods/route.ts` (POST add — **Stripe integration deferred; write minimal shape only**)
- `app/api/merchant/billing/topup/route.ts` (POST `{amount}` — wallet credit insert only)
- `app/api/merchant/notifications/route.ts` (GET list)
- `app/api/merchant/notifications/[id]/read/route.ts` (PATCH)
- `app/api/merchant/settings/route.ts` (GET profile + team + api_keys + notification_prefs, PATCH section-scoped update)
- `lib/api/billing.ts`, `lib/api/settings.ts` helpers

**Reads only:** Wave-1 `billing_*`, `notifications`, `settings_*` tables, `lib/data/types.ts`.

**Do NOT touch:** `lib/data/api-client.ts`, other agents' routes. **No Stripe SDK, no email provider** — leave stub comments referencing external integration as TODO.

**Acceptance:** CRUD round-trips work against Supabase. Stripe/email externally-integrated fields stubbed with clear TODOs. Settings PATCH only updates the section specified in body (e.g., `{section: 'notifications', data: {...}}`).

## Stitch phase (Claude, after Wave 2 merge)

1. Merge each wave-2 worktree back to branch.
2. Flag any out-of-scope writes (worktree touched a file outside ownership → re-delegate).
3. Flip `lib/data/api-client.ts` mock returns to `fetch('/api/merchant/...')` / `fetch('/api/attribution/...')`. Preserve exact signatures.
4. Run `npx tsc --noEmit`.
5. `npm run dev` → smoke-test one endpoint (`GET /api/merchant/campaigns`) with curl + confirm shape matches.
6. Report to user: migrations path, new endpoint list, what's stubbed (billing Stripe, email provider, Supabase Auth full integration).

## Out of scope (explicit)

- Creator-side API routes (`/api/creator/*`) — partner B owns.
- Applying migrations to remote Supabase (user runs `supabase db push` manually).
- Stripe payout integration, real email/SMS notification delivery.
- Full Supabase Auth wiring (signup/login flows) — tenant resolution uses JWT claim if present, else demo fallback.
- PDF poster design polish — functional export only, visual tuning is separate.

## Risks

- **Parallel agents touching central migration files**: mitigated by each owning distinct migration numbers + single RLS file going to Agent 0.
- **Next 16 breaking changes**: async `params` in route handlers; each agent's prompt calls this out.
- **Claude Vision rate limits + cost**: Agent B should cache OCR results by receipt hash.
- **Dependency conflicts in parallel agents**: only Agent B modifies `package.json` (adds SDK + PDF lib); other agents must not.

## Merge order

Agent A → Agent B → Agent C → Agent D (or any order; they don't touch each other's files). Conflicts expected only in `package.json` (just Agent B) and `.env.example` (Agent 0 only; Wave 2 agents read existing).

## Wave 2 clarifications (gotchas discovered while inspecting the code)

These were not obvious from reading `goal.md` alone. All Wave 2 agents MUST read this section before writing code.

### Type shape is authoritative, not `goal.md` §5

`lib/data/types.ts` is what the frontend actually consumes. If a goal.md §5 payload shape conflicts with the TS type, **the TS type wins** — the API contract must match it. Examples:

- `Campaign` has `budget_total`, `budget_remaining`, `reward_per_visit`, `max_creators`, `accepted_creators`, `start_date`, `end_date`, `lat`, `lng`, `location`, `image_url`, `tags` — goal.md §5.1 lists `commission_split`, `tier_target`, `content_type`, `platform`, `due_date`, `category` which are NOT on the TS Campaign type. Return only what the TS type declares; extra fields go into dedicated sub-tables (campaigns_meta, etc.) only if actually consumed.
- `Campaign.applicable_location_ids: string[]` is on the Campaign object. The DB uses `campaign_locations` junction; the API response must populate the array by JOINing at read time.
- `ApplicationStatus` in `lib/data/types.ts` is `'pending' | 'accepted' | 'rejected' | 'completed' | 'withdrawn'` — **no `shortlisted`**. But `lib/data/mock-applications.ts` uses `shortlisted`. The PG enum declared by Wave 1 includes `shortlisted` to match the mock. API responses expose only the 5 TS-type values unless the mock explicitly surfaces the 6th.
- `CampaignCreatePayload` in `lib/data/api-client.ts` lines 259–279 is the authoritative shape for `POST /api/merchant/campaigns` body. Read it.

### Endpoint paths — follow goal.md §5 for NEW routes, but inspect `creatorReal`/`merchantReal`/`attributionReal` in api-client.ts first

The `Real` objects already declare some paths. Don't break them:
- `GET /api/merchant/campaigns` — Agent A: implement this exact path.
- `POST /api/merchant/campaigns` — Agent A: body is `CampaignCreatePayload`.
- `GET /api/merchant/payments` — Agent D: implement; today only returns `Payment[]`.
- `GET /api/creator/campaigns`, `POST /api/creator/campaigns/[id]/apply`, `GET /api/creator/earnings` — **OUT OF SCOPE** (partner B owns creator side). Agent A must NOT create these.
- `POST /api/attribution/scan/[qrId]` is what api-client.ts currently calls — but goal.md §5.7 says `POST /api/attribution/scan` with body. **Agent B: implement `POST /api/attribution/scan` with `{short_code}` in body** per goal.md spec. The stitch phase will fix api-client.ts to match.
- `POST /api/attribution/verify` with `{qrId, evidence}` body — goal.md §4.4 is the authoritative shape (multipart image + short_code + session_id). Agent B: follow goal.md. Stitch phase fixes api-client.ts.

### Applicant `decision` mapping

`api-client.ts` uses `'accept' | 'decline' | 'shortlist'` (input) → `'accepted' | 'declined' | 'shortlisted'` (stored status). Agent A's `PATCH /api/merchant/applicants/[id]` body uses the input form; DB stores the status form.

### QR creation on applicant accept (Agent A side effect)

When `PATCH /api/merchant/applicants/[id]` has `decision: 'accept'`:
1. In a single transaction, UPDATE applications.status = 'accepted'.
2. INSERT INTO qr_codes with generated `short_code` (8-char base62, retry on unique violation).
3. Return `{application: Application, qr_code: QRCodeRecord}` so the frontend can show the new QR.

### Money is cents everywhere in DB, but TS types use plain numbers

`Campaign.budget_total: number` in types.ts — the frontend treats this as **cents** per the design principle in this plan (item 7). Agent A must store as bigint cents. No UI conversion expected — frontend already passes cents.

### `merchants` and `creators` tables need more fields than minimal

If Agent 0's Wave 1 shipped a minimal `merchants` table (just `id/tenant_id/owner_user_id/created_at/updated_at`), the types.ts `Merchant` shape needs: `user_id`, `tenant_id`, `business_name`, `category`, `location`, `lat`, `lng`, `logo_url`, `website`, `total_spent`, `active_campaigns`, `created_at`. Wave 2 agents should ADD migrations `019_*.sql` if they need additional columns — do NOT ALTER Wave 1 migration files.

Same for `creators` — types.ts `CreatorProfile` has many more fields than my minimal spec; add a `019_creators_profile.sql` migration if needed.

Wave 2 agents, if you find Wave 1 schema missing columns you need: add a new numbered migration file (019+) at the end of `supabase/migrations/`, don't edit existing ones.

### Messaging: camelCase at boundary + denormalize lastMessage

Per `lib/messaging/types.ts`:
- API responses use camelCase (`threadId`, `senderId`, `createdAt`, `contentType`, `readAt`, `lastMessage`, `unreadCount`). DB columns are snake_case. Agent C converts at the handler boundary.
- `Thread.participants: ThreadParticipant[]` is populated by JOIN on `threads.creator_id` + `threads.merchant_id` → `creators`/`merchants`/`profiles`, then composed into an array of `{userId, role, name, avatar, tier?}` objects.
- `Thread.lastMessage: {content, senderId, createdAt}` is denormalized. If Wave 1 only added `last_message_at` on threads, Agent C should add migration `019_threads_denormalize_last_message.sql` with `last_message_content text`, `last_message_sender_id uuid` columns + a trigger on `messages` INSERT to update these. If Wave 1 already has these columns, just use them.
- `UserRole` in messaging is `'creator' | 'merchant'` only (no admin). Filter admin users out of messaging endpoints.
