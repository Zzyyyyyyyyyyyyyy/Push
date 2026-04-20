# 05 · Creator System — 6-Tier × Two-Segment × Push Score

**Authority：** `/mnt/Push/.claude/UPDATE_INSTRUCTIONS_v5_1.md` §7 / `push-creator` skill
**Code：** `/mnt/Push/lib/tier-config.ts` / `/mnt/Push/lib/creator/score.ts`
**Read time：** 25 min

---

## 0. TL;DR

- **6 tiers，每层独立 material name + 色：** Clay → Bronze → Steel → Gold → Ruby → Obsidian
- **Two-Segment：** T1-T3 (Seed/Explorer/Operator) 按顾客付，T4-T6 (Proven/Closer/Partner) retainer + rev-share + equity
- **Push Score 0-100 = Completion 30% + Reliability 20% + Quality 25% + Merchant Sat 15% + Engagement 10%**
- **Equity 只对 Closer+，且 DisclosureBot 合规率 ≥98% 持续 90 天**
- **Tier 变化：cold start 2-campaign warm-up / FastTrack 跳级 / 30-day 降级宽限**

---

## 1. 为什么是 Two-Segment（v5.0 → v5.1 的关键改动）

**v5.0 问题：** 所有 tier 都按 customer 付。Partner creator 月入 $3,000 要求 50 个 verified customer，但 coffee AOV $6 × customer $12 creator payout 意味着 merchant 月账单超过 $1,800，对独立店不可承受。

**v5.1 答案：** 把 top tier 成本结构从 variable（按顾客）变成 fixed（retainer），允许 Partner creator 同时服务 3-5 个 merchant，retainer 分摊。merchant 只为自己实际的 verified customers 付（不承担 Partner 全额 retainer）。

**经济学：**
- Segment A（T1-T3）：Creator 自由接单，Push marginal cost scaling
- Segment B（T4-T6）：Creator 签合同（30/60/90 天 notice），Push 可预测成本 + equity alignment

---

## 2. 6-Tier 完整表

### 2.1 Segment A — 按顾客付（T1-T3）

| Tier | Material | Hex | Push Score | Coffee / Coffee+ / Dessert / Fitness / Beauty | Commission | Milestone Bonus | Max Concurrent | 典型月收 |
|---|---|---|---|---|---|---|---|---|
| **Seed** | Clay | `#b8a99a` | 0-39 (cold 50) | $10 / $20 / $18 / $48 / $68 | 0% | $0 | 1 | $150-400 |
| **Explorer** | Bronze | `#8c6239` | 40-54 | $12 / $25 / $22 / $55 / $75 | 0% | $5 @ 15 txn/mo | 2 | $300-600 |
| **Operator** | Steel | `#4a5568` | 55-64 | $14 / $35 / $30 / $60 / $80 | 3% | $15 @ 30 txn/mo | 3 | $600-1,500 |

### 2.2 Segment B — Retainer + Perf + Rev-share + Equity（T4-T6）

| Tier | Material | Hex | Push Score | Monthly Retainer | Perf Bonus (Coffee+) | Rev-share | Equity | 典型月收 |
|---|---|---|---|---|---|---|---|---|
| **Proven** | Gold | `#c9a96e` | 65-77 | $800 | $25/customer | — | — | $1,500-2,000 |
| **Closer** | Ruby | `#9b111e` | 78-87 | $1,800 | $40/customer | 15% (12-mo window, $500/mo cap / merchant) | 0.02% pool, 4yr + 1yr cliff | $3,000+ |
| **Partner** | Obsidian | `#1a1a2e` | 88+ | $3,500 | $60/customer | 20% (same window) | 0.05-0.20%, lock-up | $5,000+ |

### 2.3 Rev-share 细则（Closer / Partner）

- 只对该 creator 主导带来的 Operator+ merchant
- 窗口 12 个月（从 merchant onboarded 起）
- 单 merchant 月 cap $500（Closer）/ $1,000（Partner）
- 按 Push 从该 merchant 收取的 gross revenue 计算

**计算示例：**
Closer creator 带来的 merchant 月付 Push $1,200。
Rev-share = min($500 cap, 15% × $1,200) = $180 / 月（连续 12 月，总 $2,160）

---

## 3. Push Score 0-100（核心打分模型）

```
Push Score = Completion × 0.30
           + Reliability × 0.20
           + Quality × 0.25
           + Merchant Satisfaction × 0.15
           + Engagement × 0.10
```

