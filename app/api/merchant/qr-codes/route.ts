import { NextRequest, NextResponse } from "next/server";

import { listMerchantQrCodes } from "@/lib/attribution/queries";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const supabase = await createServerSupabaseClient();
    const data = await listMerchantQrCodes(supabase, {
      campaignId: searchParams.get("campaignId"),
      posterType: searchParams.get("posterType"),
      status: searchParams.get("status") ?? "all",
    });

    return NextResponse.json({ data, total: data.length });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to list merchant QR codes.",
      },
      { status: 500 },
    );
  }
}
