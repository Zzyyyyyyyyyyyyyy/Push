import { NextRequest, NextResponse } from "next/server";

import {
  getOrCreateMerchantSettings,
  isMerchantSettingsSection,
  updateMerchantSettingsSection,
} from "@/lib/api/settings";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { requireTenantId } from "@/lib/supabase/tenant";

type SettingsPatchBody = {
  section?: unknown;
  data?: unknown;
};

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

    const tenantId = await requireTenantId();
    const settings = await getOrCreateMerchantSettings(supabase, tenantId);
    return NextResponse.json(settings);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to load settings",
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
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

    const body = (await request.json()) as SettingsPatchBody;

    if (typeof body.section !== "string" || !isMerchantSettingsSection(body.section)) {
      return NextResponse.json(
        {
          error:
            "section must be one of: profile, team, api_keys, notification_prefs",
        },
        { status: 400 },
      );
    }

    if (typeof body.data !== "object" || body.data === null || Array.isArray(body.data)) {
      return NextResponse.json(
        { error: "data must be an object" },
        { status: 400 },
      );
    }

    const tenantId = await requireTenantId();
    const settings = await updateMerchantSettingsSection(
      supabase,
      tenantId,
      body.section,
      body.data,
    );

    return NextResponse.json(settings);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to update settings",
      },
      { status: 500 },
    );
  }
}
