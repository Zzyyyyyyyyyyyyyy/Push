import { NextRequest, NextResponse } from "next/server";

import { createWalletTopup, parseAmountCents } from "@/lib/api/billing";
import { supabaseService } from "@/lib/supabase/service";
import { requireTenantId } from "@/lib/supabase/tenant";

type TopupBody = {
  amount_cents?: unknown;
};

// The wallet top-up path currently has no payment provider wired up —
// createWalletTopup() mints a `billing_invoices` + `wallet_transactions`
// pair and bumps the merchant wallet balance without any Stripe (or other
// gateway) confirmation. Shipping that as-is in production would let any
// authenticated merchant POST an arbitrary `amount_cents` and mint free
// balance. Guard the route so it only runs when someone has explicitly
// opted-in via env var `ALLOW_UNVERIFIED_TOPUP=1` (for dev/demo seeds).
// Real Stripe integration is tracked in goal.md and replaces this gate.
const TOPUP_ALLOWED = process.env.ALLOW_UNVERIFIED_TOPUP === "1";

export async function POST(request: NextRequest) {
  try {
    if (!TOPUP_ALLOWED) {
      return NextResponse.json(
        {
          error:
            "wallet top-up is not available: payment provider is not configured yet",
          code: "topup_not_implemented",
        },
        { status: 501 },
      );
    }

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

    return NextResponse.json({
      ...topup,
      amount_cents: amountCents,
      // Flag the caller so the merchant dashboard can surface "dev-only"
      // badging and not conflate this with a real paid top-up.
      unverified: true,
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
