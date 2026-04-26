import { NextRequest, NextResponse } from "next/server";

import { getMerchantQrCodeDetail } from "@/lib/attribution/queries";
import { renderPosterPdf } from "@/lib/pdf/poster";
import { supabaseService } from "@/lib/supabase/service";
import { requireTenantId } from "@/lib/supabase/tenant";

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
    case "fixed_amount": {
      // value_numeric is stored as integer cents (see parseHeroOffer +
      // getHeroOfferColumns in lib/api/campaigns.ts). A $5 off offer is
      // persisted as 500, so interpolating it raw would print "$500 off"
      // on customer-facing posters — divide by 100 and format as dollars.
      if (heroOffer.value_numeric === null) return null;
      const cents = Number(heroOffer.value_numeric);
      const dollars = cents / 100;
      return `$${dollars.toFixed(cents % 100 === 0 ? 0 : 2)} off`;
    }
    case "free_item":
      return heroOffer.value_text;
    case "bogo":
      return heroOffer.value_text ?? "Buy one, get one";
  }
}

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

    const tenantId = await requireTenantId();
    const supabase = supabaseService();
    const { id } = await params;
    const detail = await getMerchantQrCodeDetail(supabase, id, tenantId);

    if (!detail) {
      return NextResponse.json({ error: "QR code not found" }, { status: 404 });
    }

    const buffer = await renderPosterPdf({
      qr: detail.qr,
      campaign: { title: detail.campaign.title },
      hero_offer: summarizeHeroOffer(detail.campaign.hero_offer),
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
