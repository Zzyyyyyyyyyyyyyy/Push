import { NextResponse } from "next/server";

import { listNotifications } from "@/lib/api/notifications";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export async function GET() {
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

    const notifications = await listNotifications(supabase, user.id);
    return NextResponse.json(notifications);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to load notifications",
      },
      { status: 500 },
    );
  }
}
