# 11 — 设计系统 v5.1（权威令牌 + 组件规范）

**受众：** Z（做 UI 改动、review 前端 PR、或设计新页面时的第一站）
**权威来源：** `/mnt/Push/Design.md`（v5.1，2026-04-19 锁定）
**与 v5.0 的关键差异：** 背景色 Papaya Whip → Pearl Stone；新增 Champagne Gold + Graphite；Creator 扩到 6-tier（加 Obsidian）；7 个 v5.1 新组件

---

## 1. 设计哲学（一句话）

**Editorial Hard Modern**：直角 + 窄字距 + 大字体 + 极简色板 + 受控动效。参考基因 = `ashleybrookecs.com`（编辑式大字）× `sanrita.ca`（极简艺术感）× Sticky Grid Scroll（渐进展开）。

**不要：** soft UI、glassmorphism、圆角卡片、彩虹渐变、低饱和 emoji 装饰、AI chat bubble 风格。

---

## 2. Color Tokens

### 2.1 品牌六色（Brand Core 6）

| Token | Name | Hex | 语义 |
|---|---|---|---|
| `--primary` | Flag Red | `#c1121f` | CTA、主按钮、Alert、主互动 |
| `--accent` | Molten Lava | `#780000` | Hover 深态、overlay、Primary 深变体 |
| `--dark` | Deep Space Blue | `#003049` | 主文本、Header、深 Panel |
| `--tertiary` | Steel Blue | `#669bbc` | Link、Badge、Info 状态、次级 CTA |
| `--champagne` | Champagne Gold | `#c9a96e` | 顶级 tier 标识、Featured 元素、Premium 徽标 |
| `--light` | Pearl Stone | `#f5f2ec` | 默认页面背景（替代 v5.0 Papaya Whip） |

**Champagne Gold 使用上限：** 每页最多出现 3 次。必须配冷色（Deep Space Blue / Steel Blue / Graphite）中和防 warm drift。

**不得新增品牌色。** 如需第六种区分用途，先走 Design.md 变更流程。

### 2.2 Surface 三层系统（v5.1 新）

| Token | Hex | 用途 |
|---|---|---|
| `--surface` | Pearl Stone `#f5f2ec` | 默认页面背景、Panel、Card 底色 |
| `--surface-bright` | Snow `#fafaf8` | Hero Section、高对比区 |
| `--surface-elevated` | Pure White `#ffffff` | Modal、Elevated Card，通过分层表达深度（不用 shadow） |

**原则：** 用 surface 层级代替 box-shadow。Pure White 是最高 z-index 的视觉信号。

### 2.3 支撑色

| Token | Value | 用途 |
|---|---|---|
| `--graphite` | `#4a5568` | 次级文本、Icon、底层 UI（比 muted 更浓，比 dark 更柔） |
| `--line` | `rgba(0, 48, 73, 0.12)` | 分割线、border |
| `--surface-muted` | `rgba(0, 48, 73, 0.04)` | 次级区块底色（比 surface 稍暗） |

### 2.4 Creator Tier 六色（独立色相，禁止共用）

| Tier | Material | Hex | Badge 样式 |
|---|---|---|---|
| Seed | Clay | `#b8a99a` | Dashed border、深色文字、outlined |
| Explorer | Bronze | `#8c6239` | Solid fill、白字 |
| Operator | Steel | `#4a5568` | Solid fill、白字 |
| Proven | Gold | `#c9a96e` | Solid fill、深色文字 |
| Closer | Ruby | `#9b111e` | Solid fill、白字、`badgeShimmer` 2.8s |
| Partner | Obsidian | `#1a1a2e` | Solid fill、白字、`badgeShimmer` 2.4s + **3px 左 Flag Red 边** |

**Obsidian 关键细节：** Steel `#4a5568` 和 Obsidian `#1a1a2e` 在 badge 尺寸下视觉相近。**3px 左 Flag Red 边是 Obsidian 的唯一差异化标识**，不得省略。

**Badge 格式：** CS Genio Mono 10px 粗 700 大写 → `[Material] · [Tier Name]`
例：`Gold · Proven`、`Obsidian · Partner`

---

## 3. Typography

### 3.1 字体栈（严格双字体）

- **Display：** Darky（所有标题、大字）
- **Body：** CS Genio Mono（所有正文、标签、UI 文本）

**禁止引入第三种字体。** 如果第三方组件自带字体，覆写。

### 3.2 Darky 权重（9 级可用）

| Weight | 语义 |
|---|---|
| 900 Black | Display Hero、Key Stat 大数字 |
| 800 ExtraBold | H1、Section Title |
| 700 Bold | H2 |
| 600 SemiBold | H3 / H4 |
| 400 Regular | 少用 |
| 200-300 Thin/Light | Secondary/Ghost text（对比用） |

