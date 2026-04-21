import { createHash } from "node:crypto";

import { NextRequest, NextResponse } from "next/server";

import { buildRedemptionCode } from "@/lib/attribution/queries";
import { decideVerification } from "@/lib/attribution/verify/decision";
import { nearestApplicable } from "@/lib/attribution/verify/geo-match";
import { applyLastClick30d } from "@/lib/attribution/verify/last-click";
import { combinedMerchantMatch } from "@/lib/attribution/verify/name-match";
import { extractReceipt } from "@/lib/attribution/verify/ocr";
import { runFraudRules } from "@/lib/attribution/verify/fraud-rules";
import { supabaseService } from "@/lib/supabase/service";

type ScanRow = {
  id: string;
  qr_code_id: string | null;
  creator_id: string | null;
  campaign_id: string;
  session_id: string | null;
  lat: number | null;
  lng: number | null;
  scan_accuracy_meters: number | null;
  device_fingerprint: string | null;
};

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const scanId = formData.get("scan_id");
    const receiptFile = formData.get("receipt_image");
    const customerSessionId = formData.get("customer_session_id");

    if (
      typeof scanId !== "string" ||
      !(receiptFile instanceof File) ||
      typeof customerSessionId !== "string"
    ) {
      return NextResponse.json(
        {
          error:
            "scan_id, receipt_image, and customer_session_id are required multipart fields.",
        },
        { status: 400 },
      );
    }

    const supabase = supabaseService();
    const imageBuffer = Buffer.from(await receiptFile.arrayBuffer());
    const receiptHash = createHash("sha256").update(imageBuffer).digest("hex");
    const storagePath = `${new Date().toISOString().slice(0, 10)}/${receiptHash}-${receiptFile.name}`;

    const { error: uploadError } = await supabase.storage
      .from("receipts")
      .upload(storagePath, imageBuffer, {
        contentType: receiptFile.type || "image/jpeg",
        upsert: false,
      });

    if (uploadError && !uploadError.message.includes("already exists")) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    const { data: scan, error: scanError } = await supabase
      .from("qr_scans")
      .select(
        "id, qr_code_id, creator_id, campaign_id, session_id, lat, lng, scan_accuracy_meters, device_fingerprint",
      )
      .eq("id", scanId)
      .single();

    if (scanError || !scan) {
      return NextResponse.json({ error: "Scan not found." }, { status: 404 });
    }
    if (!(scan as ScanRow).qr_code_id) {
      return NextResponse.json(
        { error: "Scan row is missing qr_code_id." },
        { status: 400 },
      );
    }

    const { data: qr, error: qrError } = await supabase
      .from("qr_codes")
      .select("id, campaign_id, creator_id, verified_customers, attributed_revenue")
      .eq("id", (scan as ScanRow).qr_code_id)
      .single();

    if (qrError) {
      return NextResponse.json({ error: qrError.message }, { status: 500 });
    }

    const { data: campaign, error: campaignError } = await supabase
      .from("campaigns")
      .select("id, merchant_id, applicable_location_ids")
      .eq("id", (scan as ScanRow).campaign_id)
      .single();

    if (campaignError) {
      return NextResponse.json({ error: campaignError.message }, { status: 500 });
    }

    const locationIds = ((campaign as { applicable_location_ids?: string[] | null }).applicable_location_ids ?? []) as string[];
    const { data: locations, error: locationError } = await supabase
      .from("locations")
      .select("id, name, address, lat, lng")
      .in("id", locationIds.length > 0 ? locationIds : ["00000000-0000-0000-0000-000000000000"]);

    if (locationError && locationIds.length > 0) {
      return NextResponse.json({ error: locationError.message }, { status: 500 });
    }

    const { data: cachedRun } = await supabase
      .from("agent_runs")
      .select("output")
      .eq("kind", "receipt-ocr")
      .eq("input_hash", receiptHash)
      .maybeSingle();

    const startedAt = Date.now();
    const ocr =
      cachedRun?.output && typeof cachedRun.output === "object"
        ? (cachedRun.output as {
            merchant_name?: string;
            total_cents?: number;
            datetime?: string | null;
            items?: string[];
            raw?: unknown;
          })
        : await extractReceipt(imageBuffer);

    if (!cachedRun) {
      await supabase.from("agent_runs").upsert({
        kind: "receipt-ocr",
        input_hash: receiptHash,
        output: ocr,
        model: process.env.ANTHROPIC_API_KEY
          ? "claude-3-5-sonnet-20241022"
          : "stubbed-local",
        latency_ms: Date.now() - startedAt,
        cost_usd_cents: 0,
      });
    }

    const locationRows = ((locations ?? []) as {
      id: string;
      name: string;
      address: string | null;
      lat: number | null;
      lng: number | null;
    }[]).map((location) => ({
      ...location,
      address: location.address ?? "",
    }));

    const nameMatches = combinedMerchantMatch(
      ocr.merchant_name ?? "",
      locationRows.map((location) => ({
        id: location.id,
        name: location.name,
        address: location.address,
      })),
    );
    const geoMatches = nearestApplicable(
      typeof (scan as ScanRow).lat === "number" && typeof (scan as ScanRow).lng === "number"
        ? { lat: (scan as ScanRow).lat as number, lng: (scan as ScanRow).lng as number }
        : null,
      locationRows,
    );

    const geoMap = new Map(geoMatches.map((entry) => [entry.location_id, entry.distance_m]));
    const ranked = nameMatches.map((match) => ({
      location_id: match.location_id,
      confidence: match.confidence,
      distance_meters: geoMap.get(match.location_id) ?? null,
    }));
    const topMatch = ranked[0] ?? {
      location_id: null,
      confidence: 0,
      distance_meters: null,
    };

    const { data: deviceAbuseRows } = await supabase
      .from("qr_scans")
      .select("qr_code_id")
      .eq("device_fingerprint", (scan as ScanRow).device_fingerprint)
      .gte("scanned_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

    const distinctQrsLast24h = new Set(
      ((deviceAbuseRows ?? []) as { qr_code_id: string | null }[])
        .map((row) => row.qr_code_id)
        .filter((value): value is string => Boolean(value)),
    ).size;

    const { data: merchantHistory } = await supabase
      .from("ai_verifications")
      .select("total_cents")
      .eq("decision", "auto_verified")
      .eq("matched_location_id", topMatch.location_id)
      .gte("created_at", new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString())
      .order("total_cents", { ascending: true });

    const totals = ((merchantHistory ?? []) as { total_cents: number }[]).map((row) =>
      Number(row.total_cents ?? 0),
    );
    const median =
      totals.length === 0
        ? null
        : totals[Math.floor(totals.length / 2)];

    const fraud = runFraudRules({
      distinctQrsLast24h,
      scanAccuracyMeters: (scan as ScanRow).scan_accuracy_meters,
      receiptTotalCents: ocr.total_cents ?? 0,
      merchantMedian90dCents: median,
      matchConfidence: topMatch.confidence,
    });

    const missingOcr = !process.env.ANTHROPIC_API_KEY;
    const decisionSeed = decideVerification(
      topMatch.confidence,
      topMatch.distance_meters,
      missingOcr ? "manual_review" : fraud.flag,
      missingOcr ? "ocr-unavailable" : fraud.reason,
    );
    const decision = topMatch.confidence < 0.35
      ? { decision: "auto_rejected" as const, reason: "non-applicable-store" }
      : decisionSeed;

    const redemptionCode =
      decision.decision === "auto_verified" ? buildRedemptionCode() : null;

    const { data: verification, error: verificationError } = await supabase
      .from("ai_verifications")
      .insert({
        scan_id: (scan as ScanRow).id,
        qr_code_id: (scan as ScanRow).qr_code_id,
        campaign_id: (scan as ScanRow).campaign_id,
        creator_id: (qr as { creator_id: string | null }).creator_id,
        matched_location_id: topMatch.location_id,
        customer_session_id: customerSessionId,
        receipt_storage_path: storagePath,
        receipt_sha256: receiptHash,
        merchant_name: ocr.merchant_name ?? "",
        total_cents: ocr.total_cents ?? 0,
        purchased_at: ocr.datetime,
        items: ocr.items ?? [],
        raw_ocr: ocr.raw ?? ocr,
        match_confidence: topMatch.confidence,
        distance_meters: topMatch.distance_meters
          ? Math.round(topMatch.distance_meters)
          : null,
        decision: decision.decision,
        decision_reason: decision.reason,
        redemption_code: redemptionCode,
        attributed_creator_id:
          decision.decision === "auto_verified"
            ? (qr as { creator_id: string | null }).creator_id
            : null,
      })
      .select("*")
      .single();

    if (verificationError) {
      return NextResponse.json({ error: verificationError.message }, { status: 500 });
    }

    if (decision.decision === "auto_verified") {
      await applyLastClick30d(
        verification.id,
        customerSessionId,
        (qr as { creator_id: string | null }).creator_id,
      );

      await supabase
        .from("qr_scans")
        .update({ verified: true })
        .eq("id", (scan as ScanRow).id);

      await supabase
        .from("qr_codes")
        .update({
          verified_customers: Number((qr as { verified_customers?: number }).verified_customers ?? 0) + 1,
          attributed_revenue:
            Number((qr as { attributed_revenue?: number }).attributed_revenue ?? 0) +
            Number(ocr.total_cents ?? 0),
        })
        .eq("id", (scan as ScanRow).qr_code_id);
    }

    return NextResponse.json({
      data: verification,
      redemption_code: redemptionCode,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to record verification event.",
      },
      { status: 500 },
    );
  }
}
