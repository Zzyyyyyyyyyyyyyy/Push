import { NextResponse } from "next/server";

import { getInvoiceDetail } from "@/lib/api/billing";
import { supabaseService } from "@/lib/supabase/service";
import { requireTenantId } from "@/lib/supabase/tenant";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const supabase = supabaseService();
    const tenantId = await requireTenantId();
    const { id } = await context.params;
    const invoice = await getInvoiceDetail(supabase, tenantId, id);

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    return NextResponse.json(invoice);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to load invoice detail",
      },
      { status: 500 },
    );
  }
}
