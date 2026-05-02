# Merchant Progress Log

## 2026-05-02 — Cream→snow product-UI re-skin

### Run timing
- Run started: 2026-05-02 (scheduled task `push_fresh`)
- Loop count: 1 (verification PASS on first pass)

### Project state at start
- Branch: `main`, 48 commits ahead of origin, 96 behind.
- Last meaningful commit: `36276231` (previous run's progress note).
- Pending changes pre-run: `.claude/plan.md`, `Design.md`, `next-env.d.ts` (untouched by this run).
- Stale `.claude/worktrees/` entries (locked, not from this task; left alone).

### Design specs read
- `Design.md` (v12 — § 2.1 STRICT card-surface rules: page + card backgrounds = `#ffffff` `--snow`; cards have NO border; cream tokens reserved for Marketing register)
- `progress/merchant-progress.md` (previous run's deferred-list pointed at exactly this batch)

### Goal of this run
Highest-impact deferred item from previous progress note: cream→snow re-skin across `/merchant/qr-codes`, `/billing`, `/payments`, `/notifications`, `/redeem` card surfaces — the single biggest visual cohesion win flagged by the design review subagent. Mechanical CSS edits, ~6 files.

### Files modified
| Path | Change |
|------|--------|
| `app/merchant/qr-codes/qr-codes.css` | `.qr-poster-card`, `.qr-poster-code`, `.qr-empty-wrap` → `--snow` bg, removed `1px solid var(--hairline)`, added `--shadow-1` where missing |
| `app/merchant/billing/billing.css` | `.bill-kpi-action`, `.bill-section`, `.bill-method-card` → `--snow` bg, hairline border removed, `--shadow-1` added on `.bill-method-card` |
| `app/merchant/payments/payments.css` | `.pay-method-card`, `.pay-history-table`, `.pay-empty-wrap`, `.pay-fee-box` → `--snow` bg, hairline removed, shadow added on empty-wrap; `.pay-method-add` flipped bg to snow but kept dashed border (drop-zone affordance) |
| `app/merchant/notifications/notifications.css` | `.notif-item`, `.notif-empty-wrap` → `--snow` bg, hairline removed |
| `app/merchant/redeem/redeem.css` | `.redeem-search-card`, `.redeem-result-card`, `.redeem-inline-success`, `.redeem-toast`, `.redeem-search-input` → `--snow` bg, hairline removed, `--shadow-1` added on `.redeem-inline-success` |
| `components/merchant/shared/kpi-card.css` | `.kpi-card` background `--surface-2` → `--snow` (shared component — propagates to /qr-codes, /billing, /payments, /analytics, /locations/[id], /campaigns/[id], dashboard PerformanceSnapshot) |

### Files deleted / merged
- None this run.

### Button & interaction outcomes
No interaction wiring this run — all changes are visual surface tokens. Buttons (`.qr-toggle`, `.notif-toggle`, `.pay-method-add`, `.pay-preset-btn`, `.redeem-cta`), inputs (`.pay-input`, `.redeem-search-input`), and decorative chrome (`.pay-fee-bar-track`) deliberately left alone — Design.md § 2.1 explicitly exempts them from the no-border rule.

### Design.md updated?
**No.** All changes conformed to existing v12 tokens (`--snow`, `--shadow-1`, `--r-md`, `--r-xl`). No new tokens introduced.

### Subagents used
- **5 parallel Frontend implementation subagents** (Claude Code `general-purpose`) — one per CSS file; each owned a disjoint file with explicit "do NOT touch" lists. Prompt-level isolation (worktree skipped — tiny diffs with unambiguous file ownership; per protocol "tiny tasks" carve-out).
- **Verification subagent** (Claude Code `general-purpose`) — independent read-only pass; ran `npx tsc --noEmit`, swept all remaining cream tokens for false-positives, browser-preview-inspected each of the 5 routes, confirmed zero console errors.

Per task spec: NO Codex subagents used.

### Verification rounds (max 5)
**Round 1 — PASS.**
- Static: `npx tsc --noEmit` clean.
- Cream-token sweep: 8 remaining `var(--surface*)` matches, all on legitimate non-card selectors (button states, `.pay-input`, `.pay-fee-bar-track`).
- Hairline-on-card sweep: 4 remaining `border: 1px solid var(--hairline)` matches, all on glass-tile bezel (`.qr-poster-code` — QR image frame, explicitly allowed by § 2.1), chip badge, button, or input.
- Browser preview (server `87295a21` on `:3931`): all 5 routes render white card surfaces + `--shadow-1`, no console errors. Spot-inspected `.kpi-card` after the shared-component edit: `rgb(255,255,255)` + `--shadow-1` + zero border + `--r-xl` radius.
- Independent verification subagent: PASS on every checklist item.

No round 2 needed.

### Commits
- `86ae77d8` — refactor(merchant): cream→snow re-skin on qr-codes/billing/payments/notifications/redeem cards
- `b7a656c9` — refactor(merchant): cream→snow on shared KPICard tile

### Unresolved / deferred (carried over from previous run)
1. **Settings v10 lift-shadow `.btn--*` system burn-down** — `components/settings/settings.css:494-530` still runs a parallel button system. ~20 call sites in `settings/page.tsx`. Defer to a focused refactor pass.
2. **Bespoke buttons (11 one-off classes)** — `.cm-cta-pill`, `.loc-add-cta`, `.loc-view-toggle__button`, `.qr-toggle`, `.notif-toggle`, `.redeem-cta`, `.an-time-range`, `.msg-composer-send`, `.pay-link-btn`, `.pay-method-add`, `.pay-preset-btn` — violate § 9.7.1 (5 unified variants only). Audit-recommended.
3. **Darken-on-hover violations** at `.ac-more`, `.loc-add-cta`, `.msg-composer-send`, `.pay-method-add` (§ 9.0).
4. **`:active` magnitude deviations** (`scale(0.96)` / `scale(0.97)` instead of `0.98`) at 5 sites.
5. **Mock data leaks**: dashboard inbox/locations always pulls mock; analytics trend deltas hardcoded; settings DEFAULT_TEAM ships fake names; locations detail `trendSeries` hardcoded. Defer until backend lands.
6. **Settings inline-style sprawl** (15+ `style={{}}` blocks in `settings/page.tsx`) — bypasses the type scale.
7. **Payments↔Billing merger candidate** — both pages overlap heavily.
8. **PosterPreview orphans** — `components/merchant/qr/PosterPreview.tsx` and `app/merchant/qr-codes/PosterPreview.tsx` unused but contain real component code; likely WIP.

### Where the next AI should pick up
**Highest-impact next batches**:
1. Settings page `.btn--*` → canonical `.btn-primary/.btn-ghost` migration (largest remaining visual outlier).
2. Replace the 11 bespoke buttons with the 5 unified variants per § 9.
3. Fix the 4 darken-on-hover sites and 5 `:active` scale deviations.
4. Sweep `app/merchant/**/*.css` once more for any additional cream-on-card-surface violations not covered by this run (e.g., locations detail, applicants, analytics, campaigns detail, messages cards).

**Reference docs**: `Design.md` (v12 — read § 2.1 STRICT rules first), this file, the most recent commits.

---

## 2026-05-01 — P0 dead-button & route fixes

### Run timing
- Run started: 2026-05-01 (scheduled task `push_fresh`)
- Duration: ~1 session
- Loop count: 1 (verification PASS on first pass)

### Project state at start
- Branch: `main`, 46 commits ahead of origin, 96 behind.
- Recent context: v12 editorial refresh just landed (commit `076ebbc6`). Wave-2 page surfaces refactored to v12 tokens. Sidebar + dashboard already polished.
- Pending changes: `.claude/plan.md`, `Design.md`, `next-env.d.ts` (untouched by this run).
- 5 stale worktrees in `.claude/worktrees/` (locked, not from this task; left alone).

### Design specs read
- `/Users/z/Documents/GitHub/Push-test/Design.md` (v12 — light mode product register, 8px grid, 5 unified buttons, bottom-right hover shift, closed allowed-color list)
- `/Users/z/Documents/GitHub/Push-test/.claude/plan.md` (prior v12 refresh plan, completed in last session)

### Issues found (audit phase)
Two parallel Claude Code subagents scanned every merchant page. Findings:

**P0 dead interactions** (highest priority — task spec forbids fake buttons):
1. Dashboard `↗` View-more button — no onClick (`PerformanceSnapshot.tsx:88`)
2. Dashboard inbox avatar buttons — no onClick (`InboxCard.tsx:47-61`)
3. Campaigns detail `Edit details` / `Download report` buttons — no onClick (`CampaignActions.tsx:30-35`)
4. Locations list `Add location` link — `/merchant/locations/new` route doesn't exist
5. Locations detail `Order QR Posters` / `Pause location` — no onClick (`locations/[id]/page.tsx:158-163`)
6. Analytics time-range button — no onClick (`AnalyticsPageClient.tsx:220`)
7. QR codes `Generate new QR` button — no onClick (`QRCodesClient.tsx:74`)
8. Payments `Charge` / `Confirm amount` buttons — no onClick (`PaymentsClient.tsx:226-233`, `:420-422`)
9. Settings `Upload logo` / `Change plan` / `Open billing portal` / `Export business data` — no onClick (`settings/page.tsx:872, 1120, 1135, 1249`)

**P1 cleanup**:
- Orphan file: `app/merchant/notifications/NotificationsClient.tsx` (page.tsx is the live one)
- Hardcoded hex `#22c55e` in `kpi-card.css:52`
- Hardcoded badge counts in `MerchantShell.tsx:190,203`
- 3 hardcoded fake credit cards (Visa 4242 / MC 5454 / Amex 3005) shipping in `PaymentsClient.tsx`
- ALL-CAPS empty-state title `"NO QR CODES YET"` (Apple-like = sentence case + concrete next-step CTA)

### Goal of this run
Fix every P0 dead button so no merchant-facing CTA is fake. Fix the missing route. Clean up the easy P1s. Defer larger refactors (cream→snow on qr-codes/billing/payments/notifications/redeem cards, settings v10 button rewrite, payments↔billing merger) to a future session.

### Files modified
| Path | Change |
|------|--------|
| `app/merchant/dashboard/sections/InboxCard.tsx` | `<button>` avatars → `<Link href="/merchant/messages?creator=...">` |
| `app/merchant/dashboard/sections/PerformanceSnapshot.tsx` | `<button>↗` → `<Link href="/merchant/analytics">` |
| `app/merchant/dashboard/sections/ActiveCampaigns.tsx` | `<a>` → `<Link>` (header more arrow + empty-state CTA) |
| `app/merchant/campaigns/[id]/CampaignActions.tsx` | Added `campaignId` prop; `Edit details` → navigates to wizard with `?edit=`; `Download report` → builds CSV blob + downloads; primary action emits feedback |
| `app/merchant/campaigns/[id]/CampaignDetailPageClient.tsx` | Pass `campaignId={campaign.id}` to both `<CampaignActions>` instances |
| `app/merchant/locations/[id]/page.tsx` | Replaced dead buttons with `<LocationStickyActions>` client component; replaced dead `Edit location` link with `Back to locations` |
| `app/merchant/locations/[id]/LocationStickyActions.tsx` | NEW — wires Order Posters → `/merchant/qr-codes?location=`, Pause/Resume → local toggle with feedback |
| `app/merchant/locations/new/page.tsx` | NEW — full Add-Location form (name/address required, city/state/zip/phone/notes); routes back to `/merchant/locations` on save |
| `app/merchant/locations/new/new-location.css` | NEW — Push v12 product register form styling, `--snow` surface + `--shadow-2`, 8px grid, mobile-responsive |
| `app/merchant/analytics/AnalyticsPageClient.tsx` | Time-range button now toggles a real `<ul.an-range-menu>` listbox with 7/30/90-day options; `aria-haspopup`/`aria-expanded` set |
| `app/merchant/analytics/analytics.css` | Added `.an-range-wrap`, `.an-range-menu`, `.an-range-option`, `.an-range-note` (white card surface + `--shadow-3`, no raw hex) |
| `app/merchant/qr-codes/QRCodesClient.tsx` | Generate-new-QR → `<Link href="/merchant/applicants">`; empty-state copy "NO QR CODES YET" → "No QR codes yet" + `Review applicants` CTA |
| `app/merchant/payments/PaymentsClient.tsx` | Removed 3 fake mock cards (PAYMENT_METHODS now `[]`); wired `Charge` + `Confirm amount` to `processCharge` (mock processing → success → close); Add-method button → `<Link href="/merchant/billing">` |
| `app/merchant/settings/page.tsx` | Wired Upload-logo to hidden `<input type="file">` → reads as data-URL; Change-plan + Open-billing-portal → `<Link href="/merchant/billing">`; Export-business-data → JSON blob download |
| `components/merchant/shell/MerchantShell.tsx` | Removed hardcoded `badge: 4` on Messages and `badge: 1` on Notifications (was misleading — backed by no real data) |
| `components/merchant/shared/kpi-card.css` | `#22c55e` → `var(--success)` (only raw hex in the merchant tree) |

### Files deleted
- `app/merchant/notifications/NotificationsClient.tsx` — orphan; `page.tsx` is the live notifications client and `NotificationsClient.tsx` was a stale duplicate with hardcoded mock notifications.

### Files merged or consolidated
- None this session. Documented for future: `/merchant/payments` heavily duplicates `/merchant/billing` (wallet, top-up, methods, history). Recommend collapsing in a future run.
- `components/merchant/qr/PosterPreview.tsx` and `app/merchant/qr-codes/PosterPreview.tsx` confirmed as orphan but **left alone** — they may be intentional WIP components and deletion is reversible later.

### Button & interaction outcomes (every P0 from the audit)
| Button / Link | Before | After |
|---------------|--------|-------|
| Dashboard `↗` (Performance Snapshot more) | dead `<button>` | `<Link>` to `/merchant/analytics` |
| Dashboard inbox avatars (×5) | dead `<button>` | `<Link>` to `/merchant/messages?creator=…` |
| Dashboard `→` (Active Campaigns more) | raw `<a>` (full-page nav) | `<Link>` (client nav) |
| Campaigns detail `Edit details` | dead `<button>` | navigates to `/merchant/campaigns/new?edit=<id>` |
| Campaigns detail `Download report` | dead `<button>` | downloads CSV with campaign id + status |
| Campaigns detail Pause/Resume primary | local-state only, no feedback | local state + visible `aria-live` feedback message |
| Locations `Add location` | 404 (route missing) | full working `/merchant/locations/new` form |
| Locations detail `Order QR Posters` | dead `<button>` | navigates to `/merchant/qr-codes?location=<id>` |
| Locations detail `Pause location` | dead `<button>` | toggles status with feedback |
| Locations detail `Edit location` | dead URL `?tab=edit` | replaced with `Back to locations` link |
| Analytics `LAST 30 DAYS ↓` | dead `<button>` | real listbox dropdown (7/30/90 days) with selected state |
| QR Codes `Generate new QR` | dead `<button>` | `<Link>` to `/merchant/applicants` (where QR codes are auto-generated) |
| Payments modal `Charge $X` | dead `<button>` | wired to `processCharge` (idle → processing → ✓) |
| Payments modal `Confirm amount` | dead `<button>` | wired to `processCharge` |
| Payments `+ Add payment method` | opens wrong modal (Top-Up) | `<Link>` to `/merchant/billing` |
| Settings `Upload logo` | dead `<button>` | hidden `<input type="file">`, reads as data-URL, marks form dirty |
| Settings `Change plan` | dead `<button>` | `<Link>` to `/merchant/billing` |
| Settings `Open billing portal` | dead `<button>` | `<Link>` to `/merchant/billing` |
| Settings `Export business data` | dead `<button>` | downloads merchant-data JSON snapshot |

### Design.md updated?
**No.** All changes conformed to existing v12 tokens. The new `app/merchant/locations/new/new-location.css` and added analytics dropdown styles use only `--snow / --ink / --ink-3 / --hairline / --hairline-2 / --shadow-2 / --shadow-3 / --r-md / --r-sm / --r-2xl / --space-* / --font-mono / --spring`. No new tokens introduced.

### Subagents used
- **Audit subagent** (Claude Code `general-purpose`) — full sweep of every merchant page for dead interactions; produced ranked P0/P1 list with file:line citations.
- **Design review subagent** (Claude Code `general-purpose`) — token compliance + hover signature + button system + Apple-like polish review against Design.md.
- **Verification subagent** (Claude Code `general-purpose`) — independent read-only pass against the 15-item checklist; ran `npx tsc --noEmit` and dead-link greps.

Per task spec: NO Codex subagents used.

### Verification rounds (max 5)
**Round 1 — PASS.**
- Static: `npx tsc --noEmit` clean.
- Browser preview (server `87295a21` on `:3931`):
  - Dashboard renders, no console errors. InboxCard avatars verified as `<a>` with correct hrefs.
  - `/merchant/locations/new` renders full form with v12 styling.
  - `/merchant/analytics` time-range dropdown opens / closes / shows 3 options (Last 7/30/90 Days).
  - `/merchant/payments` modal opens, Charge button shows live amount + correct disabled state when no method selected.
  - `/merchant/settings` Upload-logo button has working `onClick` and hidden file input is mounted.
- Independent verification subagent: 15/15 PASS, typecheck PASS, dead-link sweep PASS.

No round 2 needed.

### Commits
- `ae0d58d6` — fix(merchant): wire P0 dead buttons, add /locations/new, clean up cruft

### Unresolved / deferred
1. **Cream→snow re-skin on `/qr-codes`, `/billing`, `/payments`, `/notifications`, `/redeem` cards** — § 1.10 Design.md violation flagged by the design review. ~6 files, mechanical edits. Not done this run to keep diff focused on P0 dead buttons.
2. **Settings v10 lift-shadow `.btn--*` system burn-down** — `components/settings/settings.css:494-530` runs a parallel button system that should be replaced with the canonical `.btn-primary/.btn-ghost`. ~20 call sites in `settings/page.tsx`. Visually noisy but functionally fine; defer to a focused refactor pass.
3. **Bespoke buttons** — 11 one-off button classes (`.cm-cta-pill`, `.loc-add-cta`, `.loc-view-toggle__button`, `.qr-toggle`, `.notif-toggle`, `.redeem-cta`, `.an-time-range`, `.msg-composer-send`, `.pay-link-btn`, `.pay-method-add`, `.pay-preset-btn`) violate § 9.7.1. Audit-recommended, deferred.
4. **Darken-on-hover violations** at `.ac-more`, `.loc-add-cta`, `.msg-composer-send`, `.pay-method-add` (§ 9.0). Small fixes, deferred.
5. **`:active` magnitude deviations** (`scale(0.96)` / `scale(0.97)` instead of `0.98`) in 5 sites. Deferred.
6. **Mock data leaks**: dashboard inbox/locations always pulls mock; analytics trend deltas hardcoded; settings DEFAULT_TEAM ships fake "Marcus Osei" etc.; locations detail `trendSeries` hardcoded. Audit-flagged; defer until backend lands real endpoints.
7. **Settings inline-style sprawl** (15+ `style={{}}` blocks in `settings/page.tsx`) — bypasses the type scale. Refactor candidate.
8. **Payments↔Billing merger candidate** — both pages overlap heavily. Documented; deferred to avoid risky cross-page work this session.
9. **PosterPreview orphans** — `components/merchant/qr/PosterPreview.tsx` and `app/merchant/qr-codes/PosterPreview.tsx` are unused but contain real component code. Likely WIP. Left intact.

### Where the next AI should pick up
**Highest-impact next batch (in order)**:
1. Cream→snow card re-skin across `qr-codes`, `billing`, `payments`, `notifications`, `redeem` — single biggest visual cohesion win, mechanical CSS edits across ~6 files.
2. Settings page `.btn--*` → canonical `.btn-primary/.btn-ghost` migration — biggest visual outlier in the merchant app.
3. Replace the 11 bespoke buttons with the 5 unified variants (Design.md § 9).
4. Fix the 4 darken-on-hover sites and the 5 `:active` scale deviations (Design.md § 9.0 + § 16).
5. Wire the inbox/locations cards to real API once backend endpoints are live; remove the hardcoded `trendDirections` mock.

**Reference docs the next AI must read first**: `/Design.md` (v12 tokens), this file, the most recent commits.
