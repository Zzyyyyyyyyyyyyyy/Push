import { NextRequest, NextResponse } from "next/server";

import {
  ApiError,
  buildApplicantFilters,
  listApplicants,
} from "@/lib/api/applicants";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { requireTenantId } from "@/lib/supabase/tenant";

function normalizeApplicantSearchParams(input: URLSearchParams) {
  const normalized = new URLSearchParams();

  for (const [key, value] of input.entries()) {
    if (key === "status") {
      for (const item of value.split(",")) {
        const trimmed = item.trim();
        if (trimmed) {
          normalized.append("status", trimmed);
        }
      }
      continue;
    }

    if (key === "tiers") {
      for (const item of value.split(",")) {
        const trimmed = item.trim();
        if (trimmed) {
          normalized.append("tier", trimmed);
        }
      }
      continue;
    }

    normalized.append(key, value);
  }

  return normalized;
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

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const tenantId = await requireTenantId();
    const filters = buildApplicantFilters(
      normalizeApplicantSearchParams(new URL(request.url).searchParams),
    );
    const { items, total } = await listApplicants(supabase, tenantId, filters);

    return NextResponse.json({ data: items, total });
  } catch (error) {
    return getErrorResponse(error);
  }
}
