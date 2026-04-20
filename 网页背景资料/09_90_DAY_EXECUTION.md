# 09 · 90-Day Execution Plan

**Authority：** `/mnt/.auto-memory/push_v5_1_execution_plan.md`
**Read time：** 20 min

---

## 0. TL;DR

- **Week 0 三件硬启动未完成，Week 1 不能推进** (alignment 会议 / equity 签字 / Prum 的 Williamsburg 对话)
- **12 周 milestone 硬承诺：** M3 = 12 paying / 150 verified / $8K MRR / SLR 12 / AI ≥88%
- **不达标 = YC 申请推迟 4 周** (不是 "再努力一下")
- 三条红线：不扩展第 2 个 neighborhood / 不做非 Pilot 必需 feature / 不雇全职员工

---

## 1. Week 0 硬启动（本周内完成）

### 1.1 v5.1 alignment 全员会议（60 分钟）

**时间：** 2026-04-19 (Sunday) 10am ET
**地点：** Zoom (录像，供新成员 onboard)
**参与：** Jiaming / Z / Lucy / Prum / Milly 全到（缺 1 人 → 延期）

**Agenda（60 min）：**

| 分钟 | 话题 | Owner |
|---|---|---|
| 0-5 | v5.0 → v5.1 总结：10 个 YC/VC 尽调漏洞 | Jiaming |
| 5-15 | 三条核心变化：category/vertical/moat | Jiaming |
| 15-25 | Williamsburg Coffee+ beachhead 为什么 | Jiaming + Prum |
| 25-35 | Two-Segment creator 经济 | Lucy |
| 35-45 | ConversionOracle + DisclosureBot tech flywheel | Z |
| 45-55 | 90 天 milestone + 个人 KR | 每人 2 min |
| 55-60 | 问题 + action item 分配 | All |

**Deliverables：**
- Zoom 录像上传 Notion
- 会议纪要 (Jiaming scribing) 2h 内
- 每人 Week 1 任务列表

### 1.2 Founder equity agreement 签字

**平台：** Clerky ($300 fee)
**Template：** Standard founder stock purchase agreement w/ reverse vesting

**Terms (v5.1 locked)：**
- 4-year vesting, 1-year cliff
- Reverse vesting on founder departure
- Acceleration on acquisition (single-trigger for cliff, double-trigger beyond)

**Split (proposed, 需 founder 会议最终确认):**
- Jiaming (CEO) 32-36%
- Z (CTO) 28-30%
- Lucy, Prum, Milly split remaining ~24-28% per role contribution

**时间线：**
- 2026-04-19: 会议中确认 split
- 2026-04-20: Clerky 账户创建
- 2026-04-22: 文档准备 + 律师 30min review ($200)
- 2026-04-25: 全员签字
- 2026-04-26: 83(b) election 提交 (30-day window 关键!)

### 1.3 Prum: 10 家 Williamsburg Coffee+ 对话

**Target：** 10 in-person 访问 + 5 LOIs signed

**Prum 本周 schedule：**
- Day 1 (4/19): Target list finalize + business hours 研究
- Day 2 (4/20): 3 visits (morning rush → coffee moment)
- Day 3 (4/21): 3 visits
- Day 4 (4/22): 2 visits + 2 LOI follow-ups
- Day 5 (4/23): 2 visits + 3 LOI pushes
- Day 6 (4/24): 所有 "interested" 的第 2 轮 touch
- Day 7 (4/25): Weekly report + LOI 签字状态

**Escalation：** 若 Day 5 结束 LOIs < 3 → Jiaming + Prum 重新评估 pitch / vertical / territory

---

## 2. 90-Day Milestone（硬承诺）

| 指标 | 60-Day (M2) | **90-Day (M3)** | M5 (YC Ready) |
|---|---|---|---|
| Paying merchants | 5 | **12** | 15+ |
| Verified customers | 50 | **150** | 300+ |
| MRR | $2,500 | **$8,000** | $15,000+ |
| AI accuracy (ConversionOracle) | ≥80% | **≥88%** | ≥90% |
| Manual review rate | ≤30% | **≤20%** | ≤15% |
| Active creators | 40 | **80** | 120+ |
| Campaign cycle time | ≤7 days | **≤4 days** | ≤3 days |
| SLR | 8 | **12** | 18+ |
| Merchant NPS | ≥40 | **≥50** | ≥55 |
| DisclosureBot 合规率 | ≥95% | **≥98%** | ≥98% |

**硬规则：** 90-day 任何一项缺 2+ → YC 申请推迟到下一轮 Batch。

---

## 3. Month 1（Week 1-4）

### Week 1: Pilot foundation

| Owner | Tasks |
|---|---|
| **Jiaming** | Monday v5.1 alignment 会议主持 / Clerky equity 设置 / Pilot ToS 律师 review / YC 申请 draft V1 |
| **Z** | `qr_scans` migration / Claude Vision live call / `ai_verifications` insert pipeline / 10 次 dry-run |
| **Lucy** | DM 20 Williamsburg creators / Onboard 10 active / First 5 campaigns scheduled |
| **Prum** | 10 merchant visits / 5 LOIs / Pilot merchant #1-2 live |
| **Milly** | QR poster designs / Pilot ToS design / Creator onboarding video script / Social starter content |

