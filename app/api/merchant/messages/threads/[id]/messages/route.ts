import { NextRequest, NextResponse } from "next/server";
import { dbRowToMessage } from "@/lib/api/messages";
import type { SendMessagePayload } from "@/lib/messaging/types";
import { supabaseService } from "@/lib/supabase/service";
import { requireTenantId } from "@/lib/supabase/tenant";

type SendMessageInput = Omit<SendMessagePayload, "threadId">;

async function getMerchantId(supabase: ReturnType<typeof supabaseService>) {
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

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const supabase = supabaseService();
    const merchantId = await getMerchantId(supabase);
    const { id } = await params;

    if (!merchantId) {
      return NextResponse.json({ error: "Merchant not found" }, { status: 404 });
    }

    let body: SendMessageInput;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    if (!body.content || typeof body.content !== "string") {
      return NextResponse.json({ error: "content is required" }, { status: 400 });
    }

    const { data: thread, error: threadError } = await supabase
      .from("threads")
      .select("id, merchant_id, merchant_user_id")
      .eq("id", id)
      .eq("merchant_id", merchantId)
      .maybeSingle();

    if (threadError) {
      throw new Error(threadError.message);
    }

    if (!thread) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (!thread.merchant_user_id) {
      return NextResponse.json(
        { error: "Thread merchant sender is not configured" },
        { status: 400 },
      );
    }

    const { data: insertedRow, error: insertError } = await supabase
      .from("messages")
      .insert({
        thread_id: id,
        sender_id: thread.merchant_user_id,
        sender_role: "merchant",
        content: body.content,
        content_type: body.contentType ?? "text",
      })
      .select("id, thread_id, sender_id, sender_role, content, content_type, campaign_ref, attachments, created_at, read_at")
      .single();

    if (insertError || !insertedRow) {
      throw new Error(insertError?.message ?? "Failed to insert message");
    }

    return NextResponse.json(dbRowToMessage(insertedRow), { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    );
  }
}
