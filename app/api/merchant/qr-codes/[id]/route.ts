import { NextRequest, NextResponse } from "next/server";

import { buildShortCode, getMerchantQrCodeDetail } from "@/lib/attribution/queries";
import { supabaseService } from "@/lib/supabase/service";
import { requireTenantId } from "@/lib/supabase/tenant";

class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function getErrorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  return NextResponse.json(
    { error: error instanceof Error ? error.message : "Unexpected error." },
    { status: 500 },
  );
}

// Verify the QR code belongs to the current tenant by walking
// qr_codes.merchant_id → merchants.tenant_id. Returns the QR's merchant_id so
// callers can double-filter writes with `.eq("merchant_id", ...)`.
async function assertTenantOwnsQr(
  supabase: ReturnType<typeof supabaseService>,
  tenantId: string,
  qrId: string,
): Promise<string> {
  const { data, error } = await supabase
    .from("qr_codes")
    .select("id, merchant_id, merchants!inner(tenant_id)")
    .eq("id", qrId)
    .maybeSingle<{
      id: string;
      merchant_id: string;
      merchants: { tenant_id: string };
    }>();

  if (error) {
    throw new ApiError(500, error.message);
  }
  if (!data || data.merchants?.tenant_id !== tenantId) {
    // 404 (not 403) so attackers can't distinguish "exists but wrong tenant"
    // from "does not exist".
    throw new ApiError(404, "QR code not found");
  }

  return data.merchant_id;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const tenantId = await requireTenantId();
    const supabase = supabaseService();
    const { id } = await params;
    await assertTenantOwnsQr(supabase, tenantId, id);

    const detail = await getMerchantQrCodeDetail(supabase, id, tenantId);

    if (!detail) {
      return NextResponse.json({ error: "QR code not found" }, { status: 404 });
    }

    return NextResponse.json(detail.qr);
  } catch (error) {
    return getErrorResponse(error);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const tenantId = await requireTenantId();
    const { id } = await params;
    const supabase = supabaseService();
    const merchantId = await assertTenantOwnsQr(supabase, tenantId, id);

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

    // Belt & suspenders: double-filter by merchant_id so a race or a bad
    // assertTenantOwnsQr result can't let the write through.
    const { error } = await supabase
      .from("qr_codes")
      .update(updates)
      .eq("id", id)
      .eq("merchant_id", merchantId);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const detail = await getMerchantQrCodeDetail(supabase, id, tenantId);
    if (!detail) {
      return NextResponse.json({ error: "QR code not found" }, { status: 404 });
    }

    return NextResponse.json(detail.qr);
  } catch (error) {
    return getErrorResponse(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const tenantId = await requireTenantId();
    const { id } = await params;
    const supabase = supabaseService();
    const merchantId = await assertTenantOwnsQr(supabase, tenantId, id);

    const { error } = await supabase
      .from("qr_codes")
      .delete()
      .eq("id", id)
      .eq("merchant_id", merchantId);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ deleted: true });
  } catch (error) {
    return getErrorResponse(error);
  }
}
