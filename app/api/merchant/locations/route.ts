import { NextRequest, NextResponse } from "next/server";

import {
  ApiError,
  getTenantLocation,
  listTenantLocations,
  parseLocationPayload,
} from "@/lib/api/locations";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { requireTenantId } from "@/lib/supabase/tenant";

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

function asOptionalTrimmedString(value: unknown) {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function asHours(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value
    : undefined;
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

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    const tenantId = await requireTenantId();
    const locations = await listTenantLocations(supabase, tenantId);

    return NextResponse.json(locations);
  } catch (error) {
    return getErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const supabase = await createServerSupabaseClient();
    const tenantId = await requireTenantId();
    const merchantId = await getMerchantId(supabase, tenantId);
    const payload = parseLocationPayload(body);

    const { data, error } = await supabase
      .from("locations")
      .insert({
        merchant_id: merchantId,
        tenant_id: tenantId,
        name: payload.name,
        business_name:
          asOptionalTrimmedString(body.business_name) ?? payload.name,
        neighborhood: payload.neighborhood ?? null,
        address: payload.address,
        city: payload.city ?? "New York",
        state: payload.state ?? "NY",
        zip: payload.zip ?? null,
        lat: payload.lat,
        lng: payload.lng,
        status: payload.status ?? "open",
        image_url: payload.image_url ?? null,
        phone: payload.phone ?? null,
        email: payload.email ?? null,
        hours: asHours(body.hours),
      })
      .select("id")
      .single();

    if (error) {
      throw new ApiError(500, error.message);
    }

    const location = await getTenantLocation(supabase, tenantId, data.id as string);
    return NextResponse.json(location, { status: 201 });
  } catch (error) {
    return getErrorResponse(error);
  }
}