### 3.1 Completion (30%)

| 完成率（应交内容 / 承接 campaign） | 分数 |
|---|---|
| 95-100% | 30 |
| 85-94% | 25 |
| 75-84% | 18 |
| 60-74% | 10 |
| <60% | 0 |

### 3.2 Reliability (20%)

| On-time + no-show rate | 分数 |
|---|---|
| 90-100% on-time, 0 no-show | 20 |
| 80-89% on-time | 15 |
| 70-79% on-time | 10 |
| <70% on-time | 5 |
| ≥2 no-show (30 天内) | 0 |

### 3.3 Quality (25%)

商家对内容的 1-5 星评分（每 campaign 收集）。

| 30-day avg rating | 分数 |
|---|---|
| 4.5-5.0 ⭐ | 25 |
| 4.0-4.4 ⭐ | 18 |
| 3.5-3.9 ⭐ | 12 |
| 3.0-3.4 ⭐ | 6 |
| <3.0 ⭐ | 0 |

### 3.4 Merchant Satisfaction (15%)

Rebook intent + 主动推荐分。

| 30-day avg | 分数 |
|---|---|
| 4.5-5.0 ⭐ | 15 |
| 4.0-4.4 ⭐ | 11 |
| 3.5-3.9 ⭐ | 7 |
| 3.0-3.4 ⭐ | 3 |
| <3.0 ⭐ | 0 |

### 3.5 Engagement (10%)

Creator 的 audience resonance rate（likes + comments + saves ÷ reach），cap 3%。

| Engagement rate | 分数 |
|---|---|
| ≥3.0% | 10 |
| 2.0-2.9% | 7 |
| 1.0-1.9% | 4 |
| <1.0% | 1 |
| 新账号 <14 天 | 5（暂用中位数） |

---

## 4. Cold Start & FastTrack

### 4.1 新 Creator 入驻

1. 注册 → 提供 social handles + location
2. Push Score = **50 (provisional)** → 分配 **Seed tier**
3. 第 1 个 campaign 完成：Push Score 基于 single-campaign 数据 + 50 provisional 加权 0.3 : 0.7
4. 第 2 个 campaign 完成：Push Score 切换到 real（全部基于真实 campaign 数据）

### 4.2 SEED_UPGRADE_RULE

**条件：** 2 campaigns completed AND Push Score ≥ 40
**奖励：** 升至 Explorer + **$5 cash bonus**（一次性，鼓励 Seed → Explorer 过渡）

### 4.3 FAST_TRACK_RULE（跳 Explorer）

**条件：** Push Score ≥ 55 after 2 campaigns AND avg merchant rating ≥ 4.0
**奖励：** 直接跳到 Operator（跳过 Explorer）

**触发逻辑：** 某些 creator 已有外部 influence 经验，不需要 Explorer 成长期。

### 4.4 DEMOTION_POLICY

- Push Score 落入下一 tier 区间 → 触发 **30-day grace period**
- Grace 期间 tier 不变（仍享上一档 benefits）
- Grace 后仍未回到上 tier → commission + payout tier 降档，但 badge 保留 "recently Operator" 标注 90 天
- 连续 3 次降级 → 强制回到 Explorer，reset grace count

---

## 5. Equity Pool（v5.1 新增）

### 5.1 总池子

- **Pre-Seed：** 2% equity pool (4yr vest + 1yr cliff)
- **Seed Extension / Pre-A：** 扩充至 4%
- **Series A：** 扩充至 6% 总员工池（含 creator）

### 5.2 分配规则

| Tier | 单人 equity | 分配触发 |
|---|---|---|
| Proven | 0% | — |
| Closer | 0.02% | 累积 30+ campaigns AND 90-day DisclosureBot 合规率 ≥98% AND Push Score 维持 ≥78 连续 90 天 |
| Partner | 0.05-0.20% | 推荐 3+ Operator merchant OR 创造 Williamsburg 级 beachhead case |

### 5.3 Vesting & Lock-up

- **4 年 vest，1 年 cliff**（标准员工 ISO vest 规则）
- **Lock-up：** Partner equity 上市/退出后 6 个月（给公司一些防抛压）
- **Reverse vest：** 如 creator 主动离开 Push 或被开除（合规问题），未 vest 部分归还池

### 5.4 取消触发

