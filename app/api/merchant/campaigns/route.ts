import { NextRequest, NextResponse } from "next/server";

import type { CampaignCreatePayload } from "@/lib/data/api-client";
import {
  ApiError,
  assertTenantLocationIds,
  getTenantCampaignOrThrow,
  getTenantCampaigns,
  getHeroOfferColumns,
  parseCampaignCreatePayload,
  type CampaignWriteInput,
} from "@/lib/api/campaigns";
import { supabaseService } from "@/lib/supabase/service";
import { requireTenantId } from "@/lib/supabase/tenant";

async function getMerchantId(
  supabase: ReturnType<typeof supabaseService>,
  tenantId: string,
): Promise<string> {
  const { data, error } = await supabase
    .from("merchants")
    .select("id")
    .eq("tenant_id", tenantId)
    .maybeSingle();

  if (error) throw new ApiError(500, error.message);
  if (!data?.id) throw new ApiError(404, "Merchant not found");
  return data.id as string;
}

function getErrorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  return NextResponse.json(
    { error: error instanceof Error ? error.message : "Internal server error" },
    { status: 500 },
  );
}

export async function GET() {
  try {
    const supabase = supabaseService();
    const tenantId = await requireTenantId();
    const campaigns = await getTenantCampaigns(supabase, tenantId);

    return NextResponse.json(campaigns);
  } catch (error) {
    return getErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = supabaseService();
    const tenantId = await requireTenantId();
    const merchantId = await getMerchantId(supabase, tenantId);
    const payload = parseCampaignCreatePayload(
      (await request.json()) as CampaignCreatePayload,
    ) as CampaignWriteInput;

    await assertTenantLocationIds(
      supabase,
      tenantId,
      payload.applicable_location_ids,
    );

    let campaignId: string | undefined;

    async function rollbackCampaignGraph(failedCampaignId: string) {
      const { error: offerDeleteError } = await supabase
        .from("hero_offers")
        .delete()
        .eq("campaign_id", failedCampaignId);

      if (offerDeleteError) {
        throw new ApiError(500, offerDeleteError.message);
      }

      const { error: locationDeleteError } = await supabase
        .from("campaign_locations")
        .delete()
        .eq("campaign_id", failedCampaignId);

      if (locationDeleteError) {
        throw new ApiError(500, locationDeleteError.message);
      }

      const { error: campaignDeleteError } = await supabase
        .from("campaigns")
        .delete()
        .eq("tenant_id", tenantId)
        .eq("id", failedCampaignId);

      if (campaignDeleteError) {
        throw new ApiError(500, campaignDeleteError.message);
      }
    }

    try {
      const { data: campaign, error: campaignError } = await supabase
        .from("campaigns")
        .insert({
          merchant_id: merchantId,
          tenant_id: tenantId,
          title: payload.title,
          description: payload.description,
          location: payload.location,
          lat: payload.lat,
          lng: payload.lng,
          budget_total: payload.budget_total,
          budget_remaining: payload.budget_total,
          reward_per_visit: payload.reward_per_visit,
          max_creators: payload.max_creators,
          accepted_creators: 0,
          status: payload.status ?? "draft",
          start_date: payload.start_date,
          end_date: payload.end_date,
          image_url: payload.image_url ?? null,
          tags: payload.tags ?? [],
        })
        .select("id")
        .single();

      if (campaignError) {
        throw new ApiError(500, campaignError.message);
      }

      campaignId = campaign.id as string;

      const { error: locationsError } = await supabase
        .from("campaign_locations")
        .insert(
          payload.applicable_location_ids.map((locationId) => ({
            campaign_id: campaignId,
            location_id: locationId,
          })),
        );

      if (locationsError) {
        throw new ApiError(500, locationsError.message);
      }

      const { error: offerError } = await supabase.from("hero_offers").insert({
        campaign_id: campaignId,
        ...getHeroOfferColumns(payload.hero_offer),
      });

      if (offerError) {
        throw new ApiError(500, offerError.message);
      }

      const createdCampaign = await getTenantCampaignOrThrow(
        supabase,
        tenantId,
        campaignId,
      );

      return NextResponse.json(createdCampaign);
    } catch (error) {
      if (campaignId) {
        await rollbackCampaignGraph(campaignId);
      }

      throw error;
    }
  } catch (error) {
    return getErrorResponse(error);
  }
}
