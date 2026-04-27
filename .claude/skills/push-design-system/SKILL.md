---
name: push-design-system
description: Push merchant app v12 design system enforcement. Use when building or refactoring ANY frontend surface in this repo — pages, components, CSS, layouts. Encodes the Design.md v12 + design-spec.html canonical rules so every UI surface renders identically. Triggers on any `app/**`, `components/**`, or `*.css` edit. Authoritative tokens come from Design.md; this skill is the dense quick-reference + decision rules + lookup table to design-spec.html visual examples.
---

# Push v12 Design System — Agent Quick Reference

> **Authority order**: `Design.md` (rules) > `design-spec.html` (visual reference) > this skill (compressed lookup) > anything else.
> **Backend seam**: `lib/data/api-client.ts` — DO NOT MODIFY. All visual refactors must keep type/shape compatibility with the existing api-client surface.

## 0. When this skill applies

Trigger this skill (read it cover-to-cover before editing) whenever the task touches:

- `app/**/*.tsx` or `app/**/*.css` — any page or page-scoped CSS
- `components/**/*.tsx` or `components/**/*.css` — any shared component or its CSS
- `app/globals.css` — global tokens / utility classes
- `styles/**` — global styles
- A new feature surface or a redesign / "make it look right" task

Skip when the task is purely backend (`lib/api/*`, `app/api/**`, `lib/data/api-client.ts`, `supabase/**`) — those are out of scope.

## 1. Two registers — pick first, then build

Every Push surface lives in exactly ONE of two visual registers. **Picking the wrong register breaks the system more than any single token error.**

### Marketing register (Push light canvas)

**Surfaces:** `/scan/[shortCode]`, `/scan/[shortCode]/verify`, `/auth/login`, `/auth/signup`, `(onboarding)/onboarding`, root `app/page.tsx`, any future home/landing/about/pricing/showcase/blog page.

**Allowed:** Magvix Italic accent, Ticket Panel (≤1/page), Photo Card with Bottom Gradient Overlay, Editorial Table, Magvix Italic Signature Divider (≤2/page), Parenthetical Eyebrows `(WHY THIS EXISTS)`, GA Tri-Color nav, corner-anchored bottom-left hero title, full-bleed Photo Card hero, Decorative Photo Collage.

**Page composition:** 3-5 stacked panels, alternating warm/cool tone, ending in Editorial Blue rounded-top footer with Darky Giant Wordmark bottom-left.

### Product UI register (Push merchant console)

**Surfaces:** everything under `app/merchant/**`, `app/redeem-terminal/**`, the merchant `MerchantShell` chrome.

**Forbidden:** Magvix Italic, Ticket Panel, Photo Card with Gradient Overlay, Editorial Table, Magvix Italic Signature Divider, parenthetical eyebrows, corner-anchored Magvix hero, GA Orange.

**Required:** Liquid Glass Sidebar (§ 8.13 v11.1) with 4-section nav (CORE / OPERATIONS / BUSINESS / ACCOUNT) + global `/` keyboard shortcut search bar. Canonical eyebrows `LINKS` (no parens). Candy Panels for content cards. KPI cards from § 8.14. The 5 unified buttons from § 9.

**Both registers share:** the 11-stop warm-gray ladder, three fonts, the 5-button system, 8px grid, the radii scale, the bottom-right hover shift (`translate(1px, 1px)` hover, `translate(2px, 2px) scale(0.98)` active).

If the task says "redesign the merchant dashboard" → Product UI register. If "redesign the QR landing page" → Marketing register. If unclear, ask.

## 2. The Allowed-Color List (closed — Design.md § 2)

**Production CSS may only use values from this list.** Photos and SVG visual effects exempt. Hardcoded hex outside `:root` is a system violation.

### 2.1 11-stop warm-gray ladder

```css
:root {
  --snow:       #ffffff;  /* text on dark surfaces only — never page bg */
  --surface:    #f8f4e8;  /* Ivory Cream — DEFAULT page bg */
  --surface-2:  #f5f3ee;  /* Pearl Stone — nested cards, alt sections */
  --surface-3:  #ece9e0;  /* Bone — button hover, muted block */
  --mist:       #d8d4c8;  /* Card frame border, divider band */
  --ink-6:      #cfcfcf;  /* Placeholder, disabled */
  --ink-5:      #9a9a9a;  /* Tertiary metadata */
  --ink-4:      #6a6a6a;  /* Secondary label */
  --ink-3:      #61605c;  /* Warm Body — body copy ALWAYS this */
  --char:       #3a3835;  /* Editorial dark-card bg, hover on Ink panel */
  --graphite:   #2c2a26;  /* Mid-strong heading, secondary CTA on light, nav text */
  --ink-2:      #1f1f1f;  /* Secondary heading, dark panel */
  --ink:        #0a0a0a;  /* Primary text, ALL headings, default UI ink */
  --obsidian:   #000000;  /* RESERVED — Darky giant footer wordmark only */
}
```

