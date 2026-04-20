# 06 · Attribution & Verification — 3-Layer Pipeline (<8s)

**Authority：** `push-attribution` skill / `/mnt/Push/lib/attribution/`
**Read time：** 20 min

---

## 0. TL;DR

- **3 层，每个 AI-verified customer 都要全过：** QR scan → Claude Vision OCR → Geo-match
- **Latency budget：8 秒从扫 QR 到 payout 决定**（含 Claude Vision p95 ≈ 2.5s + 其他）
- **5 verdict：** `auto_verified` / `auto_rejected` / `manual_review` / `human_approved` / `human_rejected`
- **Last-click attribution：** 30 天窗口，最近扫描的 creator 获得 commission
- **Two-tier offer：** Hero（高价值、限量）+ Sustained（长期 discount）

---

## 1. 整体流程图

```
Customer 扫 creator QR code
  ↓
[Layer 1: QR scan]
  - 写 qr_scans 行
  - 分配 scan_id
  - 若无 receipt：stop at "scan" state（只计 reach）
  ↓
Customer 在店内买单 + 拍小票
  ↓
[Layer 2: Claude Vision OCR]
  - 提取 merchant_name / total_amount / timestamp
  - Merchant name fuzzy match confidence 0-1
  ↓
[Layer 3: Geo-match]
  - Haversine(customer_geo, merchant_geo)
  - 距离 ≤ 200m = pass
  ↓
[Verdict decision]
  - 3 层全绿 → auto_verified
  - 2 层绿 → manual_review
  - ≥1 红 → auto_rejected or manual_review based on severity
```

---

## 2. Layer 1：QR Scan

### 2.1 QR code 生成

**唯一性：** 每个 (creator_id × campaign_id × merchant_id) 组合一个 QR code。

**Short code 格式：** `push.to/<8-char-base62>`（eg. `push.to/xY9qK2Ld`）

**Payload（签名 JWT）：**
```json
{
  "qr_id": "uuid",
  "creator_id": "uuid",
  "campaign_id": "uuid",
  "merchant_id": "uuid",
  "issued_at": "ISO8601",
  "exp": "ISO8601"
}
```

**生成路径：** `lib/qr/generate.ts`（TODO：目前用 api.qrserver.com 公共 API，M1 切自签）

### 2.2 扫描落点

**URL：** `/scan/[qrId]`
**页面：** `app/scan/[qrId]/page.tsx`

**页面流程：**
1. 验证 JWT 签名 + 过期
2. 写 `qr_scans` 行（creator_id, merchant_id, scan_lat, scan_lng, user_agent, referrer）
3. 若 campaign 仍 active → 展示 merchant 信息 + "上传小票" CTA
4. 若 campaign 过期 → 展示 "还原" 提示（可能引导到下一个 campaign）

### 2.3 数据模型（qr_scans 表）

```sql
CREATE TABLE qr_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qr_id UUID NOT NULL REFERENCES qr_codes(id),
  creator_id UUID NOT NULL,
  merchant_id UUID NOT NULL,
  campaign_id UUID NOT NULL,
  customer_session_id TEXT, -- 匿名，用 cookie
  scan_lat FLOAT,
  scan_lng FLOAT,
  scan_accuracy_meters FLOAT,
  user_agent TEXT,
  referrer TEXT,
  ip_hash TEXT, -- 防欺诈
  device_fingerprint TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_qr_scans_creator ON qr_scans(creator_id, created_at DESC);
CREATE INDEX idx_qr_scans_campaign ON qr_scans(campaign_id, created_at DESC);
```

**注意：** `qr_scans` 表在 migration `20260418000001` 里被 `ai_verifications.scan_id` 引用，但这张表本身还没 migration 创建 — 必须 M1 新增 migration `20260425000000_add_qr_scans_table.sql`。

---

## 3. Layer 2：Claude Vision OCR

### 3.1 API 调用

**用 model：** `claude-3-5-sonnet-20241022`（高准确 OCR）
**Prompt（system + user 双层）：**

