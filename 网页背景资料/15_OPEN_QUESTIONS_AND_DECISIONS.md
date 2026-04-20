# 15 — 待决议清单（Open Questions & Decisions）

**受众：** Z（和 Jiaming 一起在 Week 0-2 闭环这些问题）
**截至：** 2026-04-18
**原则：** 每条都有 Owner + 截止 + 决策门槛。不允许"先搁置"超过 4 周。

---

## 1. 战略级（必须 Week 0-2 闭环）

### Q1. Williamsburg 之后的第 2 个 neighborhood 是哪？

**Why：** Demo Day 前必须证明 "Neighborhood Playbook" 可复制
**选项：**
- A. **Bushwick**（Prum 熟，Coffee+ 密度高，vibe 相近）
- B. **East Village**（曼哈顿单店 AOV 更高，验证垂直可跨区）
- C. **Park Slope**（本地居民社区型，Repeat 率可能高）

**决策门槛：** Williamsburg 到 6 签约 + SLR 接近 10 → 触发研究；8 签约 → 选定
**Owner：** Jiaming + Prum
**截止：** M2（约 2026-06-15）
**数据依据：** 要等 Williamsburg 跑 30 天数据再决

---

### Q2. Creator Segment A (T1-T3) 和 Segment B (T4-T6) 的晋升门槛

**Why：** 目前 "Operator → Proven 是 segment 跨越"，但准入门槛不清晰
**候选规则：**
- Score ≥ 65 + 完成 3 campaigns + 商家评分 ≥ 4.5 → 自动邀请
- 或由 Lucy 人工审阅后邀请
**决策门槛：** Week 0 alignment 会议定
**Owner：** Lucy + Jiaming
**截止：** Week 0 Day 5

---

### Q3. Pilot Economics 的商家"免费客户"上限是 10 还是 15？

**Why：** v5.1 文档写的是 10，但 pilot 覆盖 70% 还是 85% 意味着不同 gross margin
**数据需要：** Williamsburg 5 家 pilot 数据跑完后决
**Owner：** Jiaming
**截止：** M1.5（约 2026-05-31）

---

### Q4. 是否在 Month-4 上 fitness / beauty 垂直，还是深挖 Coffee+？

**Why：** Beachhead 纪律 vs. 融资故事"vertical AI 多品类"的张力
**推荐：** 深挖到 M4 Coffee+ 到 30 签约，然后并行 1 个 vertical（fitness 优先，AOV 高 + 数据少见）
**决策门槛：** Demo Day 前选定
**Owner：** Jiaming
**截止：** M4

---

## 2. 产品/工程级（Week 1-4 闭环）

### Q5. ConversionOracle v1 是 heuristic + Claude zero-shot 还是直接做 fine-tune？

**Why：** 1K-5K label 才进 v1 fine-tune（按 04_MOAT_CONVERSIONORACLE.md §Stage 2）
**当前答：** v1 先 heuristic + Claude zero-shot（不浪费工时）
**触发 fine-tune：** verified label 累到 1K
**Owner：** Z
**截止：** N/A（触发式）

---

### Q6. DisclosureBot 的"禁用词"字典是 static 还是 LLM-based？

**Why：** FTC 规则在变
**推荐：** 静态字典（known bad terms）+ Claude LLM fallback 审查模糊案例
**Owner：** Z + Lucy（规则 curation）
**截止：** Week 2

---

### Q7. Merchant Dashboard 上 SLR 展示给不给 Pilot 商家看？

**Why：** SLR 是平台北极星，商家不一定懂
**推荐：** 只给 Operator+ 看，Pilot 商家看简化版"verified customers this month"
**Owner：** Z + Milly（copy）
**截止：** Week 3

---

### Q8. Claude Vision OCR 失败时的 fallback 策略？

**Why：** Anthropic API rate limit 429 已经出过（BUG-004）
**候选：**
- A. Queue + retry（延迟 verdict 但不丢）
- B. Fallback 到 OpenAI GPT-4V
- C. Fallback 到 Google Vision API
**推荐：** A (primary) + B (secondary disaster)
**Owner：** Z
**截止：** Week 1（P0.2 的一部分）

---

### Q9. Campaign 状态机里 "compliance_review" block 后的最长等待时间？

**Why：** DisclosureBot block → merchant 改稿 → 重新 review 流程不能无限
**推荐：** 48h 超时 → 自动转 manual_review 到 admin
**Owner：** Z + Lucy
**截止：** Week 2

---

### Q10. `ai_verifications` 里的 `confidence_raw` 存哪个阈值集？

**Why：** 当前方案是 0.35 / 0.85 / 0.95，具体值需 100 样本人工校准
**Owner：** Z（校准）+ Lucy（人工 label）
**截止：** Pilot 第 1 周跑完后

---