Hairlines:

```css
--hairline:        rgba(10, 10, 10, 0.08);
--hairline-2:      rgba(10, 10, 10, 0.14);
--hairline-dotted: repeating-linear-gradient(to right, rgba(10,10,10,0.20) 0 4px, transparent 4px 8px);
```

### 2.2 Brand signatures (CTA only)

```css
--brand-red:        #c1121f;  /* Filled Primary */
--brand-red-deep:   #9b0e19;  /* :active darken */
--brand-red-tint:   rgba(193,18,31,0.08);
--brand-red-focus:  rgba(193,18,31,0.18);
--accent-blue:      #0085ff;  /* Filled Secondary "Learn more" */
--accent-blue-deep: #0077b5;
--accent-blue-tint: rgba(0,133,255,0.10);
--champagne:        #bfa170;  /* Premium / partner / award — ≤3 per viewport */
--champagne-deep:   #9d8256;
--champagne-light:  #e8dcc3;
--champagne-tint:   rgba(191,161,112,0.14);
```

### 2.3 Editorial Moments (≤1 saturated moment per viewport)

```css
--editorial-blue:        #1e5fad;  /* Footer panel ONLY */
--editorial-blue-deep:   #144a8a;
--editorial-blue-tint:   rgba(30,95,173,0.10);
--editorial-pink:        #e8447d;  /* ≤1 per page editorial CTA stamp */
--editorial-pink-deep:   #c8336a;
--ga-orange:             #ff5e2b;  /* Ticket Panel fill + GA Home pill ONLY */
--ga-orange-deep:        #d94215;
--ga-orange-tint:        rgba(255,94,43,0.12);
```

### 2.4 GA Tri-Color nav (Marketing only — global chrome)

```css
--ga-orange: #ff5e2b;  /* Home pill */
--ga-green:  #4ade80;  /* Active page pill */
--ga-sky:    #93c5fd;  /* Last pill (About / Sign in) */
```

These three are nav-chrome only. Forbidden as section bg, button fill, or any other surface.

### 2.5 Candy Panels (Product UI surface)

```css
--panel-butter: #fff2d5;  /* warm */
--panel-peach:  #fdbc97;  /* warm saturated */
--panel-blush:  #f9ebe4;  /* warm soft */
--panel-sky:    #c8e2ff;  /* cool */
```

**Adjacent panels MUST alternate warm/cool tone.** Two warm panels stacked = orange-tinted page (forbidden).

### 2.6 Color discipline (memorize)

1. Body copy = `--ink-3`. Always.
2. Headings = `--ink` (or `--graphite` mid-strong, `--char` on dark surface).
3. Saturated editorial moment ≤1 per viewport.
4. GA Tri-Color = nav-only. Brand red/blue/champagne = CTA-only. Cross-bleed forbidden.
5. Pure black `--obsidian` = footer-interior only. All other "black" = `--ink`.
6. No hardcoded hex outside `:root`.

## 3. Typography (Design.md § 3 — v12 scale)

Three fonts, role-locked. Files in `public/fonts/`:

```css
:root {
  --font-hero:    'Magvix', serif;       /* Regular + Italic — hero, wordmark, signature divider */
  --font-display: 'Darky', sans-serif;   /* 100-900 — headings, numerals, footer wordmark */
  --font-mono:    'CSGenioMono', 'SF Mono', monospace; /* body, UI, labels, eyebrow */
}
```

### Type scale (every size + line-height locked to 8px grid)

