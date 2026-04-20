# Push — Design System

> Authoritative design reference for all UI work on the Push merchant platform.
> Claude Code must read this file before any frontend change.

---

## Visual Direction

Editorial and premium. Dark navy sidebar against warm stone backgrounds. Typographic contrast between display (Darky, heavy, italic) and monospace body text (CS Genio Mono). Zero border-radius everywhere — hard edges signal precision and trust. Offset shadow system (3px/6px solid) instead of blur. Light mode only.

References: ashleybrookecs.com (editorial large type) · sanrita.ca (minimal, art-forward) · Stripe Dashboard (data density)

---

## Color Palette

| Token | Hex | Role |
|---|---|---|
| `--primary` | `#c1121f` | Flag Red — CTA, alerts, active states |
| `--accent` | `#780000` | Molten Lava — hover, deep emphasis, shadows |
| `--dark` | `#003049` | Deep Space Blue — text, headers, nav bg |
| `--tertiary` | `#669bbc` | Steel Blue — info, links, badges |
| `--champagne` | `#c9a96e` | Champagne Gold — premium identity, delta highlights |
| `--surface` | `#f5f2ec` | Pearl Stone — default bg, panels |
| `--surface-bright` | `#fafaf8` | Snow — hero bg, body default |
| `--surface-elevated` | `#ffffff` | Pure White — cards, modals |
| `--graphite` | `#4a5568` | Secondary text, icons |

**Derived tokens**
```
--line:          rgba(0, 48, 73, 0.12)   /* borders */
--line-strong:   rgba(0, 48, 73, 0.22)   /* strong borders */
--text-muted:    rgba(0, 48, 73, 0.55)   /* muted text */
--surface-muted: rgba(0, 48, 73, 0.035)  /* subtle fills */
--champagne-light:  rgba(201, 169, 110, 0.12)
--champagne-border: rgba(201, 169, 110, 0.35)
```

**Do not add new colors.** All UI must use the 6 brand colors above plus derived values.

---

## Typography

### Fonts
| Font | Use | Weights available |
|---|---|---|
| **Darky** | Headings, display, logo, card titles | 100–900 |
| **CS Genio Mono** | Body text, labels, UI, buttons, captions | 400 (regular + italic) |

No other fonts. No Google Fonts. Both fonts are self-hosted in `/public/fonts/`.

### Type Scale
```
--text-display: clamp(64px, 12vw, 160px)   /* editorial hero numbers */
--text-h1:      clamp(48px, 6vw, 80px)
--text-h2:      36px
--text-h3:      24px
--text-h4:      20px
--text-body:    16px
--text-small:   14px
--text-caption: 12px
--text-eyebrow: 13px
```

### Typography Rules
- `h1–h6`: Darky, color `--dark`, `line-height: 1.05`
- `h1`: weight 900, `letter-spacing: -0.05em`
- `h2`: weight 700, `letter-spacing: -0.03em`
- `h3–h4`: weight 600, `letter-spacing: -0.02em`
- Eyebrow labels: CS Genio Mono, 13px, weight 700, `letter-spacing: 0.08em`, uppercase, color `--primary`
- Display numbers: Darky Black (900), `letter-spacing: -0.06em`, `line-height: 0.92`
- Thin decorative: Darky weight 100, color `--line-strong`
- Body copy: CS Genio Mono, 16px, `line-height: 1.6`

---

## Spacing

Base unit: **8px grid**

```
--space-1:  8px
--space-2:  16px
--space-3:  24px
--space-4:  32px
--space-5:  40px
--space-6:  48px
--space-7:  56px
--space-8:  64px
--space-9:  72px
--space-10: 80px
--space-12: 96px
--space-15: 120px
```

Max content width: `--content-width: 1200px`

---

## Border Radius

**Zero everywhere.** `border-radius: 0` is a hard rule.

Exceptions (only these three):
- Map pins / avatars: `border-radius: 50%`
- Filter chips: `border-radius: 50vh`
- Back-to-top button: `border-radius: 50%`

When using third-party components (Leaflet, etc.), override their border-radius to 0.

---

## Shadows & Depth

### Button shadow system
```
--btn-shadow:       3px 3px 0 var(--accent)     /* default */
--btn-shadow-hover: 6px 6px 0 var(--dark)       /* hover */
```

