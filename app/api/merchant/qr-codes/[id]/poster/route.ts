import { NextRequest, NextResponse } from "next/server";

import { getMerchantQrCodeDetail } from "@/lib/attribution/queries";
import { renderPosterPdf } from "@/lib/pdf/poster";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const sizeParam = new URL(request.url).searchParams.get("size");
    const size =
      sizeParam === "table-tent" ||
      sizeParam === "window-sticker" ||
      sizeParam === "cash-register"
        ? sizeParam
        : "a4";

    const supabase = await createServerSupabaseClient();
    const { id } = await params;
    const detail = await getMerchantQrCodeDetail(supabase, id);

    if (!detail) {
      return NextResponse.json({ error: "QR code not found" }, { status: 404 });
    }

    const buffer = await renderPosterPdf({
      qr: detail.qr,
      campaign: { title: detail.campaign.title },
      hero_offer: detail.campaign.hero_offer_text,
      applicable_locations: detail.applicable_locations,
      size,
    });

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${detail.qr.id}-${size}.pdf"`,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to render poster PDF." },
      { status: 500 },
    );
  }
}
