# Design v12 Refactor Plan — Editorial Hard Modern (Push merchant app)

> Source spec: `Design.md` (v12) + `design-spec.html` (Figma-traced visual reference) + `.claude/skills/push-design-system/SKILL.md` (compressed agent lookup).
> Goal: rewrite **all frontend visuals** to match v12 while preserving every behavioral wire (api-client surface, route shapes, page intent, content semantics).
> Backend (`app/api/**`, `lib/api/**`, `lib/data/api-client.ts`, `supabase/**`) is OUT OF SCOPE — DO NOT MODIFY.

## 1. Why this is a parallel codemod-style refactor

The v12 design changes are **mechanical** at scale: every CSS file references the OLD token set (`--primary` `--accent` `--dark` `--tertiary` `--champagne` Pearl Stone bg, Flag Red CTA, Deep Space Blue text) which no longer exists in the new spec. We're swapping the token set everywhere, then per-page applying:

1. New eyebrow form (canonical, no parens — Product UI register).
2. New button classes (the 5 unified variants from § 9).
3. Candy Panel / KPI card / shadow / radius rules.
4. Liquid Glass sidebar shell (one global change in MerchantShell).

Each page touches its own CSS + a few JSX class-name swaps. **Pages do not coordinate with each other** — once the foundation lands, every page can refactor independently and merge sequentially without conflicts.

## 2. Wave 1 (sequential foundation — single codex agent)

**Branch from**: `claude/reverent-bouman-2001a6` HEAD.
**Worktree**: created via `EnterWorktree` for isolation.
**Goal**: rewrite global tokens + shared chrome so Wave 2 has a stable foundation.

### Files owned (write):

- `app/globals.css` — **full rewrite** to v12 token set + utility classes
- `components/merchant/shell/MerchantShell.tsx` — sidebar v11.1 Liquid Glass restructure (sections updated to canonical 4-group order, search bar added with `/` keyboard shortcut)
- `components/merchant/shell/merchant-shell.css` — **full rewrite** to Liquid Glass spec (§ 8.13.3 verbatim)
- `components/merchant/shared/PageHeader.tsx` — keep API stable, retune CSS class names to match new tokens (no JSX prop changes)
- `components/merchant/shared/page-header.css` — rewrite
- `components/merchant/shared/KPICard.tsx` — same: keep prop API, rewrite CSS to § 8.14 spec
- `components/merchant/shared/kpi-card.css` — rewrite
- `components/merchant/shared/StatusBadge.tsx` + `.css` — palette swap (Brand Red active + N2W Blue paused etc.)
- `components/merchant/shared/TierBadge.tsx` + `.css` — keep tier semantic, swap tier color map to ink → champagne ladder (no GA Orange / Editorial Pink)
- `components/merchant/shared/EmptyState.tsx` + `.css` — eyebrow → mono canonical, CTA → `.btn-ghost`
- `components/merchant/shared/FilterTabs.tsx` + `.css` — pill row using `.btn-pill` class
- `components/merchant/shared/Modal.tsx` + `.css` — radius `--r-2xl`, padding 48/40/32, shadow-3, scrim
- `components/merchant/shared/ProgressBar.tsx` + `.css` — Brand Red track, ink rail
- `components/layout/DemoBanner.tsx` — eyebrow form + spacing align (rewrite stays minor)

### Files to read but NOT modify:

- `Design.md` (authority — every value comes from here)
- `design-spec.html` (visual reference — open in browser if helpful)
- `.claude/skills/push-design-system/SKILL.md` (agent quick reference)
- `lib/data/api-client.ts`, `lib/data/types.ts` (API surface — must remain compatible with all consumers)
- Sample page CSS files (e.g. `app/merchant/dashboard/dashboard.css`) — to understand what tokens current consumers reference

### Acceptance criteria:

- `npx tsc --noEmit` exits 0
- `app/globals.css` defines:
  - All 14 warm-gray ladder + 3 brand + 3 editorial + 3 GA tri-color + 4 Candy Panel tokens (Design.md § 2)
  - Full v12 typography scale (§ 3.1) as CSS variables
  - Radii scale 4-40 + pill + full (§ 4.1)
  - Spacing 1-15 (§ 5.1) + container max-width 1140
  - Shadow tokens 1/2/3/glass (§ 11)
  - Spring transition variable
  - Reset (no border-radius:0 default — radius scale is the default)
  - The 5 unified button utility classes (`.btn-primary` `.btn-secondary` `.btn-ink` `.btn-ghost` `.btn-pill` `.btn-pill--nav` `.btn-editorial`) verbatim from § 9
  - `.lg-surface` + `.lg-surface--dark` Liquid Glass classes verbatim from § 8.9.1
  - `.eyebrow` (canonical Product) + `.eyebrow--marketing` (parenthetical) classes
  - `.signature-divider` (Magvix Italic) class for Marketing
  - `.candy-panel` base + 4 panel-tint variants
  - `.dashboard-kpi-grid` + `.kpi-card*` classes from § 8.14
  - Reduced-motion + reduced-transparency fallbacks
  - Skip-nav link + focus-ring + selection
  - NO old tokens (`--primary` `--accent` `--dark` `--tertiary` `--champagne` Pearl Stone) in `:root`. Full removal.

- `MerchantShell.tsx`:
  - 4 canonical sections: CORE / OPERATIONS / BUSINESS / ACCOUNT
    - CORE: Dashboard · Campaigns · Applicants · Analytics
    - OPERATIONS: QR Codes · Redeem · Locations · Messages
    - BUSINESS: Payments · Billing
    - ACCOUNT: Notifications · Settings
  - Top header collapses (or remove top header entirely if Sidebar takes full role) — EITHER keep the existing top bar with email + sign-out OR fold sign-out / email into the sidebar bottom; pick the cleanest path that keeps auth integration working
  - Search bar between logo strip and CORE section, focused by global `/` shortcut
  - All nav rows use the v11.1 spec from § 8.13 (transparent idle, translucent white hover with shadow-1, solid white active no left-border, 8px-rounded card)
  - Sign out button (existing flow) still works — still calls `supabase.auth.signOut() + router.push('/auth/login')`
  - Mobile: hamburger toggle, `transform: translateX(-100%)` hidden, `.is-open` slides in
  - Auth state listening preserved (`supabase.auth.onAuthStateChange`)
  - Redeem Terminal sub-link preserved (the current "OPEN TERMINAL →" subtle link below Redeem)

