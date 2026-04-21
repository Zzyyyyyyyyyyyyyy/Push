import { NextRequest, NextResponse } from "next/server";

import { createServerSupabaseClient } from "@/lib/supabase-server";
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
    { error: error instanceof Error ? error.message : "Internal server error" },
    { status: 500 },
  );
}

async function getMerchantId(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  tenantId: string,
) {
  const { data, error } = await supabase
    .from("merchants")
    .select("id")
    .eq("tenant_id", tenantId)
    .maybeSingle();

  if (error) {
    throw new ApiError(500, error.message);
  }

  if (!data?.id) {
    throw new ApiError(404, "Merchant not found");
  }

  return data.id as string;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readOptionalString(value: unknown) {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

function parsePayload(input: unknown) {
  if (!isObject(input)) {
    throw new ApiError(400, "claim_id is required");
  }

  const claimId = readOptionalString(input.claim_id);
  const locationId = readOptionalString(input.location_id);

  if (!claimId) {
    throw new ApiError(400, "claim_id is required");
  }

  return {
    claim_id: claimId,
    location_id: locationId,
  };
}

function mapRpcStatus(error: string | null | undefined) {
  switch (error) {
    case "claim_not_found":
      return 404;
    case "wrong_merchant":
      return 403;
    case "offer_expired":
    case "offer_sold_out":
      return 410;
    default:
      return error?.startsWith("claim_already_") ? 409 : 200;
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = supabaseService();
    const tenantId = await requireTenantId();
    const merchantId = await getMerchantId(supabase, tenantId);
    const authClient = await createServerSupabaseClient();
    const payload = parsePayload(await request.json());
    const {
      data: { user },
    } = await authClient.auth.getUser();

    const { data, error } = await supabase.rpc("merchant_redeem_claim", {
      p_claim_id: payload.claim_id,
      p_merchant_id: merchantId,
      p_location_id: payload.location_id ?? null,
      p_staff_user_id: user?.id ?? null,
    });

    if (error) {
      throw new ApiError(500, error.message);
    }

    const response =
      data && typeof data === "object" && !Array.isArray(data)
        ? (data as { ok?: boolean; error?: string })
        : { ok: false, error: "Invalid redemption response" };

    return NextResponse.json(response, {
      status: response.ok ? 200 : mapRpcStatus(response.error),
    });
  } catch (error) {
    return getErrorResponse(error);
  }
}