| Element | Font | Size | Weight | Line-height | Letter-spacing |
|---|---|---|---|---|---|
| Magvix Hero | Magvix Regular | `clamp(64px, 9vw, 200px)` | 400 | 0.85 | -0.02em |
| Magvix Italic / H4 hero | Magvix Italic | 80px | 400 | 0.90 | -0.025em |
| Magvix Italic Divider | Magvix Italic | `clamp(28px, 3vw, 40px)` | 400 | 1.15 | -0.005em |
| Darky Giant Footer | Darky | `clamp(140px, 18vw, 320px)` | 800 | 0.85 | -0.045em |
| Darky Display | Darky | `clamp(56px, 8vw, 128px)` | 900 | 0.85 | -0.03em |
| Header 3 / Darky Large | Darky | 110px | 800 | 0.95 | -0.036em |
| H1 page title | Darky | `clamp(40px, 5vw, 72px)` | 800 | 1.0 | -0.025em |
| H2 section title | Darky | 40px | 800 | 1.05 | -0.02em |
| H3 sub-section | Darky | 28px | 700 | 1.15 | -0.015em |
| H4 card body title | Darky | 24px | 700 | 1.40 | -0.083em |
| H5 small block | Darky | 20px | 600 | 1.3 | -0.005em |
| **Body / Paragraph 1** | CS Genio Mono | 20px | 400 | 1.40 | -0.1em |
| Body small | CS Genio Mono | 16px | 400 | 1.40 | -0.125em |
| Small / Label | CS Genio Mono | 14px | 500 | 1.45 | 0.01em |
| Caption (10px exception) | CS Genio Mono | 10px | 400 | 1.40 | 0.4em UPPERCASE |
| Eyebrow Canonical (Product) | CS Genio Mono | 12px | 700 | 1.3 | 0.12em UPPERCASE |
| Eyebrow Parenthetical (Marketing) | CS Genio Mono | 12px | 700 | 1.3 | 0.12em UPPERCASE — parens literal |
| Editorial Table Header | CS Genio Mono | 12px | 700 | 1.3 | 0.12em UPPERCASE |
| KPI Numeral | Darky | `clamp(40px, 5vw, 64px)` | 700 | 1.0 | -0.02em |

### Typography rules

1. Type sizes are the scale above. Never random Tailwind `text-*`.
2. Line-heights: display 0.85-0.95 / heading 1.0-1.3 / body 1.40. Never 1.5+ on display, never 1.7/2.0 anywhere.
3. One H1 per page. One H2 per panel.
4. Magvix < 28px is forbidden (illegible). Magvix is hero/wordmark/divider only.
5. Body copy ALWAYS CS Genio Mono. Never Darky for body.
6. Display tracking is negative. Body tracking is 0.
7. Max 1 Magvix Italic inline accent (`<em>` at 1.08em) per headline; max 3 such headlines per page.

## 4. Radii scale (Design.md § 4)

```css
--r-xs:   4px;   /* toggles, micro-indicators */
--r-sm:   8px;   /* BUTTONS (locked), badges, status pills */
--r-md:  10px;   /* inputs, tooltips, standard cards, Ticket Panel */
--r-lg:  12px;   /* dropdowns, icon tiles 40×40 */
--r-xl:  16px;   /* liquid-glass tiles, mid panels, KPI cards */
--r-2xl: 20px;   /* modals, drawers, photo containers, inner Candy Panel tiles */
--r-3xl: 28px;   /* STANDARD Candy Panel */
--r-4xl: 40px;   /* footer rounded-top + oversized hero */
--r-pill: 50vh;  /* pill buttons, GA nav pills, filter chips */
--r-full: 50%;   /* avatars, icon circles, Ticket Panel grommets */
```

### `border-radius: 0` is FORBIDDEN except 3 documented cases:

1. Full-bleed Photo Card hero (cinematic frame)
2. Editorial Hero Tile billboard
3. Image-collage card (Decorative Photo Collage pattern)

Anywhere else (button, input, card, modal, panel) = scale above. Old `border-radius: 0` rule from previous Design.md is dead — do NOT propagate.

## 5. The 5 unified buttons (Design.md § 9 — STRICT)

**Every button on every page renders identically.** No per-page custom buttons. Use the class names below verbatim — do not invent variants.

### 5.0 Hover-vs-Press direction rule (memorize)

- **Hover** = surface RISES → `transform: translate(1px, 1px)` only. Color UNCHANGED. **Never darken on hover.**
- **Active/press** = surface PUSHES INTO page → `transform: translate(2px, 2px) scale(0.98)` + color DARKENS to the `*-deep` token.
- **Exception**: GA Tri-Color nav pills do NOT shift (chrome reading). They use `filter: brightness(1.08)` hover / `brightness(0.92)` active.

### 5.1-5.6 Variants

