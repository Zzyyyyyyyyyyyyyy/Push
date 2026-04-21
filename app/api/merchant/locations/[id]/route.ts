import { NextRequest, NextResponse } from "next/server";

import {
  ApiError,
  getLocationStats,
  getTenantLocation,
  parseLocationPayload,
} from "@/lib/api/locations";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { requireTenantId } from "@/lib/supabase/tenant";

type Params = { params: Promise<{ id: string }> };

function asOptionalTrimmedString(value: unknown) {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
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

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();
    const tenantId = await requireTenantId();
    const [location, stats] = await Promise.all([
      getTenantLocation(supabase, tenantId, id),
      getLocationStats(supabase, tenantId, id),
    ]);

    return NextResponse.json({ ...location, stats });
  } catch (error) {
    return getErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const supabase = await createServerSupabaseClient();
    const tenantId = await requireTenantId();

    await getTenantLocation(supabase, tenantId, id);

    const payload = parseLocationPayload(body, { partial: true });
    const updates = {
      ...payload,
      ...(body.business_name !== undefined
        ? {
            business_name:
              asOptionalTrimmedString(body.business_name) ?? null,
          }
        : {}),
    };

    if (Object.keys(updates).length > 0) {
      const { error } = await supabase
        .from("locations")
        .update(updates)
        .eq("tenant_id", tenantId)
        .eq("id", id);

      if (error) {
        throw new ApiError(500, error.message);
      }
    }

    const location = await getTenantLocation(supabase, tenantId, id);
    return NextResponse.json(location);
  } catch (error) {
    return getErrorResponse(error);
  }
}
