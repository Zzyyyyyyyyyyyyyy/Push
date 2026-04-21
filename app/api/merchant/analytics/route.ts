import { NextRequest, NextResponse } from "next/server";
import {
  getKpis,
  getTimeSeries,
  getTopCampaigns,
  getTopCreators,
  getTopLocations,
} from "@/lib/api/analytics";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { requireTenantId } from "@/lib/supabase/tenant";

const PERIOD_MAP: Record<string, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const tenantId = await requireTenantId();
    const period = new URL(request.url).searchParams.get("period") ?? "30d";
    const periodDays = PERIOD_MAP[period] ?? 30;
    const from = new Date(Date.now() - periodDays * 86400000);
    const to = new Date();

    const [kpis, timeSeries, topCampaigns, topCreators, topLocations] =
      await Promise.all([
        getKpis(supabase, tenantId, periodDays),
        getTimeSeries(supabase, tenantId, from, to),
        getTopCampaigns(supabase, tenantId, from, to),
        getTopCreators(supabase, tenantId, from, to),
        getTopLocations(supabase, tenantId, from, to),
      ]);

    return NextResponse.json({
      kpis,
      time_series: timeSeries,
      top_campaigns: topCampaigns,
      top_creators: topCreators,
      top_locations: topLocations,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    );
  }
}