```css
/* Base (shared) */
.btn-primary, .btn-secondary, .btn-ink, .btn-editorial {
  font-family: var(--font-mono);
  font-size: 16px; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.04em;
  padding: 14px 28px;
  border: none;
  border-radius: var(--r-sm);
  cursor: pointer;
  transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), background 180ms ease;
  text-decoration: none;
  display: inline-flex; align-items: center; gap: 8px;
}

/* 9.1 Filled Primary — committed action: Apply, Launch, Submit */
.btn-primary { background: var(--brand-red); color: var(--snow); }
.btn-primary:hover  { transform: translate(1px, 1px); }
.btn-primary:active { transform: translate(2px, 2px) scale(0.98); background: var(--brand-red-deep); }
.btn-primary:focus-visible { outline: 4px solid var(--brand-red-focus); outline-offset: 2px; }
.btn-primary:disabled { background: var(--ink-6); color: var(--ink-4); cursor: not-allowed; transform: none; }

/* 9.2 Filled Secondary — informational: Learn more, View pricing */
.btn-secondary { background: var(--accent-blue); color: var(--snow); }
.btn-secondary:hover  { transform: translate(1px, 1px); }
.btn-secondary:active { transform: translate(2px, 2px) scale(0.98); background: var(--accent-blue-deep); }

/* 9.3 Filled Ink — Ticket Panel CTA + dark surface CTA */
.btn-ink { background: var(--ink); color: var(--snow); }
.btn-ink:hover  { transform: translate(1px, 1px); }
.btn-ink:active { transform: translate(2px, 2px) scale(0.98); background: var(--char); }

/* 9.4 Ghost — cancel / dismiss */
.btn-ghost {
  background: transparent; color: var(--ink); border: 1px solid var(--ink);
  font-family: var(--font-mono); font-size: 16px; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.04em;
  padding: 14px 28px; border-radius: var(--r-sm);
  cursor: pointer;
  transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), background 180ms ease;
}
.btn-ghost:hover  { transform: translate(1px, 1px); }
.btn-ghost:active { transform: translate(2px, 2px) scale(0.98); background: var(--surface-3); }

/* 9.5 Pill — filter chip / status tag */
.btn-pill {
  background: var(--surface-3); color: var(--ink);
  font-family: var(--font-mono); font-size: 14px; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.04em;
  padding: 8px 18px; border: none; border-radius: var(--r-pill);
  cursor: pointer;
  transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), background 180ms ease, filter 180ms ease;
}
.btn-pill:hover  { transform: translate(1px, 1px); }
.btn-pill:active { transform: translate(2px, 2px) scale(0.98); background: var(--mist); }
.btn-pill[aria-pressed="true"] { background: var(--ink); color: var(--snow); }
.btn-pill[aria-pressed="true"]:active { transform: translate(2px, 2px) scale(0.98); background: var(--char); }

/* 9.5b GA Tri-Color nav variant — flat chrome, no transform */
.btn-pill--nav { transition: filter 180ms ease; }
.btn-pill--nav.btn-pill--home   { background: var(--ga-orange); color: var(--snow); }
.btn-pill--nav.btn-pill--active { background: var(--ga-green);  color: var(--ink); }
.btn-pill--nav.btn-pill--last   { background: var(--ga-sky);    color: var(--ink); }
.btn-pill--nav:hover  { transform: none; filter: brightness(1.08); }
.btn-pill--nav:active { transform: none; filter: brightness(0.92); }

/* 9.6 Editorial Pink — ≤1 per page editorial CTA stamp */
.btn-editorial { background: var(--editorial-pink); color: var(--snow); }
.btn-editorial:hover  { transform: translate(1px, 1px); }
.btn-editorial:active { transform: translate(2px, 2px) scale(0.98); background: var(--editorial-pink-deep); }

/* Mobile sizing (≤768px) */
@media (max-width: 768px) {
  .btn-primary, .btn-secondary, .btn-ink, .btn-ghost, .btn-editorial { padding: 12px 24px; font-size: 14px; }
}
```

**Discipline:**
- Brand Red = primary commitment / N2W Blue = informational / Ink = on Ticket or dark / Ghost = cancel / Pill = filter+chip+nav / Editorial Pink = ≤1/page.
- Buttons live in clusters: primary + ghost in dialogs, primary alone in hero, pill row in filter bar.
- Cluster gap: 16px desktop / 12px mobile.
- Mobile tap target ≥ 44×44 (achieved naturally).
- Icons inside button: 16-20px, gap 8px before label.

## 6. Spacing — 8px grid (Design.md § 5–6)

Every dimension snaps to 8px increments. Half-grid (4px) only for hairlines.