**编辑式签名：** 900 标题旁放 200/300 的 stat 数字 = Push 的视觉识别。利用对比，不要居中正态字重。

### 3.3 Type Scale（权威）

| 元素 | 字体 | 字号 | 权重 | Letter-Spacing |
|---|---|---|---|---|
| Display Hero | Darky | `clamp(64px, 12vw, 160px)` | 900 | `-0.06em` |
| H1 | Darky | `clamp(48px, 6vw, 80px)` | 800 | `-0.05em` |
| H2 | Darky | 36px | 700 | `-0.03em` |
| H3 | Darky | 24px | 600 | `-0.02em` |
| H4 | Darky | 20px | 600 | `-0.02em` |
| Body | CS Genio Mono | 16px | 400 | 0 |
| Small Label | CS Genio Mono | 14px | 400 | `0.01em` |
| Caption | CS Genio Mono | 12px | 400 | `0.02em` |
| Eyebrow | CS Genio Mono | 11px | 700 | `0.08em`（uppercase） |

---

## 4. Shape & Spacing

### 4.1 圆角规则

**默认：** `border-radius: 0`（整个产品硬直角）

**例外（仅这三个）：**
- Map pins → `50%`（圆形）
- Filter chips → `50vh`（胶囊）
- Back-to-top button → `50%`（圆形）

**第三方组件的圆角必须覆写为 0。** 如 Leaflet、Headless UI、Swiper 默认带圆角，全局 CSS 覆写。

### 4.2 8px 基础网格

间距值：`8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 120`。不要使用 10/14/18 这种奇数步长。

Section 垂直间距：`80-120px`（学 sanrita.ca 的大留白感）。

---

## 5. Animation Tokens

| Keyframe | 时长 | Easing | 用途 |
|---|---|---|---|
| `fadeIn` | 300ms | ease | Card/Section 入场 |
| `slideInRight` | 200ms | ease | Side Panel、Toast |
| `scrollReveal` | 600ms | `cubic-bezier(0.22, 1, 0.36, 1)` | Section 滚动显现 |
| `feedCardIn` | 500ms | `cubic-bezier(0.22, 1, 0.36, 1)` | Feed Grid Card 入场 |
| `badgeShimmer` | 2.8s loop | linear | Ruby tier badge |
| `tierShimmer` | 2.4s loop | linear | Partner tier（Obsidian） |

### 5.1 微交互

- **Card hover lift：** `translateY(-10px)`，360ms cubic-bezier
- **Image hover zoom：** `scale(1.10)`，600ms cubic-bezier
- **Link hover：** 下划线从左滑入，300ms ease

### 5.2 动画铁律

- **不要动 width/height/top/left** — 只用 `transform` 和 `opacity`（GPU 加速）
- **必须 respect `prefers-reduced-motion`** — 提供 0ms fallback
- **入场动画 ≤ 400ms** — 超过就显得拖沓
- **避免无限循环动画** — shimmer 是明确的 premium 信号，不要滥用

---

## 6. Interaction Philosophy（三模式基因）

### 6.1 Editorial Scroll（ashleybrookecs.com）

- 巨型 Display Typography（80-160px）
- Numbered Sections（`01 / 02 / 03` 标注）
- GSAP ScrollTrigger 驱动的显现
- Brand Showcase Stripe（横向 marquee）

**何时用：** 首页、About、案例展示。

### 6.2 Minimal Artsy（sanrita.ca）

- 极致留白（垂直 80-120px）
- Scroll-to-enter 门禁（hero 全屏、滚动才露主内容）
- Monospace 美学
- 受控动画（400-600ms）
- 可选时间/定位元数据（"11:47 PM · Williamsburg, NY"）

**何时用：** Landing、Thought Leadership、创始人信。

### 6.3 Sticky Grid Scroll（codrops）

- 渐进显现网格
- Sticky 容器，grid cells 依次显现
- GSAP ScrollTrigger + Lenis smooth scroll
- 用于作品/资源探索类页面

**何时用：** Creator discovery、案例库、资源网格页。

---

## 7. Library Stack

| 库 | 版本/来源 | 用途 |
|---|---|---|
| GSAP + ScrollTrigger | `gsap@3.14` | 滚动动画、时间线 |
| Lenis | `lenis@1.3` | Smooth scroll（整站开启） |
| AOS | latest | Animate-on-scroll（辅助简单入场） |
| Swiper | latest | Carousel、Testimonial 滑动 |
| CountUp.js | latest | 数字计数器（Stats Section） |
| Headroom.js | latest | Sticky Nav（向下滚藏，向上滚显） |
| Lottie Player | latest | JSON 动画（Hero illustration） |
| Leaflet | `leaflet@1.9` | Map pins（唯一圆形例外） |
| Shuffle.js | latest | Grid 筛选过滤 |
| SweetAlert2 | latest | 非阻塞 modal / confirm |