```typescript
const systemPrompt = `You are a receipt OCR model. Extract:
- merchant_name: string (exact text)
- total_amount: number (USD)
- datetime: ISO8601 if visible
- items: string[] (line items)
- Confidence: 0-1 for each field.
Output JSON only. No prose.`

const userContent = [
  { type: "image", source: { type: "base64", media_type: "image/jpeg", data: imageB64 }},
  { type: "text", text: `Expected merchant name: "${merchant.business_name}". Extract all fields.` }
]
```

**Response schema：**
```typescript
{
  merchant_name: { value: string, confidence: number },
  total_amount: { value: number, confidence: number },
  datetime: { value: string | null, confidence: number },
  items: Array<{ name: string, price: number }>,
  overall_quality: 'clear' | 'blurry' | 'partial' | 'unreadable'
}
```

### 3.2 Merchant name fuzzy match

```typescript
function merchantMatchConfidence(
  extracted: string,
  registered: string
): number {
  // 1. normalize（lower, strip非字母数字）
  const a = normalize(extracted)
  const b = normalize(registered)

  // 2. Token set similarity (Jaccard)
  const jacc = tokenSetSim(a, b)

  // 3. Levenshtein on full string
  const lev = 1 - levenshteinDistance(a, b) / Math.max(a.length, b.length)

  // 4. Weighted
  return 0.6 * jacc + 0.4 * lev
}
```

**Threshold：**
- `confidence ≥ 0.85` → Layer 2 pass
- `confidence 0.35-0.85` → Layer 2 amber（送 manual_review）
- `confidence < 0.35` → Layer 2 reject

### 3.3 Performance target

| Metric | Target | 监控 |
|---|---|---|
| P50 latency | <1.8s | Claude API + server |
| P95 latency | <3.5s | tail outliers |
| P99 latency | <6s | — |
| Success rate (非 timeout) | ≥99% | — |
| Cost per call | <$0.05 | Anthropic dashboard |

### 3.4 Fallback

若 Claude API timeout (>6s) / error：
- 自动 downgrade 到 `manual_review` verdict
- 记录 `ai_verifications.vision_error_code`
- Customer 看到 "稍后通知"，retry 在 ops 队列

---

## 4. Layer 3：Geo-match

### 4.1 Haversine 距离计算

```typescript
function haversineMeters(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const R = 6371000 // 地球半径 (m)
  const toRad = (x: number) => (x * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a = Math.sin(dLat/2) ** 2
          + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2))
          * Math.sin(dLng/2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
}
```

### 4.2 Thresholds

| Distance | Layer 3 verdict |
|---|---|
| ≤ 200m | ✅ Pass |
| 200m < x ≤ 800m | ⚠️ Amber → manual_review |
| > 800m | ❌ Fail |

**200m 是怎么来的：** NYC 中位数店铺的街区长度 80-120m，200m 覆盖 "顾客在店门外拍小票" 场景 + GPS 5-30m 误差冗余。

### 4.3 GPS accuracy 处理

若 `scan_accuracy_meters > 50` (GPS 不准，室内/信号弱)：
- 放宽 pass 阈值到 300m
- 记录 `ai_verifications.scan_accuracy_meters` 字段

若 `scan_accuracy_meters > 500`（大室内 / tunnel）：
- 标记 amber 无论距离

---

## 5. Verdict Decision Matrix

| QR | Vision | Geo | Verdict | 付款 |
|---|---|---|---|---|
| ✅ | ≥0.85 | ≤200m | `auto_verified` | Yes |
| ✅ | ≥0.85 | 200-800m | `manual_review` | Hold |
| ✅ | 0.35-0.85 | any | `manual_review` | Hold |
| ✅ | <0.35 | any | `auto_rejected` | No |
| ✅ | ≥0.85 | >800m | `manual_review` | Hold |
| ✅ | no receipt | — | "scan only", reach 计数 | No |
| ❌ (QR 作假) | — | — | `auto_rejected` (fraud flag) | No |