### Week 2: First pilots live

| Goal | Status check |
|---|---|
| 5 pilot merchants active | Daily update in Slack |
| 50 verified customers | Friday KPI review |
| 0 FTC violations | Tuesday/Friday DisclosureBot audit |
| ConversionOracle Stage 1 bootstrapping | ≥500 labels by EOW |

### Week 3: Auto-upgrade flow

**Triggers：**
- First 3 merchants cross 10-customer threshold → auto-upgrade to Operator ($500/mo)
- MRR first $1,500 recognized
- Case study #1 draft: "Our first Operator: how [Cafe] got 12 customers in 10 days"

### Week 4: Operational rhythm

| Function | Ratification |
|---|---|
| Weekly standup Monday 9am | ✅ recurring |
| Sales Slack channel #sales-williamsburg | ✅ active |
| Verification ops playbook v1 | Review by Z + team |
| Billing invoice email template | Live |
| Dispute resolution SOP | Manual for M1 |

---

## 4. Month 2（Week 5-8）

### Week 5-6: Scale + ConversionOracle v1

**Engineering：**
- ConversionOracle v1 fine-tune launch (requires ≥1K labels)
- ±25% accuracy milestone
- 2-3 neighborhoods of content ready for expansion (only prep, no commit)

**Sales (Prum)：**
- Target: 12 paying merchants by Week 6 end
- Start charging operator plan $500/mo minimum
- First Neighborhood ($2,500/mo) merchant conversation开始

**Creator (Lucy)：**
- 60+ active creators
- First Operator-tier creator (Push Score ≥ 55)
- Weekly creator-only AMA with Lucy

### Week 7-8: YC ready

**Jiaming：**
- YC application submission (full) by Week 8 end
- Pre-Seed F&F conversations 3-5 starts
- Advisor outreach: Mindi Thompson (BrightSpark), Adam D'Angelo (ex-FB local)

**Milestones to YC submit：**
- [ ] 10+ paying merchants
- [ ] $5K+ MRR
- [ ] ConversionOracle v1 accuracy ±20%
- [ ] 2-page pitch deck + video + live demo
- [ ] Co-founder equity signed

---

## 5. Month 3（Week 9-12）

### Week 9-10: Demo polishing

- Second neighborhood Exploration (Nolita or Brooklyn Heights scoping)
- Pitch deck iteration round 2 + 3
- Mock YC interview with 2 advisors
- ConversionOracle v1 accuracy +5 points (from ±25% to ±20%)

### Week 11-12: YC interview + Demo Day prep

- YC in-person interviews (if invited)
- Parallel: Pre-Seed F&F close $100-200K at $5-8M SAFE cap
- 12-week milestone metrics全部达标
- Month-3 full report for investors / board

**Week 12 end = $15K MRR target** (if ahead of schedule)

---

## 6. 三条红线（触发即回车）

### 6.1 不扩展到第 2 个 neighborhood 前 Williamsburg 饱和

**定义饱和：**
1. 15+ Williamsburg Coffee+ paying merchants
2. MRR ≥ $6K just from Williamsburg
3. SLR ≥ 10（证明 ops 可扩展）

**违反 = 烧现金 + 失去 focus。** 之前创业公司都死在 "early expansion fever"。

### 6.2 不做非 Pilot 必需 feature

**Z 本期只实现：**
1. ConversionOracle v1 pipeline
2. DisclosureBot MVP
3. 3-layer verification to production

**不做：**
- Complex SaaS features (bulk CSV import, multi-user roles, advanced analytics)
- Mobile apps
- Brand asset generators
- Non-Williamsburg map pins
- Creator social feeds
- Payment splits beyond per-vertical

### 6.3 不在 Pre-Seed 前雇全职员工

**资金铁律：** 在 $500K 拿到前，团队人头不变。

**允许：**
- ML Advisor ($0 cash, equity only, 0.25-0.5% vest 24-month)
- Legal consultant (hourly as needed)
- Part-time contractor ($500-1000/月 specific deliverables)

**不允许：**
- Any $X,000/month cash salary hire
- Full-time offer letter
- Office lease
- Health insurance subsidies

**例外：** 若 Pre-Seed 比预期快（3 月内 close），可立即启动 ML Advisor 全职转化 offer。

---

## 7. Weekly Cadence

### Monday 9am-9:15am EST — Team standup

**Format：**
- 每人 90 秒：上周 / 这周 / 阻塞
- KPI scorecard（3 numbers）
- 1 action per person to Friday

### Tuesday / Thursday 10am — Z + Jiaming 工程同步 (30 min)

- AI pipeline status
- Bug / incident review
- Decision items

### Friday 3pm — Weekly all-hands KPI review (60 min)

- Week's numbers vs targets
- 1 win / 1 loss / 1 question per person
- Week ahead commitments