## 3. 合同/合规级

### Q11. Creator 合约是 "作品 work-for-hire" 还是 "授权使用"？

**Why：** 影响 creator 离开后 Push 能否复用 post、聚合到案例库
**推荐：** 授权使用（非排他）+ Push 可在 marketing 材料展示 + creator 保留所有权
**Owner：** Jiaming + 外部律师
**截止：** Week 1（签 LOI 前必须定）

---

### Q12. Pilot 期的 "tear up contract" 条款法律语言？

**Why：** 不能只说"撕合同"，需要明确 refund / hold harmless / SLA 违约
**推荐：** 模板 1 段话（简短） + 附 Schedule A（SLA 细节）
**Owner：** Jiaming + 外部律师
**截止：** Week 1

---

### Q13. FTC Disclosure 合规的"举证责任"

**Why：** 如果 FTC 投诉，Push 是平台还是发布者？
**推荐：** Platform immunity via Section 230 + 严格 gate 的"尽职"证据
**Owner：** 外部律师 + Lucy
**截止：** Week 2（文档化）

---

### Q14. Partner tier equity vesting 的 "performance gate" 是什么？

**Why：** 合约里不能只说"发了多少 retainer"，需 perf trigger
**候选：**
- A. 平均 Score ≥ 82 持续 3 个月
- B. Month-over-month 签约商家增加 ≥ 2
- C. DisclosureBot 合规率 ≥ 98% rolling 90d
**推荐：** A + C（必满足），B 作为加速
**Owner：** Jiaming + Lucy
**截止：** 第一位 Partner 级 creator 入场前

---

## 4. 团队/运营级

### Q15. Week 0 alignment 会议的股权分配是否 final？

**Why：** 14_TEAM_FUNDING_NARRATIVE 给的是"建议稿"（35/28/14/13/10）
**流程：** Week 0 Day 3 会议上 5 人每人独立写一个"我觉得公平的分配"→ 对齐
**决策门槛：** 一致（> 80% 认同） → 签字；不一致 → Jiaming 仲裁 / 聘顾问
**Owner：** Jiaming
**截止：** Week 0 Day 5

---

### Q16. 第 6 个员工（第一个非 founder hire）招谁？

**Why：** SLR 北极星决定"只有到 12 才招"，但候选类型要先选
**候选：**
- A. Ops（handle manual_review + dispute SLA）
- B. Growth/Demand（加速 merchant pipeline）
- C. Data（ConversionOracle v2 训练 + BI）
**推荐顺序：** A → B → C（Ops 是 bottleneck，Data 在 1K+ label 后才重要）
**触发：** SLR 稳定 ≥ 12
**Owner：** Jiaming
**截止：** N/A（触发式）

---

### Q17. Portal 要不要升到 v5.1 还是废弃？

**Why：** Portal 当前是 pre-5.0 设计，流量小
**选项：**
- A. 迁到 v5.1（2 天工时）
- B. 废弃，合并到主站 `/community`（3 天工时 + SEO 规划）
- C. 暂时冷冻
**推荐：** C (Week 0-M1)，M2 决定
**Owner：** Milly + Z
**截止：** M2

---

## 5. 数据/分析级

### Q18. Week 0 baseline metric snapshot 怎么存？

**Why：** Demo Day 要展示"从 0 到 12 签约"的旅程，需要 Day-0 基线
**方案：** 创建 `metrics_snapshots` 表 + 每日 cron 存数据
**Owner：** Z
**截止：** Week 1

---

### Q19. Cohort 分析的最小粒度？

**Why：** ConversionOracle v3 是 cohort-specific，需要打标
**推荐 cohort 维度：** neighborhood × vertical × creator_tier × merchant_age(pilot/operator/neighborhood)
**Owner：** Z
**截止：** Stage 2 fine-tune 前（1K label 时）

---

### Q20. Creator 的"有效留存"定义？

**Why：** T1-T3 月留存 55% 是假设；实际怎么算？
**候选定义：**
- A. 月内至少 1 个 campaign 完成
- B. 月内至少 1 个 verified customer 产出
- C. 月内登陆 dashboard + 接受任务
**推荐：** B（绑定产出，更严格）
**Owner：** Z + Lucy
**截止：** Week 3

---

## 6. 品牌/叙事级

### Q21. "ConversionOracle™" 是否注册商标？

**Why：** v5.1 用了 ™ 符号
**Owner：** Jiaming + 外部律师
**截止：** M2（YC 申请后）

---

### Q22. "Vertical AI for Local Commerce" 是否要注册类目商标？

**Why：** YC 申请后会有人 copy
**推荐：** 注册 Customer Acquisition Engine（更独特），类目语言开源
**Owner：** Jiaming
**截止：** Demo Day 前

---

## 7. 融资级

### Q23. Pre-Seed 目标投资人类型？