**人工处理 manual_review：**
- Ops 队列按 priority（Operator merchant 24h / Pilot 48-72h）
- 工作流：ops 看 receipt image + 扫描地理 + merchant 历史 → 投票 `human_approved` 或 `human_rejected`
- 2 ops 独立审核若不一致 → 第三人 tie-break

---

## 6. ai_verifications 表（migration 20260418000001）

```sql
CREATE TABLE ai_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id UUID NOT NULL REFERENCES qr_scans(id),
  merchant_id UUID NOT NULL,
  receipt_image_url TEXT,
  receipt_image_hash TEXT,
  scan_lat FLOAT,
  scan_lng FLOAT,

  -- Claude Vision
  vision_response JSONB,
  vision_model TEXT,
  vision_latency_ms INT,
  vision_cost_usd NUMERIC(10,4),

  -- Match scores
  merchant_match_confidence NUMERIC(3,2), -- 0-1
  amount_extracted NUMERIC(10,2),
  geo_distance_meters FLOAT,

  -- Verdict
  verdict TEXT CHECK (verdict IN (
    'auto_verified','auto_rejected','manual_review',
    'human_approved','human_rejected'
  )),

  -- Human review
  reviewed_by_human BOOLEAN DEFAULT false,
  reviewed_by_user_id UUID,
  review_notes TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE INDEX idx_ai_verifications_verdict ON ai_verifications(verdict, created_at DESC);
CREATE INDEX idx_ai_verifications_merchant ON ai_verifications(merchant_id, created_at DESC);
```

---

## 7. Latency Budget 总表（8s hard cap）

| 步骤 | 目标 | 实际 (p95) |
|---|---|---|
| QR scan 写 DB + render page | 200ms | — |
| Customer 拍照上传 | 2s | user-side |
| Upload to S3/Supabase Storage | 800ms | — |
| Read + resize to 1024px | 300ms | — |
| Claude Vision API | 2.5s | per §3.3 |
| Haversine + fuzzy match | 50ms | — |
| Verdict decision + DB write | 200ms | — |
| Notification (creator/merchant) | async | 不阻塞 |
| **Total** | **6s p95** | leaves 2s buffer |

**如超 8s：** verdict 自动 = `manual_review`（不强行做 auto decision）

---

## 8. Last-click Attribution（30-day window）

**规则：**
- Customer 扫多个 Push QR codes 的 30 天内，最后一次扫描的 (creator, merchant) 获得 attribution
- Customer 若直接到店（无 QR）→ 非 Push attribution
- Customer 若 30 天前扫过 Push QR，本次直接到店 → attribution 归 **那次 QR 的 creator**（30 天内）

**匹配键：** Customer 匿名 ID（cookie + device fingerprint），非 PII

**Code path：** `lib/attribution/track.ts` `resolveAttribution(customer_session, merchant_id)` 函数

---

## 9. Two-Tier Promotional Offers

### 9.1 Hero Offer（限量 / 高价值）

Merchant 在 Phase 1 设置：
- Count: 5 / 10 / 15 / 20 个 slot
- Value: 免费 / 50% off / 30% off
- Eligibility: 前 N 个顾客先到先得

**用途：** Campaign 前 48 小时 hype + kick-start verified customers

### 9.2 Sustained Offer（持续）

Hero slot 填满后自动切换：
- 典型：15% off 或 "Buy 1 get 1 half"
- 持续到 campaign 结束

**Hero 和 Sustained 都算 verified customer + creator milestone 计数。**

---

## 10. 反欺诈（Fraud Detection）

### 10.1 自动 flag 规则（v5.1 admin 有 10 条）

