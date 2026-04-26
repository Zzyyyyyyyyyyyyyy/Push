import { randomUUID } from "node:crypto";

import { NextRequest, NextResponse } from "next/server";

import { createServerSupabaseClient } from "@/lib/supabase-server";
import { supabaseService } from "@/lib/supabase/service";

type ProvisionTenantBody = {
  business_name?: unknown;
};

function slugifyBusinessName(value: string): string {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "merchant";
}

async function rollbackTenantData(
  serviceClient: ReturnType<typeof supabaseService>,
  tenantId: string,
  merchantId?: string,
) {
  if (merchantId) {
    await serviceClient.from("merchants").delete().eq("id", merchantId);
  }

  await serviceClient.from("tenants").delete().eq("id", tenantId);
}

export async function POST(request: NextRequest) {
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

    const body = (await request.json()) as ProvisionTenantBody;

    if (
      typeof body.business_name !== "string" ||
      body.business_name.trim().length === 0
    ) {
      return NextResponse.json(
        { error: "business_name is required" },
        { status: 400 },
      );
    }

    const serviceClient = supabaseService();
    const tenantId = `tenant-${randomUUID()}`;
    const businessName = body.business_name.trim();
    const tenantSlug = slugifyBusinessName(businessName);

    const { error: tenantError } = await serviceClient
      .from("tenants")
      .insert({
        id: tenantId,
        name: businessName,
        slug: tenantSlug,
      });

    if (tenantError) {
      throw tenantError;
    }

    const {
      data: merchant,
      error: merchantError,
    } = await serviceClient
      .from("merchants")
      .insert({
        business_name: businessName,
        owner_user_id: user.id,
        tenant_id: tenantId,
      })
      .select("id")
      .single();

    if (merchantError) {
      await rollbackTenantData(serviceClient, tenantId);
      throw merchantError;
    }

    const nextAppMetadata = {
      ...(user.app_metadata ?? {}),
      tenant_id: tenantId,
    };

    const { error: updateUserError } =
      await serviceClient.auth.admin.updateUserById(user.id, {
        app_metadata: nextAppMetadata,
      });

    if (updateUserError) {
      await rollbackTenantData(serviceClient, tenantId, merchant.id);
      throw updateUserError;
    }

    return NextResponse.json(
      {
        merchant_id: merchant.id,
        tenant_id: tenantId,
      },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to provision tenant",
      },
      { status: 500 },
    );
  }
}
