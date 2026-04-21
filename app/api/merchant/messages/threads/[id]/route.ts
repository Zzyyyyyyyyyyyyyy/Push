import { NextRequest, NextResponse } from "next/server";
import { getThreadWithMessages } from "@/lib/api/messages";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { requireTenantId } from "@/lib/supabase/tenant";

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

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const supabase = await createServerSupabaseClient();
    const merchantId = await getMerchantId(supabase);
    const { id } = await params;

    if (!merchantId) {
      return NextResponse.json({ error: "Merchant not found" }, { status: 404 });
    }

    const threadWithMessages = await getThreadWithMessages(
      supabase,
      id,
      merchantId,
    );

    if (!threadWithMessages) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json(threadWithMessages);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    );
  }
}
