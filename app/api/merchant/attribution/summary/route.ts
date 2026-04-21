import { NextRequest, NextResponse } from "next/server";
import { getAttributionSummary } from "@/lib/api/analytics";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { requireTenantId } from "@/lib/supabase/tenant";

function parseDate(value: string | null): Date | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const tenantId = await requireTenantId();
    const searchParams = new URL(request.url).searchParams;

    const summary = await getAttributionSummary(supabase, tenantId, {
      campaignId: searchParams.get("campaignId") ?? undefined,
      creatorId: searchParams.get("creatorId") ?? undefined,
      locationId: searchParams.get("locationId") ?? undefined,
      from: parseDate(searchParams.get("from")),
      to: parseDate(searchParams.get("to")),
    });

    return NextResponse.json(summary);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    );
  }
}
