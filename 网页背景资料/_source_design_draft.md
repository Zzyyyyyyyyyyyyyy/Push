# Push v5.1 Handoff — Design + Brand Voice + Systems Reference for Z

**Date:** 2026-04-18  
**For:** Jiaming → Z (联合创始人 handoff)  
**Scope:** Design System, Brand Voice, Creator Economics, Attribution, Campaign Operations  
**Status:** v5.1 locked (2026-04-19)

---

## A. DESIGN SYSTEM v5.1

### Color Palette (6 Brand Colors + 3 Surface Layers)

**Brand Colors (Core 6):**
- `--primary` Flag Red `#c1121f` — CTAs, alerts, primary interactions
- `--accent` Molten Lava `#780000` — Hover states, dark red overlays
- `--dark` Deep Space Blue `#003049` — Dark panels, primary text, headers
- `--tertiary` Steel Blue `#669bbc` — Links, badges, info states, secondary actions
- `--champagne` Champagne Gold `#c9a96e` — Premium identity; partner tier accents, featured elements (use sparingly — max 3x per page)
- **RETIRED: Papaya Whip `#fdf0d5`** (v5.0) → now Pearl Stone

**Surface System (3-layer depth):**
| Token | Color | Use |
|-------|-------|-----|
| `--surface` | Pearl Stone `#f5f2ec` | Default page background, panels, cards |
| `--surface-bright` | Snow `#fafaf8` | Hero sections, high-contrast areas |
| `--surface-elevated` | Pure White `#ffffff` | Modals, elevated cards, depth via layering |

**Supporting Colors:**
- `--graphite` Graphite `#4a5568` — Secondary text, icons, subtle UI (richer than muted, softer than dark)
- `--line` `rgba(0, 48, 73, 0.12)` — Borders, dividers
- `--surface-muted` `rgba(0, 48, 73, 0.04)` — Subtle section backgrounds

**Champagne Gold Safety Rule:** When `--champagne` appears on `--surface` background, anchor with a cool color nearby (`--dark`, `--tertiary`, `--graphite`) to prevent warm drift.

---

### Typography (Darky + CS Genio Mono)

**Display Font:** Darky (headings, display text only)
- **Weights:** 100 Thin → 900 Black (all 9 weights available)
- **Key weights:** 900 (Display/Hero), 800 (H1), 700 (H2), 600 (H3/H4), 200-300 (secondary/ghost text)
- **Letter-spacing:** Tight on displays (`-0.02em` to `-0.06em`)
- **Use weight contrast aggressively:** 900 title next to 200 stat = Push editorial signature

**Body Font:** CS Genio Mono (monospaced; all text except headings)
- **Weights:** 400 (body), 600 (small labels), 700 (eyebrows)
- **Letter-spacing:** 0 (body), `0.08em` (eyebrow uppercase)

**Type Scale:**
| Element | Font | Size | Weight | Letter-Spacing |
|---------|------|------|--------|---------------|
| Display Hero | Darky | `clamp(64px, 12vw, 160px)` | 900 | `-0.06em` |
| H1 | Darky | `clamp(48px, 6vw, 80px)` | 800 | `-0.05em` |
| H2 | Darky | `36px` | 700 | `-0.03em` |
| H3 | Darky | `24px` | 600 | `-0.02em` |
| H4 | Darky | `20px` | 600 | `-0.02em` |
| Body | CS Genio Mono | `16px` / `1rem` | 400 | `0` |
| Small Label | CS Genio Mono | `14px` | 400 | `0.01em` |
| Caption | CS Genio Mono | `12px` | 400 | `0.02em` |
| Eyebrow | CS Genio Mono | `11px` | 700 | `0.08em` (uppercase) |

---

### Shape & Spacing

**Roundedness:** `border-radius: 0` everywhere (hard right angles)

**Exceptions to `border-radius: 0`:**
- Map pins: `50%` (circle)
- Filter chips: `50vh` (pill)
- Back-to-top button: `50%` (circle)

**Grid:** 8px base (`8px, 16px, 24px, 32px, 40px, 48px, 56px, 64px`)

---

### Tier Identity System (Creator 6-Tier Colors)

Each tier has a **unique material name + color** (no shared hues).

