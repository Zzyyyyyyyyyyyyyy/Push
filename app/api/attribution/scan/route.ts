import { createHash } from "node:crypto";

import { NextRequest, NextResponse } from "next/server";

import { getPublicQrContext } from "@/lib/attribution/queries";
import { supabaseService } from "@/lib/supabase/service";

function summarizeHeroOffer(heroOffer: {
  type: "percent_off" | "fixed_amount" | "free_item" | "bogo";
  value_numeric: number | string | null;
  value_text: string | null;
} | null) {
  if (!heroOffer) {
    return null;
  }

  switch (heroOffer.type) {
    case "percent_off":
      return heroOffer.value_numeric === null ? null : `${Number(heroOffer.value_numeric)}% off`;
    case "fixed_amount":
      return heroOffer.value_numeric === null ? null : `$${Number(heroOffer.value_numeric)} off`;
    case "free_item":
      return heroOffer.value_text;
    case "bogo":
      return heroOffer.value_text ?? "Buy one, get one";
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      short_code?: string;
      lat?: number;
      lng?: number;
      accuracy_meters?: number;
      device_fingerprint?: string;
      user_agent?: string;
      referrer?: string;
      session_id?: string;
    };

    if (!body.short_code || !body.device_fingerprint) {
      return NextResponse.json(
        { error: "short_code and device_fingerprint are required." },
        { status: 400 },
      );
    }

    const supabase = supabaseService();
    const context = await getPublicQrContext(supabase, body.short_code, {
      lat: body.lat,
      lng: body.lng,
    });

    if (!context) {
      return NextResponse.json({ error: "QR code not found." }, { status: 404 });
    }
    if (context.qr.disabled) {
      return NextResponse.json({ error: "QR code is disabled." }, { status: 410 });
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      request.headers.get("x-real-ip") ??
      "";
    const ipHash = ip
      ? createHash("sha256").update(ip).digest("hex").slice(0, 32)
      : null;

    const { data: scan, error } = await supabase
      .from("qr_scans")
      .insert({
        qr_code_id: context.qr.id,
        creator_id: context.qr.creator_id,
        campaign_id: context.qr.campaign_id,
        scan_source: "qr-poster",
        ip_hash: ipHash,
        device_fingerprint: body.device_fingerprint,
        lat: body.lat ?? null,
        lng: body.lng ?? null,
        scan_accuracy_meters: body.accuracy_meters ?? null,
        user_agent: body.user_agent ?? request.headers.get("user-agent"),
        referrer: body.referrer ?? request.headers.get("referer"),
        session_id: body.session_id ?? null,
      })
      .select("id, scanned_at")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { error: counterError } = await supabase
      .from("qr_codes")
      .update({
        scan_count: context.qr.scan_count + 1,
        last_active_at: new Date().toISOString(),
      })
      .eq("id", context.qr.id);

    if (counterError) {
      return NextResponse.json({ error: counterError.message }, { status: 500 });
    }

    return NextResponse.json({
      scan_id: scan.id,
      recorded_at: scan.scanned_at,
      creator: context.creator
        ? {
            id: context.creator.id,
            name: context.creator.name,
            handle: context.creator.instagram_handle,
            avatar_url: context.creator.avatar_url ?? null,
          }
        : null,
      applicable_locations: context.applicable_locations,
      hero_offer: summarizeHeroOffer(context.hero_offer) ?? context.qr.hero_message,
      cta_upload_receipt_url: `/scan/${context.qr.short_code}/verify`,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to record scan." },
      { status: 500 },
    );
  }
}
