import { NextResponse } from "next/server";

import { listPayments } from "@/lib/api/billing";
import { supabaseService } from "@/lib/supabase/service";
import { requireTenantId } from "@/lib/supabase/tenant";

export async function GET() {
  try {
    const supabase = supabaseService();
    const tenantId = await requireTenantId();
    const payments = await listPayments(supabase, tenantId);
    return NextResponse.json(payments);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to load payments",
      },
      { status: 500 },
    );
  }
}