| Tier | Material | Hex | CSS Var | Badge Style |
|------|----------|-----|---------|-------------|
| **Seed** | Clay | `#b8a99a` | `--tier-clay` | Dashed border, dark text, outlined |
| **Explorer** | Bronze | `#8c6239` | `--tier-bronze` | Solid fill, white text |
| **Operator** | Steel | `#4a5568` | `--tier-steel` | Solid fill, white text |
| **Proven** | Gold | `#c9a96e` | `--tier-gold` | Solid fill, dark text |
| **Closer** | Ruby | `#9b111e` | `--tier-ruby` | Solid fill, white text, `badgeShimmer` 2.8s |
| **Partner** | Obsidian | `#1a1a2e` | `--tier-obsidian` | Solid fill, white text, `badgeShimmer` 2.4s + `obsidianPulse` + **3px left-border Flag Red** |

**Obsidian Critical Detail:** Steel `#4a5568` and Obsidian `#1a1a2e` are both dark at badge size — Obsidian's **left-border accent in Flag Red `#c1121f`** is the visual differentiator. Never omit.

**Badge Format:** CS Genio Mono 10px weight 700 uppercase → `[Material] · [Tier Name]`  
**Example:** "Gold · Proven" or "Obsidian · Partner"

---

### Animation Tokens

| Keyframe | Duration | Easing | Usage |
|----------|----------|--------|-------|
| `fadeIn` | 300ms | ease | Card/section entrance on mount |
| `slideInRight` | 200ms | ease | Side panels, toast notifications |
| `scrollReveal` | 600ms | `cubic-bezier(0.22, 1, 0.36, 1)` | Section entrance on scroll |
| `feedCardIn` | 500ms | `cubic-bezier(0.22, 1, 0.36, 1)` | Feed grid card entrance |
| `badgeShimmer` | 2.8s loop | linear | Ruby tier badge |
| `tierShimmer` | 2.4s loop | linear | Partner tier / Obsidian |

**Micro-interactions:**
- Card hover lift: `translateY(-10px)`, 360ms cubic-bezier
- Image hover zoom: `scale(1.10)`, 600ms cubic-bezier
- Link hover: underline slides in from left, 300ms ease

**Rules:** Never animate width/height/top/left — prefer `transform` and `opacity`. Respect `prefers-reduced-motion`. Entrance animations ≤400ms.

---

### Interaction Philosophy

**Three reference patterns:**

1. **Editorial Scroll (ashleybrookecs.com):** Massive display typography, numbered sections (`01 / 02 / 03`), scroll-driven reveals with GSAP ScrollTrigger, brand showcase strips.

2. **Minimal Artsy (sanrita.ca):** Extreme whitespace (80–120px vertical gaps), scroll-to-enter gates, monospace aesthetic, restrained animation (400–600ms), optional time/location metadata.

3. **Sticky Grid Scroll (codrops pattern):** Progressive reveal grid, sticky container, GSAP ScrollTrigger + Lenis for smooth scroll, used on discovery/portfolio pages.

**Library stack:** GSAP + ScrollTrigger (scroll animations), Lenis (smooth scroll), AOS (animate-on-scroll), Swiper (carousels), CountUp.js (counters), Headroom.js (sticky nav), Lottie Player (JSON animations).

---

## B. DESIGN.md VERSION DIFFERENCES

### v5.1 (`/mnt/Push/Design.md`) — Current Authority

**Diff from v5.0:**
- **Colors:** Pearl Stone `#f5f2ec` (was Papaya Whip `#fdf0d5`), added Champagne Gold `#c9a96e`, added Graphite `#4a5568`
- **Surface system:** 3-layer (Pearl Stone → Snow → Pure White) vs 5.0's flat Papaya Whip
- **Tier colors:** Expanded from 5-color to 6-color spectrum with distinct hues (Clay taupe → Obsidian near-black)
- **v5.1 components:** SLRWidget, per-vertical pricing card, risk card severity, accuracy chart, equity pool gate, DisclosureBot audit row, pilot economics calculator
- **Obsidian left-border flag:** Critical addition for Obsidian/Partner visual clarity

### v5.0 (`/mnt/Project Push/Design.md`) — Superseded

**Key differences:**
- Only 5 brand colors (no Champagne Gold, no Graphite)
- Papaya Whip `#fdf0d5` as surface (warmer, yellow-tinted)
- 5-tier colors (no Obsidian)
- Missing v5.1 component specs

