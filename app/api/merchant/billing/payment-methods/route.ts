import { NextRequest, NextResponse } from "next/server";

import { createPaymentMethod } from "@/lib/api/billing";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { requireTenantId } from "@/lib/supabase/tenant";

type PaymentMethodBody = {
  brand?: unknown;
  last_four?: unknown;
  external_provider?: unknown;
  external_id?: unknown;
};

function isString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authenticated session required" },
        { status: 401 },
      );
    }

    const body = (await request.json()) as PaymentMethodBody;

    if (!isString(body.brand) || !isString(body.last_four)) {
      return NextResponse.json(
        { error: "brand and last_four are required" },
        { status: 400 },
      );
    }

    if (!/^\d{4}$/.test(body.last_four)) {
      return NextResponse.json(
        { error: "last_four must be exactly 4 digits" },
        { status: 400 },
      );
    }

    const tenantId = await requireTenantId();
    const paymentMethod = await createPaymentMethod(supabase, tenantId, {
      brand: body.brand,
      lastFour: body.last_four,
      externalProvider: isString(body.external_provider)
        ? body.external_provider
        : undefined,
      externalId: isString(body.external_id) ? body.external_id : undefined,
    });

    // TODO: wire to Stripe PaymentIntent — out of scope for this wave
    return NextResponse.json(paymentMethod, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to create payment method",
      },
      { status: 500 },
    );
  }
}
