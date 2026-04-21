import { NextRequest, NextResponse } from "next/server";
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

export async function PATCH(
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

    const { data: thread, error: threadError } = await supabase
      .from("threads")
      .select("id, merchant_id")
      .eq("id", id)
      .eq("merchant_id", merchantId)
      .maybeSingle();

    if (threadError) {
      throw new Error(threadError.message);
    }

    if (!thread) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const { error: messagesError } = await supabase
      .from("messages")
      .update({ read_by_merchant: true })
      .eq("thread_id", id)
      .eq("sender_role", "creator")
      .eq("read_by_merchant", false);

    if (messagesError) {
      throw new Error(messagesError.message);
    }

    const { error: updateThreadError } = await supabase
      .from("threads")
      .update({ unread_count_merchant: 0 })
      .eq("id", id)
      .eq("merchant_id", merchantId);

    if (updateThreadError) {
      throw new Error(updateThreadError.message);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    );
  }
}
