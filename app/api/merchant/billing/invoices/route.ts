import { NextRequest, NextResponse } from "next/server";

import { listInvoices } from "@/lib/api/billing";
import { supabaseService } from "@/lib/supabase/service";
import { requireTenantId } from "@/lib/supabase/tenant";

export async function GET(request: NextRequest) {
  try {
    const supabase = supabaseService();
    const tenantId = await requireTenantId();
    const invoices = await listInvoices(supabase, tenantId, {
      from: request.nextUrl.searchParams.get("from"),
      to: request.nextUrl.searchParams.get("to"),
    });

    return NextResponse.json(invoices);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to load invoices",
      },
      { status: 500 },
    );
  }
}
