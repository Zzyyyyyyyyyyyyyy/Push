import { NextResponse } from "next/server";

import { getInvoiceDetail } from "@/lib/api/billing";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { requireTenantId } from "@/lib/supabase/tenant";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authenticated session required" },
        { status: 401 },
      );
    }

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