- All shared components compile with their existing props unchanged. Page consumers don't break.
- All 17 page-scoped `.css` files in Wave 2 will be REWRITTEN (Wave 1 doesn't touch them) — Wave 1 just provides the foundation tokens + shared CSS modules.

### How to validate (Wave 1):

```bash
cd <worktree>
npx tsc --noEmit                                # static check
grep -r "--primary\|--tertiary\|#003049\|#c1121f\|#669bbc" app/globals.css || echo "OK: no old tokens"
grep -r "--ink\|--surface\|--brand-red\|--ga-orange" app/globals.css | wc -l  # should be many
```

Diff-read the rewrite — confirm all values come from Design.md § 2, § 3, § 4, § 5, § 8.13, § 9, § 11.

## 3. Wave 2 (parallel — 7 codex agents in worktrees)

After Wave 1 lands and merges to feature branch, dispatch these 7 agents IN PARALLEL. Each gets its own worktree branched from the latest feature branch (which now has Wave 1 merged).

Every Wave 2 agent reads `.claude/skills/push-design-system/SKILL.md` first, then refactors only the files in its scope. **No two Wave 2 agents own the same file.**

### Wave 2 partition table

| Agent | Concern | Files owned (write) | Files read-only |
|---|---|---|---|
| **2A** | Dashboard + Analytics + Notifications + Redeem Terminal | `app/merchant/dashboard/**/*.{tsx,css}` (+ sections/), `app/merchant/analytics/**/*.{tsx,css}`, `app/merchant/notifications/**/*.{tsx,css}`, `app/redeem-terminal/**/*.{tsx,css}` | All under Wave 1 |
| **2B** | Campaigns | `app/merchant/campaigns/**/*.{tsx,css}` (list + new + [id] + sections) | All under Wave 1 |
| **2C** | Applicants + Payments + Billing | `app/merchant/applicants/**/*.{tsx,css}`, `app/merchant/payments/**/*.{tsx,css}`, `app/merchant/billing/**/*.{tsx,css}`, `components/merchant/qr/PosterPreview.tsx` (used by qr-codes detail) | Wave 1 |
| **2D** | Locations + QR Codes | `app/merchant/locations/**/*.{tsx,css}` (incl. [id]), `app/merchant/qr-codes/**/*.{tsx,css}` | Wave 1 |
| **2E** | Messages + Redeem (merchant) | `app/merchant/messages/**/*.{tsx,css}` (+ MessagesClient), `app/merchant/redeem/**/*.{tsx,css}` | Wave 1 |
| **2F** | Settings | `app/merchant/settings/**/*.{tsx,css}`, `components/settings/**/*.{tsx,css}` | Wave 1 |
| **2G** | Public Marketing surfaces | `app/scan/[shortCode]/**/*.{tsx,css}` (page + verify), `app/auth/**/*.{tsx,css}` (login + signup), `app/(onboarding)/onboarding/**/*.tsx`, `components/onboarding/**/*.{tsx,css}`, `app/page.tsx` (root) | Wave 1 |

### Wave 2 agent instruction set (template — each agent receives a fitted version)

**Goal**: Refactor the assigned page surface(s) to match Push v12 design system, preserving all behavior + API calls + content + URL routing.

**Authority**: `.claude/skills/push-design-system/SKILL.md` (read FIRST, cover-to-cover) → `Design.md` (deep dive when needed) → `design-spec.html` (visual cross-check).

**Register**: Product UI for `app/merchant/**` and `app/redeem-terminal/**`. Marketing for `app/scan/**`, `app/auth/**`, `app/(onboarding)/**`, `app/page.tsx`.

**Files this agent owns**: see partition table above.

**Files this agent must NOT touch**:
- Anything not in this agent's "owned" list
- `app/api/**` (backend)
- `lib/api/**` (backend helpers)
- `lib/data/api-client.ts` (API seam)
- `lib/data/types.ts` (types)
- `supabase/**`
- `app/globals.css` (Wave 1 owned)
- `components/merchant/shell/**` (Wave 1 owned)
- `components/merchant/shared/**` (Wave 1 owned)
- `components/layout/**` (Wave 1 owned)
- Any other page CSS/TSX outside this agent's scope

**Refactor steps (per file)**:

1. **Read the page** to understand its data flow, content, and existing JSX structure.
2. **Identify which api-client.ts methods it calls** (`api.merchant.X()`, `getAttributionSummary()`, `createCampaign()`, etc.). DO NOT change these calls — only rewrite their visual presentation.
3. **Replace old CSS tokens with new v12 tokens** (`--primary` → `--brand-red`, `--accent` → `--brand-red-deep`, `--dark` → `--ink`, `--surface` → `--surface` (now Ivory Cream), `--tertiary` → `--accent-blue`, `--champagne` → `--champagne`).
4. **Replace per-page custom buttons with the 5 unified classes** (`.btn-primary` etc.). Drop bespoke offset-shadow boxes (`box-shadow: 3px 3px 0 ...`) — that was the old language, replace with the bottom-right transform shift.
5. **For Product UI**: use `.eyebrow` (canonical), Candy Panel + KPI Card spec for metrics, no Magvix Italic, no Ticket Panel, no GA Orange, no parenthetical eyebrows.
6. **For Marketing surfaces**: use `.eyebrow--marketing` (parenthetical), corner-anchored hero title, allow Magvix Italic accent, allow Ticket Panel for newsletter/single-stamp CTA, GA Tri-Color nav at top, Editorial Blue footer with Darky Giant Wordmark.
7. **Snap every dimension to 8px grid** (no `padding: 22px`, replace with `padding: 24px`).
8. **Body text uses `.ms-page-header-subtitle` / `--ink-3`** (not headings).
9. **Apply bottom-right hover shift** to all clickable elements (buttons + cards + chips). Static elements (badges, eyebrows) do not shift.
10. **Apply `prefers-reduced-motion` fallback** to disable transitions/transforms.
11. **Mobile (≤768px)**: tap targets ≥ 44×44, adjust spacing per § 14.

**Acceptance criteria**:

- `npx tsc --noEmit` passes
- All API calls preserved exactly (grep before/after — diff should be empty for `api.merchant.X()` lines)
- All routes preserved (no URL changes, no removed pages)
- All content/copy preserved (titles, labels, body text)
- All shared components consumed with their existing props (no PageHeader / KPICard / Modal prop changes)
- New CSS uses ONLY tokens from `app/globals.css` `:root` — no hardcoded hex
- All buttons render via the 5 unified classes
- 8px grid compliance (`grep -E "padding: [0-9]+px" *.css | grep -v "padding: (8|16|24|32|40|48|56|64|80|96|128|160|192|240|320)px"` should return zero hits in the agent's owned CSS files)
- The agent reads `.claude/skills/push-design-system/SKILL.md` before editing
- Page intent / content / data flow / behavior all preserved
- Bottom-right hover shift applied to all interactive elements

**How to validate (per agent)**:

```bash
cd <worktree>
npx tsc --noEmit                                              # static check
grep -rn "var(--primary)\|var(--tertiary)\|var(--accent)\|var(--dark)" <agent's owned files>  # MUST be 0 hits — old tokens dead
grep -rn "fetch\\(\\\"/api" <agent's owned tsx files>          # API call grep — should equal pre-refactor count
grep -rE "(api\\.merchant\\.|api\\.attribution\\.|getAttributionSummary|createCampaign)" <agent's owned tsx files>  # api-client surface intact
```

The agent runs only static checks inside its worktree. Tests + dev-server smoke happen at merge time (Claude leader).

## 4. Wave 3 (Claude leader — verification + cleanup, sequential)

After all 7 Wave 2 agents return:

1. **Merge each worktree** to feature branch one at a time (in any order — partition guarantees no conflicts).
2. **Per merge**: clean up worktree (`git worktree remove <path> && git branch -d <branch>`).
3. **Final assertion**: `git worktree list` shows only the original feature-branch worktree.
4. **Run typecheck**: `npx tsc --noEmit` (must pass).
5. **Smoke test the dev server**:
   - `npm run dev` (port 3931)
   - Open browser, walk through: `/merchant/dashboard` (KPI cards visible) → click into `/merchant/campaigns` (list renders) → click into a campaign detail (preserved) → `/merchant/applicants` (filter tabs work) → `/merchant/qr-codes` (cards render) → `/merchant/locations` (map renders) → `/merchant/messages` (threads render) → `/merchant/billing` (invoice list) → `/merchant/payments` (payment dashboard) → `/merchant/notifications` (list) → `/merchant/settings` (form sections) → `/merchant/redeem` + `/redeem-terminal` (claim search works) → `/auth/login` (form renders) → `/scan/<shortcode>` (public landing renders) → `/(onboarding)/onboarding` (checklist renders).
   - Confirm the sidebar Liquid Glass renders, search bar focuses on `/`, mobile hamburger works.
   - For the Marketing surfaces: confirm GA Tri-Color nav, corner-anchored hero, Editorial Blue footer w/ Darky Giant Wordmark.
   - Verify hover shift on cards + buttons (1px on hover, 2-3px on active press).
   - Verify reduced-motion + reduced-transparency in DevTools.
6. **Visual diff with `design-spec.html`** — eyeball-confirm sidebar, KPI cards, button system, glass surfaces, color palette match.
7. **Sanity-check token discipline**:
   ```bash
   grep -rEn "rgb|#[0-9a-fA-F]{3,8}" app components --include="*.css" | grep -vE "globals.css|@font-face|svg|skeleton-circle|grain-overlay|leaflet" || echo "OK: no rogue hex outside globals"
   ```
   Any rogue hex value outside `globals.css` is a violation — surface it for Wave 2 follow-up.
8. **Backend smoke**: hit one merchant endpoint via the dev server (e.g. `/merchant/dashboard` triggers `getAttributionSummary()`) and confirm `Network` tab shows real API call going to `/api/merchant/...` returning JSON.
9. **Code review** via `requesting-code-review` skill (Codex independent review).
10. **Receive** the review via `receiving-code-review` — fix non-trivial issues with another `codex-rescue` round, fix small ones inline, re-verify.

## 5. Codex unavailability fallback

If `codex-rescue` errors with "not installed / unauthenticated / missing companion", report back to the user: "codex not available — run `/codex:setup`. Proceed with Claude-only work?" and DO NOT silently retry. With the user's prior workflow established, codex is expected available; if not, this gate stops the dispatch.

## 6. Status tracker

Wave 1: `[ ] dispatched · [ ] returned · [ ] verified · [ ] merged`
Wave 2A Dashboard+Analytics+Notifications+Terminal: `[ ] · [ ] · [ ] · [ ]`
Wave 2B Campaigns: `[ ] · [ ] · [ ] · [ ]`
Wave 2C Applicants+Payments+Billing: `[ ] · [ ] · [ ] · [ ]`
Wave 2D Locations+QR Codes: `[ ] · [ ] · [ ] · [ ]`
Wave 2E Messages+Merchant Redeem: `[ ] · [ ] · [ ] · [ ]`
Wave 2F Settings: `[ ] · [ ] · [ ] · [ ]`
Wave 2G Public+Auth+Onboarding: `[ ] · [ ] · [ ] · [ ]`
Wave 3 verification + review: `[ ]`