| Rule | Flag | Action |
|---|---|---|
| 同一 device_fingerprint 24h 内扫 3+ 不同 creator 的 QR | `device_abuse` | `auto_rejected` + ops ticket |
| Creator 的 verified customer 全部 scan_accuracy_meters > 200 | `creator_location_anomaly` | creator freeze |
| Merchant 的 ai_verifications.merchant_match_confidence 90天 avg <0.6 | `merchant_ocr_risk` | merchant support ticket |
| 同 customer_session_id 1 周内扫同一 merchant 4+ 次 | `repeat_abuse` | 2-4 次 count 一次，5+ 忽略 |
| Receipt image_hash 重复使用 | `receipt_reuse` | `auto_rejected` + fraud flag |
| Scan time = 23:00-05:00 且 merchant 非 24h | `off_hours` | `manual_review` |
| Creator 新帐 30 天内 10+ verifications | `new_account_velocity` | `manual_review` all |
| QR 扫描地点距 merchant geo > 2km | `geo_impossible` | `auto_rejected` |
| 3-layer 全绿但 creator/merchant 从未互动过 OR merchant brand 不符 | `hygiene_anomaly` | `manual_review` |
| Receipt total_amount / merchant AOV > 3× 或 < 0.3× | `amount_anomaly` | `manual_review` |

### 10.2 Fraud queue

**路径：** `app/(admin)/admin/fraud/page.tsx`

**Ops 看什么：**
- Flag reason + raw 3-layer data
- Receipt image
- Creator profile history
- Merchant profile history

**Decisions：** `mark_legitimate` / `confirm_fraud` / `escalate`

### 10.3 Outcomes of confirmed fraud

| Actor | 后果 |
|---|---|
| Creator | Tier drop + 90-day ban (first offense) / permaban (repeat) |
| Merchant | Refund issued / payment guarantee claim / offboard if repeat |
| Customer | Cookie/fingerprint hash added to denylist |

---

## 11. ConversionOracle 训练数据导出

**管道：**
```
ai_verifications (verdict = auto_verified or human_approved)
  → ETL to feature store
  → Train ConversionOracle v_N
```

**Feature set（22 维，来自 Layer 1-3）：**
- Creator：tier, Push Score, past 30d conversion rate, content category
- Merchant：vertical, AOV, age, geo, hours
- Context：time-of-day, day-of-week, weather（via API）, local event（event API）, budget
- Historical：creator×merchant past verified count

**Label：** `realized_walk_in` (number of verified customers)

**训练节奏：**
- Stage 2 (1K-5K labels): 每月重训
- Stage 3 (10K-25K): 每周重训
- Stage 4 (50K+): 每天增量 + 每周全量重训

---

## 12. 对 customer 的 UX

### 12.1 扫 QR 后看到

```
[Merchant logo + 店名]
Delivered by [Creator handle]

Thanks for visiting! Upload a photo of your receipt
to help [Creator] get paid.

[Upload Receipt] button (文件 or 拍照)

(若不 upload: receipt 20 分钟后自动关闭，只记 "reach"）
```

### 12.2 Upload 后

```
[Loading spinner + animated 3-check icon]
Layer 1: QR ✅
Layer 2: Receipt OCR ✅
Layer 3: Geo-match ✅

Thanks for helping [Creator]!
Come back for more Push discoveries →
[Explore other Williamsburg Coffee+]
```

### 12.3 若失败 manual_review

```
Thanks! We're reviewing your receipt. [Creator] will be paid within 48 hours.
```

---

## 13. 下一步 work（P0/P1）

**P0（Month-1）：**
- [ ] 创建 qr_scans 表 migration
- [ ] `/scan/[qrId]/page.tsx` 链接 `ai_verifications` 写入
- [ ] `lib/attribution/verify.ts` 替换 mock 为真实 Claude Vision 调用
- [ ] Receipt image 上传到 Supabase Storage（非 S3）

**P1（Month-2）：**
- [ ] `/app/(admin)/admin/fraud` 10 条 rule engine
- [ ] Manual review queue UI + 2-ops tie-break
- [ ] Haversine geo check + accuracy handling

**P2（Month-3）：**
- [ ] ETL pipeline 到 ConversionOracle v1 fine-tune
- [ ] Weather API + event API 整合作为 context feature
- [ ] Fraud auto-flag nightly cron

---

**下一份：** [07_CAMPAIGN_LIFECYCLE.md](./07_CAMPAIGN_LIFECYCLE.md) — 6 phase + SLA + state machine
