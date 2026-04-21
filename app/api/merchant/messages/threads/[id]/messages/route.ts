import { NextRequest, NextResponse } from "next/server";
import { dbRowToMessage } from "@/lib/api/messages";
import type { SendMessagePayload } from "@/lib/messaging/types";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { requireTenantId } from "@/lib/supabase/tenant";

type SendMessageInput = Omit<SendMessagePayload, "threadId">;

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

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const supabase = await createServerSupabaseClient();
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
      .select("id, merchant_id, unread_count_creator")
      .eq("id", id)
      .eq("merchant_id", merchantId)
      .maybeSingle();

    if (threadError) {
      throw new Error(threadError.message);
    }

    if (!thread) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const { data: insertedRow, error: insertError } = await supabase
      .from("messages")
      .insert({
        thread_id: id,
        sender_id: merchantId,
        sender_role: "merchant",
        content: body.content,
        content_type: body.contentType ?? "text",
      })
      .select("id, thread_id, sender_id, sender_role, content, content_type, campaign_ref, attachments, created_at, read_at")
      .single();

    if (insertError || !insertedRow) {
      throw new Error(insertError?.message ?? "Failed to insert message");
    }

    const { error: updateError } = await supabase
      .from("threads")
      .update({ unread_count_creator: (thread.unread_count_creator ?? 0) + 1 })
      .eq("id", id)
      .eq("merchant_id", merchantId);

    if (updateError) {
      throw new Error(updateError.message);
    }

    return NextResponse.json(dbRowToMessage(insertedRow), { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    );
  }
}