### Card shadows (blur-based)
```css
.card-shadow-sm  { box-shadow: 0 1px 3px rgba(0,48,73,0.06), 0 1px 2px rgba(0,48,73,0.04) }
.card-shadow-md  { box-shadow: 0 4px 12px rgba(0,48,73,0.08), 0 2px 4px rgba(0,48,73,0.06) }
.card-shadow-lg  { box-shadow: 0 8px 32px rgba(0,48,73,0.10), 0 4px 8px rgba(0,48,73,0.07) }
```

### KPI card hover
```css
box-shadow: 0 16px 40px rgba(0,48,73,0.1), 2px 2px 0 var(--accent);
```

---

## Buttons

Three variants. All use CS Genio Mono, font-size 14px, weight 700, uppercase, `letter-spacing: 0.05em`, padding `16px 32px`.

```css
.btn-primary    { background: #c1121f; color: #fff; border: 1px solid #c1121f; box-shadow: 3px 3px 0 #780000 }
.btn-secondary  { background: #f5f2ec; color: #003049; border: 1px solid #003049 }
.btn-ghost      { background: transparent; color: #003049; border: 1px solid rgba(0,48,73,0.12) }
```

Hover: primary → `--accent` bg, shadow `6px 6px 0 --dark`. Secondary → dark bg, light text. Active: `scale(0.97)`.

Offset shadow buttons (dashboard):
```css
box-shadow: 2px 2px 0 var(--accent);
/* hover: */
box-shadow: 4px 4px 0 var(--accent); transform: translateY(-2px);
```

---

## Layout — Dashboard Shell

```
┌─────────────────────────────────────────┐
│  Top Nav (60px, bg: --dark)             │
├──────────┬──────────────────────────────┤
│ Sidebar  │  Main content               │
│ (220px   │  padding: 48px              │
│  bg:dark)│  bg: --surface              │
│  sticky  │                             │
└──────────┴──────────────────────────────┘
```

- Nav: fixed, height 60px, `z-index: 100`
- Sidebar: sticky top 60px, height `calc(100svh - 60px)`, width 220px
- Main: `flex: 1`, `padding: 48px`, `overflow-y: auto`

---

## Components

### Nav Bar
- Logo: Darky 26px, weight 900, italic, `letter-spacing: -0.04em`, color `--surface`, red dot accent
- Center title: CS Genio Mono 12px, weight 700, uppercase, `letter-spacing: 0.12em`, opacity 38%
- Avatar: 32×32px, bg `--primary`, square (`border-radius: 0`)
- Sign out: CS Genio Mono 12px, border `rgba(255,255,255,0.1)`, hover border opacity 30%

### Sidebar Nav Items
- Default: color `rgba(245,242,236,0.5)`, `border-left: 2px solid transparent`
- Hover: color `--surface`, bg `rgba(245,242,236,0.05)`
- Active: color `--surface`, bg `rgba(193,18,31,0.14)`, `border-left-color: --primary`
- Badge: bg `--primary`, 18×18px square, font-size 10px, weight 800
- Section labels: 11px, weight 700, `letter-spacing: 0.14em`, uppercase, opacity 22%

### KPI Cards
- bg `--surface-elevated`, border `rgba(0,48,73,0.1)`, `border-top: 2px solid` (activates red on hover)
- Value: Darky, `clamp(48px, 4.5vw, 68px)`, weight 900, `letter-spacing: -0.05em`, `line-height: 0.9`
- Label: 10px, weight 700, `letter-spacing: 0.14em`, uppercase, opacity 45%
- Hover: `translateY(-4px)`, card-shadow-lg + offset shadow
- Accent variant: bg `--dark`, value color `--surface`, delta color `--champagne`
- Stagger entrance: `db-slideInUp`, delays 40/100/160/220ms

### Status Badges
```
Active:  bg rgba(42,125,79,0.1)  | color #1e6b42 | border rgba(42,125,79,0.22)
Paused:  bg rgba(0,48,73,0.05)   | color muted   | border rgba(0,48,73,0.1)
Draft:   bg transparent          | color --tertiary | border --tertiary
Closed:  bg rgba(193,18,31,0.07) | color --primary  | border rgba(193,18,31,0.18)
```
All have `::before` dot indicator (4×4px, `border-radius: 50%`).

### Creator Tier Badges
Inline-block, CS Genio Mono, 10px, weight 700, uppercase, `letter-spacing: 0.08em`, padding `5px 12px`, `border-radius: 0`.

