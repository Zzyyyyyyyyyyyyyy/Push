import { NextRequest, NextResponse } from "next/server";

import { createWalletTopup, parseAmountCents } from "@/lib/api/billing";
import { supabaseService } from "@/lib/supabase/service";
import { requireTenantId } from "@/lib/supabase/tenant";

type TopupBody = {
  amount_cents?: unknown;
};

export async function POST(request: NextRequest) {
  try {
    const supabase = supabaseService();
    const body = (await request.json()) as TopupBody;
    const amountCents = parseAmountCents(body.amount_cents);

    if (!amountCents) {
      return NextResponse.json(
        { error: "amount_cents must be a positive integer" },
        { status: 400 },
      );
    }

    const tenantId = await requireTenantId();
    const topup = await createWalletTopup(
      supabase,
      tenantId,
      amountCents,
      request.headers.get("Idempotency-Key"),
    );

    // TODO: integrate Stripe — out of scope for this wave
    return NextResponse.json({
      ...topup,
      amount_cents: amountCents,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to create top-up",
      },
      { status: 500 },
    );
  }
}