```css
:root {
  --space-1:   8px;   --space-9:  80px;
  --space-2:  16px;   --space-10: 96px;
  --space-3:  24px;   --space-11: 128px;
  --space-4:  32px;   --space-12: 160px;
  --space-5:  40px;   --space-13: 192px;
  --space-6:  48px;   --space-14: 240px;
  --space-7:  56px;   --space-15: 320px;
  --space-8:  64px;
}
```

### 12-column desktop grid (≥1024px)

- 12 cols, 24px gutter, 64px outer page margin (left+right), `max-width: 1140px`, `margin: 0 auto`.
- Cell-span vocabulary (use these only): `12` / `6+6` / `4+4+4` / `3+3+3+3` / `8+4` / `8 main + 4 rail`. No custom 7+5 or 9+3 splits.

### Breakpoints (responsive is naturally adaptive — same composition, only spacing+columns adjust)

| BP | Width | Grid | V padding | H padding | Container | Body |
|---|---|---|---|---|---|---|
| Mobile | <768px | 4-col, 16px gutter | 56px | 24px | 100%-48px | 18-20px |
| iPad | 768-1023px | 8-col, 20px gutter | 80px | 48px | 100%-96px | 18-20px |
| Desktop | 1024-1439px | 12-col, 24px gutter | 96px | 64px | 1140px | 18-20px |
| Wide | ≥1440px | 12-col, 24px gutter | 96px | 64px | 1140px (caps) | 18-20px |

### Negative space tokens (memorize the table for common containers)

| Container | Desktop | iPad | Mobile |
|---|---|---|---|
| Section vertical padding | 96px | 80px | 56px |
| Section horizontal padding | 64px | 48px | 24px |
| Standard Candy Panel padding | 96px | 64px | 48px |
| Ticket Panel padding | 64px 96px | 48px 56px | 32px 24px |
| Modal padding | 48px | 40px | 32px |
| Standard card padding | 24px | 24px | 20px |
| Hero card padding | 40px | 32px | 24px |
| Card grid gap | 24px | 20px | 16px |
| Eyebrow → title | 16px | 16px | 16px |
| Title → body | 24px | 24px | 16px |
| Body → CTA | 32px | 24px | 24px |
| Button cluster gap | 16px | 16px | 12px |

If a container is not listed: default to `--space-3` (24px) desktop / `--space-2` (16px) mobile.

## 7. Corner-anchored titles (Design.md § 7)

| Container | Title placement |
|---|---|
| Hero panel (landing) | Bottom-left (96px from bottom, 64px from left desktop) |
| Section panel (Adventure / Proof / Resources / Anchor) | Top-left |
| Standard card | Top-left of card content area, after eyebrow |
| Footer panel | Bottom-left (Darky Giant Wordmark) |
| Ticket Panel | Centered (allowed exception) |
| Editorial Table | Top-left |
| Photo Card with Bottom Gradient Overlay | Bottom-left of overlay |
| Modal / drawer | Top-left |

**Centered titles allowed only inside Ticket Panel + Photo Card overlay + Modal short prompts.** Default everywhere else: corner-anchored.

## 8. Component lookup

The full spec for each component is in Design.md — this table is the index:

| Component | Design.md § | When to use | design-spec.html section |
|---|---|---|---|
| GA Tri-Color Nav | § 8.1 | Marketing surface global chrome | `#navbar-float` |
| Ticket Panel | § 8.2 | Marketing newsletter / waitlist / single-stamp CTA, ≤1/page | `#components` |
| Darky Giant Footer Wordmark | § 8.3 | Footer brand stamp, ≤1/page, footer-only | `#footer-ref` |
| Mono Eyebrow Parenthetical | § 8.4 | Marketing column headers / section labels | `#typography` |
| Magvix Italic Signature Divider | § 8.5 | Between Marketing panels, ≤2/page | `#typography` |
| Editorial Table | § 8.6 | Marketing pricing/compare/KPI table | `#components` |
| Photo Card with Bottom Gradient Overlay | § 8.7 | Marketing showcase grids, archive | `#components` |
| Candy Panel | § 8.8 | Bento section panel (Marketing + Product) | `#components` |
| Liquid Glass System (6 use cases) | § 8.9 | Floating glass surfaces — see decision map below | `#glass` |
| Image-First Layout Patterns A-D | § 8.10 | Image-led panel — pick ONE per panel | n/a |
| Custom Scrollbar | § 8.11 | Global override | n/a |
| Floating Liquid Glass Pill Nav | § 8.12 | Marketing alt-nav option | `#navbar-float` |
| **Sidebar v11.1** | **§ 8.13** | **Product UI dashboard chrome (REQUIRED)** | `#sidebar` |
| **KPI Card Grid** | **§ 8.14** | **Product UI metrics overview** | `#dashboard` |
| Cinema Selects Text Pattern | § 8.15 | Q&A / Data / Prose layout | `#cinema-text` |

