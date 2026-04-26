import { NextRequest, NextResponse } from "next/server";

import {
  ApiError,
  applyApplicantDecision,
  parseApplicantDecision,
} from "@/lib/api/applicants";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { requireTenantId } from "@/lib/supabase/tenant";

type Params = { params: Promise<{ id: string }> };

function getErrorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  return NextResponse.json(
    { error: error instanceof Error ? error.message : "Internal server error" },
    { status: 500 },
  );
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();
    const tenantId = await requireTenantId();
    const decision = parseApplicantDecision(await request.json());
    const result = await applyApplicantDecision(supabase, tenantId, id, decision);

    return NextResponse.json(result);
  } catch (error) {
    return getErrorResponse(error);
  }
}