### v5.0 Portal (`/mnt/Push_Portal/Design.md`) — Even earlier

- Legacy pre-v5.0 styling
- Papaya Whip surface
- Limited tier definitions
- Not used for current product

**Action:** Use `/mnt/Push/Design.md` as canonical. All new pages/changes conform to v5.1 colors + 6-tier system.

---

## C. BRAND VOICE v5.1

### Hero Copy (Verbatim)

| Slot | Copy |
|------|------|
| **Eyebrow** | `Vertical AI for Local Commerce` |
| **Primary tagline** | `Tell us how many customers you need. We deliver.` |
| **Secondary line** | `Push is the Customer Acquisition Engine for local Coffee+ operators. Tell us how many customers you need — our AI matches creators, verifies every walk-in, and you pay only for delivered customers.` |
| **Hero CTA** | `AI delivers, or it's free.` |

**Rules:** Tagline verbatim on homepage, deck cover, one-pager, `<title>`. Eyebrow and CTA on own lines (never inline). Never substitute v5.0's "A-g-e-n-c-y" or v4's "M-a-r-k-e-t-p-l-a-c-e."

---

### Personality (5 Core Traits)

| Trait | Definition | NOT |
|-------|-----------|-----|
| **Direct** | Say the thing. No filler. | Not rude |
| **Credible** | Data-led, proof-based outcomes | Not boastful |
| **Empowering** | You tell us the outcome. We deliver it. | Not condescending |
| **Ambitious** | Building vertical AI for local commerce | Not delusional |
| **Human** | Real language, real shops, real customers | Not robotic/AI-chat-bubble |

---

### Tone by Audience

| Audience | Tone | Example |
|----------|------|---------|
| **Merchants** | Practical, outcome-focused, calm confidence | "You need 20 customers. We'll deliver them — or you don't pay." |
| **Creators** | Encouraging, growth-oriented, energetic | "Score 65. Gold · Proven unlocked." |
| **Investors** | Strategic, data-driven, controlled intensity | "We're not software-only. We operate the AI. SLR Month-12 ≥ 25." |
| **Press/Public** | Bold, visionary, high conviction | "Vertical AI for Local Commerce — the Customer Acquisition Engine." |
| **Team** | Honest, no-BS | "Repeat is 28%. Below target. Here's what we're changing." |

---

### Mandatory Keywords (v5.1 new words we own)

Use at least one per outbound copy:
- `Vertical AI for Local Commerce` (category)
- `Customer Acquisition Engine` (product name)
- `ConversionOracle™` (walk-in ground-truth moat)
- `Software Leverage Ratio (SLR)` (north-star: active campaigns ÷ ops FTE)
- `AI-verified customer` (billable unit)
- `Triple-checked` (QR + Claude Vision + geo-match)
- `Williamsburg Coffee+` (beachhead, AOV $8-20)
- `Two-Segment Creator Economics` (T1-T3 per-customer / T4-T6 retainer+equity)
- `DisclosureBot` (FTC pre-screen)
- `Neighborhood Playbook` (expansion unit)

---

### Forbidden Words (v5.0 & v4 retired)

**GREP these to 0 in outbound copy:**
- ~~A-g-e-n-c-y~~ → say "Engine," "Vertical AI," "network"
- ~~M-a-r-k-e-t-p-l-a-c-e~~ → say "engine," "network"
- ~~I-n-f-l-u-e-n-c-e-r~~ → say "creator"
- ~~P-e-r-f-o-r-m-a-n-c-e-B-a-s-e-d~~ → say "Vertical AI for Local Commerce"
- ~~Verified visit~~ → say "AI-verified customer"
- ~~$19.99/mo or flat $40~~ → say "per-vertical tiered $15-85 + Retention Add-on $8-24"

---

### Writing Rules

**Always:**
- Lead with outcome (number, customer, delivery), not feature
- Specific numbers ("$500/mo + $25/customer by vertical")
- Active voice
- Short sentences. Punch.
- "You" language
- Call out three-layer verification: **QR + Claude Vision + geo-match**

**Never:**
- Start with "At Push, we..."
- Use "revolutionize" / "disrupt"
- Hedge ("we believe") — state it ("Push delivers...")
- AI output as chat bubbles — editorial block typography only
- Exclamation marks in merchant/investor copy

---

## D. CREATOR SYSTEM v5.1

