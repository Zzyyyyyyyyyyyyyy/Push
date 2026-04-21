import { NextRequest, NextResponse } from "next/server";

import { buildShortCode, getMerchantQrCodeDetail } from "@/lib/attribution/queries";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const supabase = await createServerSupabaseClient();
    const { id } = await params;
    const detail = await getMerchantQrCodeDetail(supabase, id);

    if (!detail) {
      return NextResponse.json({ error: "QR code not found" }, { status: 404 });
    }

    return NextResponse.json({ data: detail });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load QR code." },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();
    const body = (await request.json()) as {
      disabled?: boolean;
      regenerate?: boolean;
    };

    const updates: Record<string, unknown> = {};
    if (typeof body.disabled === "boolean") {
      updates.disabled = body.disabled;
    }
    if (body.regenerate) {
      const shortCode = buildShortCode();
      updates.short_code = shortCode;
      updates.scan_url = `/scan/${shortCode}`;
      updates.scan_count = 0;
      updates.verified_customers = 0;
      updates.last_active_at = new Date().toISOString();
    }

    const { error } = await supabase.from("qr_codes").update(updates).eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const detail = await getMerchantQrCodeDetail(supabase, id);
    if (!detail) {
      return NextResponse.json({ error: "QR code not found" }, { status: 404 });
    }

    return NextResponse.json({ data: detail });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update QR code." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("qr_codes").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete QR code." },
      { status: 500 },
    );
  }
}
