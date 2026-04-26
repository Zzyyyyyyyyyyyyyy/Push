import { NextRequest, NextResponse } from "next/server";

import { getMerchantQrCodeDetail } from "@/lib/attribution/queries";
import { supabaseService } from "@/lib/supabase/service";
import { requireTenantId } from "@/lib/supabase/tenant";

function startOfDay(value: string) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date.toISOString().slice(0, 10);
}

function deviceKind(userAgent: string | null) {
  const value = (userAgent ?? "").toLowerCase();
  if (value.includes("iphone") || value.includes("android")) return "mobile";
  if (value.includes("ipad") || value.includes("tablet")) return "tablet";
  return "desktop";
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const tenantId = await requireTenantId();
    const supabase = supabaseService();
    const detail = await getMerchantQrCodeDetail(supabase, id, tenantId);

    if (!detail) {
      return NextResponse.json({ error: "QR code not found" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from") ?? new Date(Date.now() - 30 * 86400_000).toISOString();
    const to = searchParams.get("to") ?? new Date().toISOString();

    const { data: scans, error: scanError } = await supabase
      .from("qr_scans")
      .select("scan_id, created_at, user_agent, qr_id")
      .eq("qr_id", id)
      .gte("created_at", from)
      .lte("created_at", to);

    if (scanError) {
      return NextResponse.json({ error: scanError.message }, { status: 500 });
    }

    const { data: verifications, error: verificationError } = await supabase
      .from("ai_verifications")
      .select("verification_id, created_at, matched_location_id, decision")
      .eq("qr_id", id)
      .gte("created_at", from)
      .lte("created_at", to);

    if (verificationError) {
      return NextResponse.json({ error: verificationError.message }, { status: 500 });
    }

    const locationNameMap = new Map(
      detail.applicable_locations.map((location) => [location.id, location.name]),
    );

    const scansByDay = new Map<string, number>();
    for (const scan of (scans ?? []) as { created_at: string }[]) {
      const bucket = startOfDay(scan.created_at);
      scansByDay.set(bucket, (scansByDay.get(bucket) ?? 0) + 1);
    }

    const verifiedByDay = new Map<string, number>();
    const byLocation = new Map<string, number>();
    for (const verification of (verifications ?? []) as {
      created_at: string;
      matched_location_id: string | null;
      decision: string;
    }[]) {
      if (verification.decision !== "auto_verified") continue;
      const bucket = startOfDay(verification.created_at);
      verifiedByDay.set(bucket, (verifiedByDay.get(bucket) ?? 0) + 1);

      const key =
        verification.matched_location_id && locationNameMap.has(verification.matched_location_id)
          ? locationNameMap.get(verification.matched_location_id)!
          : "Unmatched";
      byLocation.set(key, (byLocation.get(key) ?? 0) + 1);
    }

    const deviceMix = new Map<string, number>();
    for (const scan of (scans ?? []) as { user_agent: string | null }[]) {
      const key = deviceKind(scan.user_agent);
      deviceMix.set(key, (deviceMix.get(key) ?? 0) + 1);
    }

    return NextResponse.json({
      scans_by_day: Array.from(scansByDay.entries()).map(([date, count]) => ({
        date,
        count,
      })),
      verified_by_day: Array.from(verifiedByDay.entries()).map(([date, count]) => ({
        date,
        count,
      })),
      device_mix: Array.from(deviceMix.entries()).map(([device, count]) => ({
        device,
        count,
      })),
      by_location: Array.from(byLocation.entries()).map(([location, count]) => ({
        location,
        count,
      })),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load QR analytics." },
      { status: 500 },
    );
  }
}