- DisclosureBot 合规率跌破 95% → equity 冻结
- 2 次 FTC 违规 → 永久失去 unvested 部分
- Churn > 30 天无 activity → pause，180 天未回 → 触发 reverse vest

---

## 6. FTC DisclosureBot 合规（gating 核心）

### 6.1 Bot 检查的维度

每个 creator 发布前，DisclosureBot 检查 6 项：

1. **`#ad` / `#sponsored` 标签位置：** 必须在前 3 行可见（IG/TikTok）或 top 125 chars（Twitter/X）
2. **Visibility：** 标签颜色对比度 ≥4.5:1（不能灰白）
3. **Clarity：** 不能用 "thanks" / "gifted" / "partner" 替代 "ad"
4. **Platform-specific：** IG Reels 必须用 "Paid partnership" tag
5. **医学/金融/教育** category 额外需要 "Results may vary" 条款
6. **Before/after** 内容需要时间戳 + 拍摄日期水印

### 6.2 Enforcement Ladder

| 违规次数（90 天滚动） | 后果 |
|---|---|
| 1st | 该 post payout forfeit + 自动 retraining prompt |
| 2nd | Tier 降 1 档 + 30 天 probation |
| 3rd | 90 天 ban + equity freeze |
| 4th | Permanent ban + forfeit all unvested equity |

### 6.3 合规率计算

```
compliance_rate_90d = compliant_posts / total_posts (90-day window)
```

**Closer/Partner equity eligibility：** `compliance_rate_90d ≥ 98%`（至少 50 posts 样本量）

---

## 7. 招募漏斗（v5.1 beachhead 期）

### 7.1 目标（Month-3 end）

| 指标 | 目标 |
|---|---|
| Active creators | 80 |
| 其中 Williamsburg 地缘内 | 40 |
| 其中 Coffee+ / F&B vertical 偏好 | 60 |
| Seed/Explorer/Operator 分布 | 40 / 30 / 10 |
| Proven+ | 0-3 (早期招几个做 case study) |

### 7.2 Channel mix

| Channel | 目标贡献 | Owner |
|---|---|---|
| Lucy 人脉（现有 creators） | 30 | Lucy |
| TikTok search + DM (food/cafe Brooklyn) | 25 | Lucy + Milly |
| Instagram geo-tag filter | 15 | Milly |
| Referral from existing creator | 10 | 系统 |
| Coffee shop in-person 招募（Prum 的 BD 路径） | 5 | Prum |
| Open apply on portal | 5 | Web |

### 7.3 onboarding 漏斗

```
Apply (100)
  → KYC verified (80)
  → 1st campaign offered (70)
  → 1st campaign completed (50)
  → Explorer upgrade (35)
  → Active @ M3 (28)
```

**转化率目标：** apply → active @M3 ≥ 25%（行业 bench 10-15%）

---

## 8. Creator 合约模板（Segment B 必签）

### 8.1 Independent Contractor Agreement（T4-T6）

**必有条款：**
1. **Scope：** "AI-routed campaigns via Push platform，最多同时 N 个 merchant"
2. **Retainer：** 月付，T+1 到账
3. **Perf bonus：** 按 verified customer 计算，T+1 到账
4. **Rev-share：** 12-month window per merchant，月度结算
5. **Equity grant（Closer+）：** separate Restricted Stock Agreement，附 vest schedule
6. **Exclusivity：** 非 exclusive（可以同时用 Aspire），但 **同一 merchant 的 Push-attributed campaigns 90 天内不得切到其他平台** (防套利)
7. **Notice period：**
   - Proven: 30 天
   - Closer: 60 天
   - Partner: 90 天
8. **Non-disparagement：** 公司 / creator 双向
9. **Termination for cause：** 2 次 FTC 违规 / 欺诈 / 严重 breach

### 8.2 Segment A（Seed/Explorer/Operator）

- 简化 "Terms of Service + creator-specific addendum"
- 无 notice period（随时可停）
- Push Score 保留 90 天可回

---

## 9. Creator Tier 设计系统（UI 参考）

### 9.1 Badge 设计

**格式：** CS Genio Mono 10px weight 700 uppercase
**文字：** `[Material] · [Tier Name]`
**示例：** `CLAY · SEED` / `GOLD · PROVEN` / `OBSIDIAN · PARTNER`

### 9.2 每 tier 的视觉 token