### Two-Segment Economics (Core Shift)

**Segment A — T1-T3: Pay-per-verified-customer** (entry-level, flexible)

| Tier | Material | Pay per customer (by vertical) | Monthly typical | Key unlock |
|------|----------|------|--------|------------|
| **Seed** | Clay | Coffee $12 / Coffee+ $20 / Dessert $18 / Fitness $48 / Beauty $68 | $150-400 | Zero barrier |
| **Explorer** | Bronze | Coffee $15 / Coffee+ $25 / Dessert $22 / Fitness $55 / Beauty $75 | $300-600 | CreatorGPT assist |
| **Operator** | Steel | Coffee $20 / Coffee+ $35 / Dessert $30 / Fitness $60 / Beauty $80 | $600-1,500 | Commission 3% + priority routing |

**Segment B — T4-T6: Retainer + Performance + Rev-share + Equity** (professional tier)

| Tier | Material | Monthly retainer | Perf bonus/customer | Rev-share | Equity | Typical monthly |
|------|----------|-----|----------|-----------|--------|----------|
| **Proven** | Gold | $800 | $25 | none | none | $1,500-2,000 |
| **Closer** | Ruby | $1,800 | $40 | 15% (12-mo window, $500/mo cap/merchant) | 0.02% equity pool, 4yr vest+1yr cliff | $3,000 |
| **Partner** | Obsidian | $3,500 | $60 | 20% (same window) | 0.05-0.2% equity, lock-up | $5,000+ |

**Why two segments?** $5-8 coffee transactions don't support a pure per-customer model at professional tiers. Retainer + equity aligns top creators with merchant long-run success, not just next transaction.

---

### Creator Productivity Lock (SCOR Framework)

