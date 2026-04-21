import { NextRequest, NextResponse } from "next/server";
import { getThreads } from "@/lib/api/messages";
import type { ThreadFilter } from "@/lib/messaging/types";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { requireTenantId } from "@/lib/supabase/tenant";

function parseFilter(value: string | null): ThreadFilter {
  if (value === "unread" || value === "campaigns" || value === "direct") {
    return value;
  }
  return "all";
}

async function getMerchantId(supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>) {
  const tenantId = await requireTenantId();
  const { data: merchant, error } = await supabase
    .from("merchants")
    .select("id")
    .eq("tenant_id", tenantId)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return merchant?.id;
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const merchantId = await getMerchantId(supabase);

    if (!merchantId) {
      return NextResponse.json({ error: "Merchant not found" }, { status: 404 });
    }

    const filter = parseFilter(new URL(request.url).searchParams.get("filter"));
    const threads = await getThreads(supabase, merchantId, filter);
    return NextResponse.json(threads);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    );
  }
}