| Tier | 背景 | 文字色 | Border | 特效 |
|---|---|---|---|---|
| Seed | `#f5f2ec` | `#4a5568` | 1px dashed `#b8a99a` | — |
| Explorer | `#8c6239` | `#ffffff` | — | — |
| Operator | `#4a5568` | `#ffffff` | — | — |
| Proven | `#c9a96e` | `#003049` | — | — |
| Closer | `#9b111e` | `#ffffff` | — | `badgeShimmer` 2.8s |
| Partner | `#1a1a2e` | `#ffffff` | **3px left `#c1121f`** | `badgeShimmer` 2.4s + `obsidianPulse` |

**关键：Obsidian 的 3px 左边红条是它和 Steel 的视觉分水岭。** Badge 尺寸小时两者都是 "深色"，必须靠左条区分。实现在 `app/styles/tier-identity.css`。

### 9.3 Tier 升级动画

**触发：** creator 升级到新 tier 时 Show 一次
**组件：** `components/creator/TierUpgradeModal.tsx`（待实现）
**动画：**
- 1.5s 全屏 flash，新 tier 颜色从中央爆发（radial-gradient scale 0 → 100%）
- Badge 从 600% scale 缩到 100%，同时旋转 -10° → 0°
- 文字 "Welcome to [Tier Name]" 打字机效果 Darky weight 900
- 持续 3.5s 后淡出到 dashboard

---

## 10. Push Score 衰减 & 恢复机制

**Inactive 衰减：**
- 30-60 天无 active campaign：-2 pts / mo
- 60-90 天：-5 pts / mo
- 90+ 天：**frozen**（不再衰减，但也不能升 tier）

**Revival：** 重新接 1 个 campaign 并完成 → 立刻解冻 + 补充 3 pts 回归奖励（如当前 Score < 50）

**硬下限：** Push Score 不会低于 30（保留 Seed tier 资格）

---

## 11. 对 creator 的 public messaging

### 11.1 Landing hero (creator-side)

> "Other platforms send you everything.
> Push sends you only what converts.
>
> AI matches you to local campaigns where our data predicts you'll drive real walk-ins. Push creators earn **2-3× more per hour** than on any other platform."

### 11.2 Tier progression 文案

| Tier | One-liner |
|---|---|
| Seed | "Just getting started." |
| Explorer | "Building momentum." |
| Operator | "Consistent performer." |
| Proven | "Track record established." |
| Closer | "Elite results maker." |
| Partner | "Top 1% creator." |

### 11.3 第一笔 payout 的话术（FirstPaycheck.tsx）

> "Your first AI-verified customer just walked into [Merchant]. $[X] is on the way — 48 hours to your Stripe account."

---

## 12. 招募反作弊（防 sock-puppet 账号）

### 12.1 Application 审核

- KYC（ID + 人脸）
- Social handle 反查（API 取粉丝、engagement、历史 posts）
- Address / geo proof
- 同 email / IP / device fingerprint 多个账号 → flag

### 12.2 运行期 Detection

- 同一 creator 的 QR code 被同一 IP / device 多次扫描 → flag
- Creator 的 verified customer 全部在 creator 自己 100m 内 → flag
- Merchant 反馈某 creator 带来的顾客 "never seen" → DisputeBot 触发

### 12.3 打假奖励

第三方举报 creator 作弊 → 调查确认后：
- 创作者：永久 ban + forfeit equity + 追回过去 90 天 payout
- 举报者：$50 bounty

---

## 13. 对 creator 系统的下一步 work

**P0（Month-1）：**
- [ ] `lib/tier-config.ts` 双 segment 支持（retainer 字段）
- [ ] `lib/creator/score.ts` Push Score 计算（目前是 mock）
- [ ] `components/creator/TierBadge.tsx` Obsidian 左条（Design.md 已规范，code 未实现）

**P1（Month-2）：**
- [ ] DisclosureBot MVP 接入 creator post 提交流程
- [ ] `components/creator/TierUpgradeModal.tsx`
- [ ] Creator Segment B contract PDF 模板

**P2（Month-3）：**
- [ ] Equity pool dashboard（`app/(creator)/creator/equity-pool/`）
- [ ] Fast track API 路由
- [ ] Score 衰减 cron job（supabase edge function）

---

**下一份：** [06_ATTRIBUTION_VERIFICATION.md](./06_ATTRIBUTION_VERIFICATION.md) — 3 层验证 pipeline 的 8 秒技术实现