| Tier | Style |
|---|---|
| Seed (Clay) | Transparent bg, dashed border `rgba(184,169,154,0.65)` |
| Explorer (Bronze) | bg `#8c6239`, white text |
| Operator (Steel) | bg `#4a5568`, white text |
| Proven (Gold) | bg `#c9a96e`, dark text |
| Closer (Ruby) | bg `#9b111e`, white text |
| Partner (Obsidian) | bg `#1a1a2e`, white text, `border-left: 3px solid #c1121f` |

### Filter Tabs
- Inline group with `border: 1px solid rgba(0,48,73,0.1)`, bg `--surface-elevated`
- Each button: CS Genio Mono 12px, weight 700, uppercase, `letter-spacing: 0.08em`
- Active: bg `--surface`, weight 800, color `--dark`
- Separated by `border-right: 1px solid` dividers

### Application Cards
- Action buttons: Accept (dark bg, offset shadow), Reject (ghost, red hover), Approve (green), View (steel blue ghost)
- Milestone progress bar: 2px height, `--primary` fill, max-width 240px
- Milestone tags: 9px, weight 800, uppercase. Action=bronze, Done=green, Default=muted

### Empty States
- Alignment: `flex-start` (left-aligned), not centered
- Oversize title: Darky, `clamp(40px, 5vw, 64px)`, weight 900, `letter-spacing: -0.05em`, `line-height: 0.95`
- Sub text: 14px, opacity 50%, `max-width: 360px`, `line-height: 1.7`
- CTA: text link with `border-bottom: 2px solid --primary`

---

## Animations & Transitions

```
--t-fast:   150ms ease
--t-base:   300ms ease
--t-slow:   400ms ease-in-out
--t-reveal: 600ms cubic-bezier(0.22, 1, 0.36, 1)
```

### Keyframes
```css
@keyframes db-slideInUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes db-fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes shimmer {
  0%   { background-position: -400px 0; }
  100% { background-position: 400px 0; }
}
```

### Scroll Reveal
Class `.reveal` on elements, JS adds `.visible` via IntersectionObserver:
```css
.reveal         { opacity: 0; transform: translateY(32px); transition: opacity 0.65s, transform 0.65s cubic-bezier(0.22,1,0.36,1) }
.reveal.visible { opacity: 1; transform: translateY(0) }
```

### Stagger Pattern
Cards in a grid stagger with `animation-delay` at 30–70ms increments per child.

---

## Forms

- Label: CS Genio Mono, 12px, weight 700, uppercase, `letter-spacing: 0.08em`, color `--text-muted`
- Input: `border: 1px solid --line`, bg `--surface`, `border-radius: 0`
- Focus: `border-color: --primary`
- Error: 12px, color `--primary`

---

## Skeleton Loading

```css
background: linear-gradient(90deg,
  rgba(0,48,73,0.06) 25%,
  rgba(0,48,73,0.10) 37%,
  rgba(0,48,73,0.06) 63%
);
background-size: 400px 100%;
animation: shimmer 1.4s ease infinite;
```

---

## Utilities

```css
.grain-overlay::after   /* SVG noise texture, opacity 0.035 */
.eyebrow                /* uppercase label, --primary, 13px */
.display-text           /* Darky 900, clamp 64–160px */
.display-thin           /* Darky 100, decorative ghost */
.heading-light          /* Darky 300 */
.link-underline         /* animated underline on hover */
.link-animated          /* same as link-underline */
.skip-nav               /* accessibility skip link */
```

---

## Do's and Don'ts

**Do**
- Use the 6 brand colors only
- Keep border-radius at 0 (except the 3 exceptions)
- Use Darky for all display/heading text
- Use CS Genio Mono for all body, labels, UI text
- Use offset shadows (solid, no blur) for interactive CTAs
- Stick to the 8px spacing grid

**Don't**
- Add new colors, fonts, or border-radius values
- Use centered empty states (always left-align)
- Use blur-heavy shadows on buttons
- Use custom cursors (native cursor only)
- Use dark mode (light mode only)
- Import external icon libraries — use inline SVG

---

## Agent Prompt

When building any page or component for Push:

> "Follow DESIGN.md strictly. Use Darky for all headings/display text and CS Genio Mono for all body/UI text. Apply border-radius: 0 to everything except map pins (50%), filter chips (50vh), and back-to-top (50%). Use only the 6 brand colors: Flag Red #c1121f, Molten Lava #780000, Pearl Stone #f5f2ec, Deep Space Blue #003049, Steel Blue #669bbc, Champagne Gold #c9a96e. Offset shadows (3px/6px solid) on CTAs, blur shadows on cards. Stagger card animations at 30–70ms intervals. Left-align empty states."
