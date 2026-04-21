import { NextRequest, NextResponse } from "next/server";

import {
  ApiError,
  applyApplicantDecision,
  buildApplicantFilters,
  listApplicants,
  parseApplicantDecision,
} from "@/lib/api/applicants";
import type { MockApplication } from "@/lib/data/mock-applications";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { requireTenantId } from "@/lib/supabase/tenant";

function getErrorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  return NextResponse.json(
    { error: error instanceof Error ? error.message : "Internal server error" },
    { status: 500 },
  );
}

function parseIds(value: unknown) {
  if (!Array.isArray(value) || value.length === 0) {
    throw new ApiError(400, "ids must be a non-empty array");
  }

  const ids = value.map((item) => {
    if (typeof item !== "string" || item.trim().length === 0) {
      throw new ApiError(400, "ids must contain only strings");
    }

    return item;
  });

  return [...new Set(ids)];
}

function buildLookupFilters() {
  return buildApplicantFilters(
    new URLSearchParams([
      ["page", "1"],
      ["limit", "1000"],
    ]),
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      ids?: unknown;
      decision?: unknown;
    };
    const supabase = await createServerSupabaseClient();
    const tenantId = await requireTenantId();
    const ids = parseIds(body.ids);
    const decision = parseApplicantDecision({ decision: body.decision });

    for (const id of ids) {
      await applyApplicantDecision(supabase, tenantId, id, decision);
    }

    const { items } = await listApplicants(
      supabase,
      tenantId,
      buildLookupFilters(),
    );
    const itemMap = new Map(items.map((item) => [item.id, item]));
    const updatedApplications = ids
      .map((id) => itemMap.get(id))
      .filter((item): item is MockApplication => item !== undefined);

    return NextResponse.json(updatedApplications);
  } catch (error) {
    return getErrorResponse(error);
  }
}