**引入新库必须走 Design.md 变更流程。**

---

## 8. v5.1 新增组件（7 个）

| 组件 | 路径 | 核心视觉 |
|---|---|---|
| `SLRWidget` | `components/merchant/SLRWidget.tsx` | Merchant Dashboard 北极星 widget：Darky 900 大数字 + SVG 折线图，Champagne 线 vs Tertiary 目标线 |
| Per-vertical pricing card | `app/(marketing)/pricing/[category]/` | Unit econ 表（AOV × Visits → LTV → Push Rate）+ Retention 表 |
| Risk card severity | `app/(marketing)/trust/risk-register/` | 9 项风险网格，左边缘色条按严重度：Critical=Primary / High=Champagne / Medium=Tertiary / Low=Graphite |
| Accuracy chart | `app/(marketing)/conversion-oracle/accuracy/` | ConversionOracle 精度可视化：75%/85%/90% 目标带 + NOW 标记 |
| Equity pool signup | `app/(creator)/creator/equity-pool/*` | 三行资格门禁（icon + label + value + pass/fail chip） |
| DisclosureBot audit | `app/(admin)/admin/disclosure-audits/*` | Table 行 + 420px sticky 详情侧栏（post 预览、缺失标签、Approve/Reject） |
| Pilot economics calculator | `app/(marketing)/merchant/pilot/economics/*` | Sticky form（vertical 下拉 + 3 滑杆）+ 7 张折叠输出卡（Darky 大数字 + label + 公式） |

---

## 9. Section Patterns（页面积木）

**Hero Split Layout：** 左文（typewriter h1 + CTA）+ 右 Lottie → 移动端纵向堆叠
**About Numbered：** 左图 + 右编号列表（01, 02, ...）→ lg+ 双列
**Services：** 左 Icon Cards（AOS fade-up 错峰） + 右 SVG 插画
**Stats/Features：** 中央图 + 周围 3 个 counter block + parallax
**Challenges Grid：** 左标题 + 右 6 项 2×3 编号网格
**Join CTA：** 居中、标题含 counter、3 checkmark benefit、1 个 CTA 按钮
**Testimonials + Ticker：** 上 Swiper carousel + 下整幅 marquee stripe

## 10. 标准页面骨架

```
header → sticky nav (Headroom: 下滚隐藏 / 上滚固定)
hero → full-viewport split (text + Lottie)
main
  sections → 80-120px padding，装饰 SVG 形状（z-index: -1）
  join → CTA Section
  testimonials → Swiper + Ticker
footer → logo、nav、socials、back-to-top 按钮
```

---

## 11. 可访问性底线

- 正文色对比度 ≥ 4.5 : 1（Deep Space Blue on Pearl Stone 通过）
- Champagne Gold 不单独用于正文（对比度不够）— 只作装饰/徽标
- 所有互动元素有可见 focus ring（不是 `outline: none`）
- 所有图片必须有 alt，装饰性 SVG 用 `aria-hidden="true"`
- 动画必须 respect `prefers-reduced-motion`

---

## 12. v5.0 → v5.1 迁移清单

| 类别 | v5.0 | v5.1 |
|---|---|---|
| 页面背景 | Papaya Whip `#fdf0d5` | Pearl Stone `#f5f2ec` |
| Surface | 单层 Papaya Whip | 三层（Pearl Stone / Snow / Pure White） |
| 新品牌色 | — | + Champagne Gold + Graphite |
| Creator tier | 5 色（Seed/Explorer/Operator/Proven/Closer） | **6 色，新增 Obsidian** |
| Obsidian 标识 | — | **3px 左 Flag Red 边** |
| 新组件 | — | **7 个 v5.1 组件**（SLRWidget、per-vertical 定价卡、风险网格、精度图、equity 门禁、DisclosureBot audit、pilot 计算器） |

**迁移原则：** 一律以 `/mnt/Push/Design.md` 为准。`/mnt/Project Push/Design.md` 和 `/mnt/Push_Portal/Design.md` 是遗留，作 Portal 单独迭代时再考虑对齐。

---

## 13. 偏离流程

如需偏离 Design.md（新增颜色、引入新字体、改圆角规则）：

1. 先在 PR 里列出偏离理由 + 截图
2. @ Jiaming + Z 双重 review
3. 合并前更新 `/mnt/Push/Design.md`（新增 token、更新规则说明）
4. 同步更新此文档与 `push-website` / `push-ui-template` skill

**不允许：** PR 里沉默偏离，或只在局部页面 hardcode 新值。

---

**下一份：** [12_BRAND_VOICE.md](./12_BRAND_VOICE.md) — 品牌声音、文案模板、受众口径、禁止词表
