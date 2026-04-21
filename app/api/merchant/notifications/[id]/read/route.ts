import { NextResponse } from "next/server";

import { markNotificationRead } from "@/lib/api/notifications";
import { createServerSupabaseClient } from "@/lib/supabase-server";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(_request: Request, context: RouteContext) {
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

    const { id } = await context.params;
    const notification = await markNotificationRead(supabase, user.id, id);

    if (!notification) {
      return NextResponse.json(
        { error: "Notification not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(notification);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to mark notification read",
      },
      { status: 500 },
    );
  }
}