Explains why creators stay on Push (and why competitors can't replicate):

| Layer | Signal | Push vs competitors |
|-------|--------|-------------------|
| **S — Supply density** | 5.2 campaigns/mo vs Aspire 1.8, TikTok 0.9 | Switching costs: instant drop from 5.2 to 1.8 |
| **C — Conversion-aware matching** | ConversionOracle predicts walk-in before routing | 2-3× higher earning/hour due to fewer mismatches |
| **O — Operations leverage** | CreatorGPT brief assist + DisclosureBot + 48h payout | 70% faster ops time vs 30-60 day standard |
| **R — Reputation portability** | Tier label portable; ConversionOracle context only on Push | Creators get external credibility + internal stickiness |

---

### 6-Tier Progression

| Tier | Score | Earning model | Commission | Milestone bonus | Payout |
|------|-------|----------------|------------|-----------------|--------|
| Seed | None (prov. 50) | Per-verified-customer | 0% | — | Instant |
| Explorer | 40+ | Per-verified-customer | 0% | — | T+3 |
| Operator | 55+ | Per-verified-customer | 3% | $15 @ 30 txns/mo | T+2 |
| Proven | 65+ | $800 retainer + $25/customer | 5% legacy | $30 @ 40 txns/mo | T+1 |
| Closer | 78+ | $1,800 + $40/customer + 15% rev-share + equity | 7% legacy | $50 @ 60 txns/mo | 48h |
| Partner | 88+ | $3,500 + $60/customer + 20% rev-share + equity | 10% legacy | $80 @ 80 txns/mo | 48h |

**Progression moments:**
- Seed → Explorer: Official identity + cash payment
- Explorer → Operator: Commission + milestone bonus (behavioral inflection within T1-T3)
- **Operator → Proven: Retainer unlock — earnings become predictable** (segment-crossing inflection)
- Proven → Closer: Retainer jump + rev-share + equity (wealth-compound inflection)
- Closer → Partner: Retainer to $3,500 + larger equity pool

---

### Push Score (0-100, unchanged from v4.1)

**Formula:** `(Completion × 0.30) + (Reliability × 0.20) + (Quality × 0.25) + (Merchant Satisfaction × 0.15) + (Engagement × 0.10)`

**Five dimensions:**
1. **Completion** (30%) — did you finish? (95-100% = 30pts, <50% = 0pts)
2. **Reliability** (20%) — on-time + no-shows (90-100% = 20pts)
3. **Quality** (25%) — merchant content rating (4.5-5⭐ = 25pts)
4. **Merchant Satisfaction** (15%) — rebook score (4.5-5⭐ = 15pts)
5. **Engagement** (10%) — audience resonance, capped at 3% (>3% = 10pts)

**Cold start:** New creators get provisional 50, need 2 campaigns to earn real score.  
**Decay:** Inactive 30-60d = -2pts/mo; 60-90d = -5pts/mo; 90+ = frozen.

---

### FTC DisclosureBot Compliance (Gating equity)

Every creator post pre-screened before publication for `#ad`, `#sponsored` placement, visibility, clarity.

**Compliance rate (90-day rolling):** Must be ≥98% for equity eligibility (Closer/Partner).  
**< 95%:** Tier re-evaluation flagged.

**Enforcement:**
1st bypass → payout forfeit + tier demotion + retraining  
2nd bypass → permanent ban + forfeit unvested equity

---

## E. ATTRIBUTION & VERIFICATION v5.1

### 3-Layer Verification (Core moat-building mechanism)

Every verified customer goes through **3 layers, all must pass in <8 seconds**:

| Layer | Input | Threshold | Outcome |
|-------|-------|-----------|---------|
| **QR scan** | Unique code per (creator × campaign) | Always runs | Writes `qr_scans` row, reach tracking |
| **Claude Vision receipt OCR** | Customer photo of receipt | Merchant name match ≥ 0.85 | Extracts merchant, amount, timestamp |
| **Geo-match** | Customer location vs merchant registered geo (haversine) | ≤ 200 meters | Proves customer actually visited |

**Verdicts (5 only):**
- `auto_verified` → Creator payout released, merchant billed per-vertical rate
- `auto_rejected` → (merchant name match < 0.35) no charge, no payout, terminal
- `manual_review` → Ambiguous (confidence 0.35-0.85, geo > 200m) → ops queue
- `human_approved` → Ops resolved → creator paid, merchant billed
- `human_rejected` → Ops resolved → no charge, no payout

**v5.1: Priority queue.** Operator+ merchants get 24h SLA; Pilot/below get standard FIFO (24-48h).

---

### Last-Click Attribution (30-day window)

- All transactions through a creator's referral link within 30 days count toward commission + milestone
- Most recent link gets attribution (last-click)
- Creator dashboard shows: link clicks, store visits (QR scans), conversion rate, milestone progress

---

### Two-Tier Promotional Offers (per campaign)

1. **Hero Offer** (high-value, limited) — Merchant selects 5/10/15/20 free or deeply discounted items
2. **Sustained Offer** (ongoing) — Smaller discount (e.g., 15% off) for reach after Hero slots fill

Both count toward creator referral transaction count (milestone bonuses apply to both).

---

### ConversionOracle Data Moat (proprietary walk-in prediction model)

**What it does:** Predicts (creator × merchant × vertical × context) → walk-in probability *before* campaign runs.

**Training flywheel (4 stages):**

| Stage | Events | Model | Accuracy target |
|-------|--------|-------|-----------------|
| 1 — Cold start | 500-1K | Claude API zero-shot + heuristics | Not measured (too few labels) |
| 2 — v1 fine-tune | 1K-5K | v1 supervised, coffee × Williamsburg | ±25% walk-in count |
| 3 — v2 + LTV | 10K-25K | v2 multi-vertical/multi-neighborhood | ±15% walk-in count |
| 4 — v3 cohort-specific | 50K-200K | v3 per-cohort + 30-second ROI prediction | ±10% walk-in count |

**Four-layer moat:**
1. Data exclusivity — verified labels only from our 3-layer verification
2. Cold-start barrier — $4,200 × N neighborhoods to generate first 500 labels
3. Long-tail advantage — cohort cells populated first by us (10K+ event threshold)
4. Compound effect — better predictions → better matching → more labels → faster retraining

**Key:** ConversionOracle never overrides verification thresholds. It's purely *ex-ante* prediction. Accuracy measured post-hoc as delta between predicted probability and realized verdict.

---

## F. CAMPAIGN SYSTEM v5.1

### 6-Phase Lifecycle

**Phase 1 — Goal Input** (60 seconds)  
Merchant enters: business name, **vertical** (coffee|qsr|fitness|beauty|retail|other), zip, customer target, budget, timeframe. **v5.1: vertical is required** (pricing is vertical-matched).

**Phase 2 — AI Brief Preview** (10-70 seconds)  
`/api/agent/match-creators` fires. ConversionOracle returns top-5 creators with predicted walk-in probability per creator×merchant pair. Brief auto-generated. Prediction shows estimated verified customers + ROI.

**Phase 3 — Merchant Approval** (manual)  
Merchant reviews 5 matches + brief + ConversionOracle ROI. Can override creator picks, tweak headline/CTA, but cannot bypass DisclosureBot.

**Phase 3.5 — Compliance Review (DisclosureBot, new in v5.1)**  
Brief pre-screened for FTC disclosure, platform TOS, medical/financial claims. Pass → `active`, Block → revision prompts.

**Phase 4 — Campaign Execution** (days 1-N)  
Creators execute, post content, drive traffic. **DisclosureBot gates every post publish** — non-compliant posts cannot go live. Creators get paid after each AI-verified customer.

**Phase 5 — Per-Customer Settlement** (rolling)  
Every AI-verified customer:
- Creator: T1-T3 per-verified-customer rate, T4-T6 performance bonus
- Merchant: Vertical-matched rate ($25 coffee, $75 fitness, $40 retail, etc.) + Retention Add-on if repeat visit (Visit 2 $8/$24, Visit 3 $6/$18, Loyalty $4/$12)
- Data: Feeds ConversionOracle v2 training

**Phase 6 — Campaign Close / Auto-Upgrade**  
Campaign ends when timeframe/customer target hit or merchant cancels. **v5.1: Pilot merchant crossing 10 verified customers auto-upgrades to Operator ($500/mo min + per-customer billing).**

---

### Campaign States

```
draft → pending_approval → compliance_review → active → (paused ⇄ active) → completed | cancelled
```

---

### Vertical-Matched Pricing (v5.1 authoritative)

| Vertical | Per-customer | Visit 2 | Visit 3 | Loyalty | Min/month |
|----------|----------|---------|---------|---------|-----------|
| Coffee / QSR | $25 | $8 | $6 | $4 | $500 |
| Fitness / Beauty | $75 | $24 | $18 | $12 | $500 |
| Retail / Other | $40 | $13 | $10 | $7 | $500 |

First 10 Coffee+ customers in Williamsburg are $0 (Pilot). After pilot, $500/month minimum + per-customer + retention add-on.

---

### Dispute SLA (tiered by plan)

| Plan | SLA | Includes |
|------|-----|----------|
| **Pilot** | 72h | Standard resolution + notify parties |
| **Operator** | 24h | Senior review + notify parties |
| **Neighborhood** | 24h + audit trail export | CSV/JSON/PDF export of all ConversionOracle logs, DisclosureBot screens, 3-layer verification traces, QR timestamps, geo data |

---

## G. UI TEMPLATE REFERENCE

### v5.1 New Components

| Component | Path | Use |
|-----------|------|-----|
| `SLRWidget` | `components/merchant/SLRWidget.tsx` | Merchant dashboard — SLR big number + SVG line chart (Champagne vs Tertiary target line) |
| Per-vertical pricing card | `app/(marketing)/pricing/[category]/` | Category pages — unit-econ table (AOV × visits → LTV → Push rate) + retention table |
| Risk card severity | `app/(marketing)/trust/risk-register/` | 9-item grid — left-edge stripe (Critical/High/Medium/Low = Primary/Champagne/Tertiary/Graphite) |
| Accuracy chart | `app/(marketing)/conversion-oracle/accuracy/` | ConversionOracle accuracy viz — target bands (75%/85%/90%) + NOW marker |
| Equity pool signup | `app/(creator)/creator/equity-pool/*` | 3-row eligibility gate (icon + label + value + pass/fail chip) |
| DisclosureBot audit | `app/(admin)/admin/disclosure-audits/*` | Table row with sticky 420px detail sidebar (post preview, missing tags, approve/reject buttons) |
| Pilot economics calculator | `app/(marketing)/merchant/pilot/economics/*` | Sticky form (vertical dropdown, 3 sliders) + 7 collapsible output cards (Darky big number + label + formula) |

### Section Patterns

**Hero split layout:** Text left (typewriter h1 + CTA) + Lottie right → stacks on mobile  
**About numbered:** Image left + numbered list (01, 02) right → 2-column list on lg+  
**Services:** Icon cards left (AOS fade-up stagger) + SVG illustration right  
**Stats/Features:** 3 counter blocks around central image + parallax  
**Challenges grid:** Header left + 6-item numbered 2×3 grid right  
**Join CTA:** Centered, counter in headline, 3 checkmark benefits, CTA button  
**Testimonials + Ticker:** Swiper carousel above + full-bleed marquee stripe below

### Page Structure Blueprint

```
header → sticky nav (Headroom: hide on scroll-down, pin on scroll-up)
hero → full-viewport split (text+Lottie)
main
  sections → 80-120px padding, decorative SVG shapes (z-index: -1)
  join → CTA section
  testimonials → Swiper + ticker
footer → logo, nav, socials, back-to-top
```

**Library stack:** GSAP + ScrollTrigger, Lenis, AOS, Swiper, CountUp.js, Headroom.js, Shuffle.js, Lottie Player, SweetAlert2, Vanilla LazyLoad, ProgressBar.js

---

## H. BRAND VOCABULARY REFERENCE (v5.1 Swap Table)

| v5.0 / v4 (RETIRED) | v5.1 Replacement |
|---|---|
| AI-Powered Customer Acquisition A-g-e-n-c-y | **Vertical AI for Local Commerce** (category) + **Customer Acquisition Engine** (product) |
| m-a-r-k-e-t-p-l-a-c-e | **engine** / **network** |
| P-e-r-f-o-r-m-a-n-c-e-B-a-s-e-d Creator M-a-r-k-e-t-i-n-g | **Vertical AI for Local Commerce** |
| verified visit | **AI-verified customer** |
| QR-verified (alone) | **triple-checked: QR + Claude Vision + geo-match** |
| subscription / $19.99/mo | **outcome-based billing** + $500/mo min |
| flat $40 per customer | **per-customer tiered by vertical ($15-85) + Retention Add-on ($8-24)** |
| influencer / influencer m-a-r-k-e-t-i-n-g | **creator** / creator network |
| platform | **engine** / **network** / **infrastructure** |
| GMV north-star | **Software Leverage Ratio (SLR)** |

---

## QUICK HANDOFF CHECKLIST (For Z)

### Read first
- [ ] This handoff doc (sections A–H)
- [ ] `/mnt/Push/.claude/UPDATE_INSTRUCTIONS_v5_1.md` (v5.1 hardening, 10 YC/VC fixes)
- [ ] `/mnt/Push/.claude/CLAUDE_CODE_V5_1_INSTRUCTIONS.md` (engineering execution)

### Then reference as needed
- [ ] `/mnt/Push/Design.md` — canonical design tokens
- [ ] `/mnt/Push/.claude/skills/push-brand-voice/SKILL.md` — brand voice detail
- [ ] `/mnt/Push/.claude/skills/push-creator/SKILL.md` — creator system detail
- [ ] `/mnt/Push/.claude/skills/push-attribution/SKILL.md` — verification + ConversionOracle
- [ ] `/mnt/Push/.claude/skills/push-campaign/SKILL.md` — campaign workflow + SLAs

### For code/product handoff
- [ ] Design.md (all UI must conform to v5.1 tokens)
- [ ] push-creator/SKILL.md (Two-Segment model, commission tables, scoring)
- [ ] push-attribution/SKILL.md (3-layer verification, ConversionOracle training)
- [ ] push-campaign/SKILL.md (6-phase lifecycle, vertical pricing, dispute SLAs)

### Key shifts from v5.0 → v5.1
- [ ] Design: Pearl Stone background + Champagne Gold + Graphite + Obsidian left-border
- [ ] Brand: "Vertical AI for Local Commerce" + "Customer Acquisition Engine" (not "A-g-e-n-c-y")
- [ ] Creator: Two-Segment model (T1-T3 per-customer / T4-T6 retainer+equity)
- [ ] Pricing: Vertical-tiered ($15-85) + Retention Add-on ($8-24 per repeat visit)
- [ ] Verification: 3-layer (QR + Claude Vision + geo) produces ConversionOracle training labels
- [ ] DisclosureBot: FTC pre-screen gates both Phase 3.5 draft and Phase 4 publish
- [ ] North-star: **Software Leverage Ratio (SLR) = active campaigns ÷ ops FTE, target ≥ 25 by Month-12**

---

**Generated:** 2026-04-18  
**Next sync:** After Z onboarding, before Week 0 alignment meeting