### Liquid Glass — 6 use cases + decision map

```css
/* Universal token (light variant) — Design.md § 8.9.1 */
.lg-surface {
  background:
    radial-gradient(ellipse at 25% 0%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 55%),
    radial-gradient(ellipse at 90% 100%, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 60%),
    rgba(255,255,255,0.22);
  -webkit-backdrop-filter: blur(32px) saturate(180%);
  backdrop-filter: blur(32px) saturate(180%);
  border: 0.5px solid rgba(255,255,255,0.40);
  border-radius: var(--r-xl);
  box-shadow:
    0 8px 24px rgba(10,10,10,0.08),
    0 2px 6px rgba(10,10,10,0.05),
    inset 0 1px 0 rgba(255,255,255,0.50),
    inset 0 -1px 0 rgba(10,10,10,0.05);
  color: var(--ink);
}

.lg-surface--dark {
  background:
    radial-gradient(ellipse at 25% 0%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 55%),
    radial-gradient(ellipse at 90% 100%, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0) 60%),
    rgba(40,36,32,0.32);
  -webkit-backdrop-filter: blur(36px) saturate(160%);
  backdrop-filter: blur(36px) saturate(160%);
  border: 0.5px solid rgba(255,255,255,0.20);
  box-shadow:
    0 12px 32px rgba(0,0,0,0.22),
    0 4px 8px rgba(0,0,0,0.12),
    inset 0 1px 0 rgba(255,255,255,0.22),
    inset 0 -1px 0 rgba(0,0,0,0.18);
  color: var(--snow);
}

@media (prefers-reduced-transparency: reduce) {
  .lg-surface, .lg-surface--dark { backdrop-filter: none; }
  .lg-surface { background: var(--surface-2); }
  .lg-surface--dark { background: var(--char); color: var(--snow); }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .lg-surface       { background: rgba(255,255,255,0.85); }
  .lg-surface--dark { background: rgba(40,36,32,0.85); }
}
```

| # | Use case | Where |
|---|---|---|
| 1 | Footer Tile Pair | Newsletter (left) + Socials (right), peek above Editorial Blue |
| 2 | Candy Panel Stat Tile | Upper-right or lower-right corner, ≤1 per panel |
| 3 | Hero Photo Stat Peek | Upper-right when hero has full-bleed photo + bottom-left title |
| 4 | Sticky Filter Rail | Sticky pill rail below GA nav on photo grid pages |
| 5 | Photo Card Floating Badge | Pill anchored top-right of Photo Card, single token (tier/status/date) |
| 6 | Scroll Progress Pill / Sticky CTA | Long-form page bottom-right, after hero scroll |