**Why：** $100-200K 可以一两个天使吃掉
**候选：**
- A. 1-2 个大天使（快速、弹性）
- B. 3-5 个小天使（网络更广，但 cap table 复杂）
**推荐：** 1 领投（$75-100K） + 2-3 跟投（各 $20-40K）
**Owner：** Jiaming
**截止：** 2026-05-15

---

### Q24. YC 申请时是"已拿到 Pre-Seed"还是同时 running？

**Why：** YC 偏好有 traction 的
**推荐：** Pre-Seed LOI 在手 + 至少 3 签约 pilot 商家 → YC 申请
**Owner：** Jiaming
**截止：** 2026-05-20（YC 截止 5/25 前）

---

### Q25. Demo Day 前是否 soft-open 给 2-3 个 Seed 基金？

**Why：** Lock in term sheet 降低 Demo Day 的"估值内卷"
**推荐：** 是（Jiaming Aug 中启动对话）
**Owner：** Jiaming
**截止：** M3.5

---

## 8. 决策跟踪机制

**建议建一个 "Decision Log"（Notion / GitHub Discussions）：**

| # | Decision | Status | Owner | Due | Notes |
|---|---|---|---|---|---|
| Q1-Q25 | 见上 | Open / In progress / Resolved | | | 决议链接 |

**每周 Friday KPI 会议最后 10 分钟过 Decision Log：**
1. 新增 open question
2. 已闭环的更新 resolved 并链接决议
3. Overdue 的 escalate（超过 2 周未决议 → 强制做决定）

---

## 9. 不在此列但未来会浮现的问题（预判）

这些在 M2-M3 会自然浮现，现在不急但要有心理准备：

- **Q26. 商家会不会要求退款 SLA？** → pilot 免费兜底，operator+ 需要合约条款
- **Q27. Creator 合约是否开放"双栖"（同时接 Aspire 等）？** → v1 不禁，但 T4-T6 equity 合约加排他条款
- **Q28. 在 LLM 层面 Claude → 本地模型的经济学？** → M6+ 考虑
- **Q29. Compliance 跨州？** → 扩到 NJ / CA 时审视
- **Q30. Neighborhood Playbook 是否 license 给非核心市场的合作方？** → M12+ 考虑

---

## 10. Z 在此文档的责任

- **Week 1：** 和 Jiaming 一起把 Q5-Q10（工程级 6 条）闭环，并把 Q2 + Q11 + Q15 给 Jiaming 做好准备
- **Week 2-4：** 每周 Friday 过一次 Decision Log，未 owner 工程类问题 Z 主动 pick up
- **M2：** 联合 Jiaming / Milly 评估 Q1 / Q17
- **随时：** 有新 open question，就加到本文档对应段

---

**文档链接回环：**
- [00_README_FOR_Z.md](./00_README_FOR_Z.md)
- [01_QUICK_REFERENCE.md](./01_QUICK_REFERENCE.md)
- [02_STRATEGY_v5_1.md](./02_STRATEGY_v5_1.md)
- [03_UNIT_ECONOMICS_AND_PRICING.md](./03_UNIT_ECONOMICS_AND_PRICING.md)
- [04_MOAT_CONVERSIONORACLE.md](./04_MOAT_CONVERSIONORACLE.md)
- [05_CREATOR_SYSTEM.md](./05_CREATOR_SYSTEM.md)
- [06_ATTRIBUTION_VERIFICATION.md](./06_ATTRIBUTION_VERIFICATION.md)
- [07_CAMPAIGN_LIFECYCLE.md](./07_CAMPAIGN_LIFECYCLE.md)
- [08_GTM_BEACHHEAD.md](./08_GTM_BEACHHEAD.md)
- [09_90_DAY_EXECUTION.md](./09_90_DAY_EXECUTION.md)
- [10_PRODUCT_ARCHITECTURE.md](./10_PRODUCT_ARCHITECTURE.md)
- [11_DESIGN_SYSTEM.md](./11_DESIGN_SYSTEM.md)
- [12_BRAND_VOICE.md](./12_BRAND_VOICE.md)
- [13_KNOWN_ISSUES_TECHDEBT.md](./13_KNOWN_ISSUES_TECHDEBT.md)
- [14_TEAM_FUNDING_NARRATIVE.md](./14_TEAM_FUNDING_NARRATIVE.md)

---

**Handoff 完结。** 这 16 份（00 + 01-15）构成 Push v5.1 全量交接包。

**下一步：**
1. Z 按 `00_README_FOR_Z.md` 的顺序读（估 4-6 小时）
2. Week 0 alignment 会议（Day 3）+ equity 签字（Day 5）+ Prum 10 对话（Day 7）
3. 读完后 Z 在此文档 §10 自己加 3 个"我想问的"