### Sunday 7pm — Jiaming self-retro (30 min, solo)

- Personal strategic notes
- CLAUDE.md / UPDATE_INSTRUCTIONS 文件检查
- Memory system consolidation

---

## 8. 个人 OKR（每人一个）

### Jiaming (CEO)

**O:** v5.1 strategy 落地 + YC 申请进 interview stage

**KRs:**
1. v5.1 alignment 会议 Week 0 闭环，5 人 100% 到场
2. YC 申请 Week 8 end submitted
3. Pre-Seed F&F 3-5 conversations by Week 12

### Z (CTO)

**O:** 3-layer verification production + ConversionOracle v1 live

**KRs:**
1. Claude Vision live p95 ≤ 3.5s by Week 3
2. ConversionOracle v1 accuracy ±25% by Week 10
3. Manual review rate ≤ 20% by Week 12

### Lucy (Creator Lead)

**O:** 80 active creators + Williamsburg supply depth

**KRs:**
1. 80 active creators by Week 12
2. 30-day churn ≤ 20%
3. Creator 月均时薪 ≥ $45

### Prum (BD Lead)

**O:** 12 paying merchants from Williamsburg Coffee+ by M3

**KRs:**
1. 15 pilot merchants by Week 4
2. 12 Operators paying by Week 12
3. First Neighborhood-plan merchant by Week 12

### Milly (Operations / Content)

**O:** Team output & content fidelity

**KRs:**
1. All brand assets (QR poster, onboarding, creator videos) delivered by Week 6
2. Campaign cycle ops time reduced by 50% Week 8 end
3. All deliverables on time (weekly report)

---

## 9. Risk & Mitigation

### 9.1 Top 5 execution risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Prum 签不到 5 pilots by Week 1 | Medium | High | Jiaming 亲自 stand-by BD if needed |
| Claude Vision accuracy < 75% | Low | Critical | Backup: Gemini / manual heavier |
| YC rejects at app stage | Medium | High | Plan B: Tea Leaf Ventures / Fica VC pre-seed |
| Creator supply < 40 by Week 4 | Medium | Medium | Lucy doubles effort + offer referral bonus |
| Claude API rate limits hit | Low | High | Buy Anthropic enterprise account ASAP |

### 9.2 Killer risk （公司死）

**Williamsburg 的 60 天 ≥ 10 paying merchants 没拿到：**
- 说明 BD 模型没 PMF
- Jiaming 评估：
  - 选项 A: pivot vertical (Coffee → Dessert 或 Fitness)
  - 选项 B: pivot territory (Williamsburg → 别的 neighborhood)
  - 选项 C: pivot pricing (降到 $10/customer 看是否转化率提升)
  - 选项 D: shutdown + refund

**Decision point：Week 10 end，数据驱动。**

---

## 10. Financial Runway Plan

| 开支 | Monthly | Notes |
|---|---|---|
| Supabase / Vercel / APIs | $600 | Claude API ~$200-400/mo |
| Legal | $600 | 2h/mo @$300 |
| Tooling (Figma, Slack, Notion) | $250 | — |
| Marketing (hyperlocal ads, print) | $800 | — |
| Creator payout (pilots + guarantee) | $2,500 | Net after merchant billings |
| Prum / Lucy stipend (part-time) | $1,500 | — |
| Contingency | $500 | — |
| **Total** | **$6,750** | |

**当前现金：** ~$20K (personal savings + angel pledges)

**Runway：** 3 months cushion before Pre-Seed MUST close

**Pre-Seed target close：** Week 12 (by 2026-07-15 ideally)

---

## 11. Success Definition & Decision Tree

### 11.1 M3 all-green scenario (everything on target)

→ YC interview → Pre-Seed close → Demo Day prep → Scale to Nolita

### 11.2 M3 yellow (某项短 20%)

→ 评估：
- MRR short? → 加价 test / 扩 vertical scope in Williamsburg
- Merchant short? → BD intensification / referral offer
- ConversionOracle accuracy short? → Ex-Anthropic/OpenAI consult or fallback

→ 继续推进，延迟 YC 1 batch

### 11.3 M3 red (多项严重 shortfall)

→ Founder retreat 5 days
→ Decision: pivot / shutdown / seek acquihire

---

## 12. 下周必做（今天是 2026-04-18 Saturday）

**Sunday 2026-04-19：**
- [ ] 10am v5.1 alignment 会议（Jiaming chairs）
- [ ] Afternoon: Jiaming 个人 Notion 更新 + OKR 确认

**Monday 2026-04-20：**
- [ ] 9am team standup
- [ ] Prum 开始 Williamsburg visits
- [ ] Z: `qr_scans` table migration written
- [ ] Lucy: 10 creator DMs sent
- [ ] Jiaming: Clerky 账户创建

**Tuesday-Saturday Week 1：**
- Per Section 3 Week 1 tasks

---

**下一份：** [10_PRODUCT_ARCHITECTURE.md](./10_PRODUCT_ARCHITECTURE.md) — Next.js 16 + Supabase + 66 APIs