**Discipline:** ≤3 anchored chrome glass surfaces visible per viewport (per-card badges + Candy Panel stat tiles don't count). Glass on photographic bg uses `--dark` variant. Static glass = no shift; interactive glass = shift. Glass surfaces do NOT nest. Forbidden inside Ticket Panel / GA nav / Editorial Hero Tile.

### Sidebar v11.1 (Product UI — REQUIRED for `app/merchant/**`)

Full Liquid Glass panel + 8px-rounded card hover/active states + search bar + 4 canonical sections. Width 248px fixed, `position: fixed; left:0; top:0; height:100vh`. Section structure:

| Section | Items |
|---|---|
| CORE | Dashboard · Campaigns · Applicants · Analytics |
| OPERATIONS | QR Codes · Locations · Disputes · Messages |
| BUSINESS | Payments · Billing · Integrations |
| ACCOUNT | Notifications · Settings |

(In our app, "Disputes" is removed — keep that group as `QR Codes · Locations · Messages` plus any merchant-app-specific items like Redeem if relevant. Verify against current MerchantShell.tsx before publishing.)

Active row: `rgba(255,255,255,0.82)` fill + 8px radius + shadow-1 — **no left-border accent**. Search bar 48px tall, `/` keyboard shortcut focuses it. Mobile (<1024px): `transform: translateX(-100%)` hidden, `.is-open` slides in.

Full CSS in Design.md § 8.13.3 — copy verbatim.

### KPI Card (Product UI dashboard)

```css
.dashboard-kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 32px;
}
.kpi-card {
  background: var(--surface-2);            /* OR rgba(255,255,255,0.80) */
  border-radius: var(--r-xl);              /* 16px */
  box-shadow: var(--shadow-1);
  padding: 24px;
  cursor: pointer;
  transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 180ms ease;
}
.kpi-card:hover  { transform: translate(1px, 1px); }
.kpi-card:active { transform: translate(2px, 2px) scale(0.98); }

.kpi-card__eyebrow {
  font-family: var(--font-mono); font-size: 11px; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.12em;
  color: var(--ink-3); margin: 0 0 8px;
}
.kpi-card__numeral {
  font-family: var(--font-display);
  font-size: clamp(40px, 5vw, 64px); font-weight: 700;
  color: var(--ink); line-height: 1; margin: 0 0 16px;
}
.kpi-card__numeral--primary { color: var(--brand-red); }
.kpi-card__delta {
  font-family: var(--font-mono); font-size: 12px; font-weight: 500;
  display: flex; align-items: center; gap: 4px;
}
.kpi-card__delta--up   { color: #22c55e; }
.kpi-card__delta--down { color: var(--brand-red); }
.kpi-card__delta--flat { color: var(--ink-3); }

@media (max-width: 1024px) { .dashboard-kpi-grid { grid-template-columns: repeat(2, 1fr); gap: 20px; } }
@media (max-width: 768px)  { .dashboard-kpi-grid { grid-template-columns: 1fr; gap: 16px; } .kpi-card { padding: 20px; } }
```

Max 4 KPI cards per row. Beyond 4 → break to second row. Use `.kpi-card__numeral--primary` for the SINGLE most important metric per row (e.g. revenue or scans) — sets it Brand Red.

## 9. Elevation + motion (Design.md § 11–12)

```css
--shadow-1:     0 1px 2px rgba(10,10,10,0.04), 0 1px 4px rgba(10,10,10,0.04);  /* subtle hover, chip pressed */
--shadow-2:     0 0 0 1px rgba(10,10,10,0.04), 0 4px 8px rgba(10,10,10,0.06), 0 8px 24px rgba(10,10,10,0.04);  /* card lift, sticky nav */
--shadow-3:     0 0 0 1px rgba(10,10,10,0.04), 0 8px 16px rgba(10,10,10,0.08), 0 16px 48px rgba(10,10,10,0.06);  /* modal, drawer */
--shadow-glass: inset 0 1px 0 rgba(255,255,255,0.5), 0 8px 32px rgba(10,10,10,0.08);
```

**Flat surfaces (no shadow):** Ticket Panel, GA Tri-Color nav pills, Darky Giant Footer Wordmark, Editorial Hero Tile billboard.

**Spring timing:** `cubic-bezier(0.34, 1.56, 0.64, 1)`. Standard durations: 180ms button hover / 240ms card hover / 320ms modal / 480ms panel scroll-in.

**`prefers-reduced-motion`:** disable all transforms / transitions, fall back to opacity-only fade.

## 10. Bottom-right hover shift — the Push interaction signature

```css
.btn, .card, .pill, .clickable {
  transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.btn:hover  { transform: translate(1px, 1px); }
.btn:active { transform: translate(2px, 2px) scale(0.98); }
```

**Gets the shift:** all 5 buttons, all cards (Campaign / Photo / Content / Listing), icon buttons, icon tiles, pills (status / filter), Ticket Panel CTA.

**Does NOT shift:** Footer Giant Wordmark (brand stamp), Ticket Panel grommets/perforation (decorative), GA Tri-Color nav pills (color-state only), Magvix Italic Divider (typographic breath), static badges, static eyebrows, body text.

## 11. Backend compat — the rules that protect the API seam

The frontend redesign MUST keep these intact:

1. **All page-level data fetches go through `lib/data/api-client.ts`.** Don't re-introduce direct `fetch('/api/...')` calls — the seam exists for `NEXT_PUBLIC_USE_MOCK` switching + cookie forwarding + `cache: 'no-store'` defaults.
2. **Type imports stay.** `Campaign` / `MockApplication` / `QRCodeRecord` / `Invoice` / `Notification` / `Payment` / `MerchantLocation` — all from existing modules. Don't rename or re-export.
3. **Server components forwarding cookies.** `apiFetch()` in `lib/data/api-client.ts` already pulls cookies from `next/headers` for SSR — don't break this by switching pages to client components unnecessarily.
4. **The 27 route handlers are untouched.** `app/api/**/route.ts` files do not change in this refactor.
5. **Supabase migrations untouched.** `supabase/migrations/*.sql` do not change.
6. **`MerchantShell` retains:**
   - Auth integration (`supabase.auth.getUser()` + `signOut()`).
   - Sign-out button must still work.
   - Pathname-based active state (`usePathname()`).
   - All existing nav routes (Dashboard / Campaigns / Applicants / Analytics / QR Codes / Redeem / Locations / Messages / Payments / Billing / Notifications / Settings + Redeem Terminal sub-link).
   - The `IconRedeem`, `IconDashboard`, etc. inline SVGs (or replace with consistent icon family — Lucide preferred — but DO replace ALL of them in one pass, not half).

## 12. v12 build checklist (run before opening a PR)

### Cross-cutting (every page):

- [ ] All colors come from CSS custom properties — no hardcoded hex outside `:root`
- [ ] Body text = `--ink-3`, headings = `--ink` (or `--graphite`/`--char` per surface)
- [ ] No body text < 12px (Caption 10px is the only documented exception)
- [ ] No display text > 200px Hero (Footer Wordmark 320px exception)
- [ ] Three fonts via `@font-face` — Magvix-Regular, Magvix-Italic, Darky-100..900, CSGenioMono
- [ ] Every dimension snaps to 8px (4px allowed only for hairlines)
- [ ] Layout uses 12-col desktop / 8-col iPad / 4-col mobile
- [ ] Negative-space tokens from § 6 used directly — no eyeball spacing
- [ ] Mobile (<768px) tap targets ≥ 44×44
- [ ] `prefers-reduced-motion` disables transforms / transitions
- [ ] All 5 button variants from § 9 used — no per-page custom button
- [ ] `npx tsc --noEmit` passes
- [ ] Backend api-client.ts surface unchanged

### Marketing surfaces:

- [ ] Page composed of 3-5 panels, alternating warm/cool tone
- [ ] GA Tri-Color nav at top, sticky, monogram + 3 pills
- [ ] Hero title corner-anchored bottom-left
- [ ] Section titles corner-anchored top-left
- [ ] Eyebrows use Parenthetical form `(WHY THIS EXISTS)`
- [ ] ≤2 Magvix Italic Signature Dividers between sections
- [ ] If Ticket Panel: ≤1, headline Magvix Italic centered, CTA Filled Ink
- [ ] If Editorial Table: dotted-line dividers, mono parenthetical headers, Darky 18-20px first column, mono 16px other columns, last column right-aligned, title top-left
- [ ] If Photo Card: 4:5 or 1:1, bottom gradient overlay, hover shift no zoom
- [ ] Footer: Editorial Blue rounded-top, 2 floating glass tiles, parenthetical column headers, Darky 800 giant "PUSH" bottom-left

### Product surfaces (`app/merchant/**`):

- [ ] No Ticket Panel, Magvix Italic Divider, Photo Card with Gradient, Editorial Table, Parenthetical Eyebrows, corner-anchored Magvix hero, GA Orange
- [ ] Canonical Eyebrow form (no parens)
- [ ] Sidebar v11.1 Liquid Glass with 4 canonical sections + search bar
- [ ] KPI cards from § 8.14 for metrics
- [ ] Candy Panels for content cards
- [ ] All 5 button variants used
- [ ] Existing api-client.ts calls intact

## 13. Where to find more detail

| Question | File | Section |
|---|---|---|
| What color is the hover state? | `Design.md` | § 9.0 |
| Which font for X? | `Design.md` | § 3.3 |
| What's the spacing for body→CTA? | `Design.md` | § 6.2 |
| What does the Sidebar look like? | `Design.md` | § 8.13 + design-spec.html `#sidebar` |
| What does a KPI card look like? | `Design.md` | § 8.14 + design-spec.html `#dashboard` |
| What about the Featured Album section? | `Design.md` | § 20.11 (GA register, not used in merchant app yet) |
| Which API method should I call? | `lib/data/api-client.ts` | top-level exports |
| What types does the API return? | `lib/data/types.ts` + `lib/data/api-client.ts` exports | — |
| Why is X built this way? | `Design.md` v11→v12 changelog | top of file |

If a rule in this skill conflicts with `Design.md`, **`Design.md` wins.** This skill is a compressed lookup — when in doubt, open Design.md.
