import { NextRequest, NextResponse } from "next/server";

import {
  ApiError,
  assertTenantLocationIds,
  getTenantCampaignOrThrow,
  parseCampaignPayload,
  type CampaignPatchInput,
} from "@/lib/api/campaigns";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { requireTenantId } from "@/lib/supabase/tenant";

type Params = { params: Promise<{ id: string }> };

function getErrorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  return NextResponse.json(
    { error: error instanceof Error ? error.message : "Internal server error" },
    { status: 500 },
  );
}

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();
    const tenantId = await requireTenantId();
    const campaign = await getTenantCampaignOrThrow(supabase, tenantId, id);

    return NextResponse.json(campaign);
  } catch (error) {
    return getErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();
    const tenantId = await requireTenantId();
    const currentCampaign = await getTenantCampaignOrThrow(supabase, tenantId, id);
    const payload = parseCampaignPayload(await request.json(), {
      partial: true,
    }) as CampaignPatchInput;

    if (payload.applicable_location_ids) {
      await assertTenantLocationIds(
        supabase,
        tenantId,
        payload.applicable_location_ids,
      );
    }

    const campaignUpdates = {
      ...(payload.title !== undefined ? { title: payload.title } : {}),
      ...(payload.description !== undefined
        ? { description: payload.description }
        : {}),
      ...(payload.location !== undefined ? { location: payload.location } : {}),
      ...(payload.lat !== undefined ? { lat: payload.lat } : {}),
      ...(payload.lng !== undefined ? { lng: payload.lng } : {}),
      ...(payload.budget_total !== undefined
        ? { budget_total: payload.budget_total }
        : {}),
      ...(payload.reward_per_visit !== undefined
        ? { reward_per_visit: payload.reward_per_visit }
        : {}),
      ...(payload.max_creators !== undefined
        ? { max_creators: payload.max_creators }
        : {}),
      ...(payload.status !== undefined ? { status: payload.status } : {}),
      ...(payload.start_date !== undefined
        ? { start_date: payload.start_date }
        : {}),
      ...(payload.end_date !== undefined ? { end_date: payload.end_date } : {}),
      ...(payload.image_url !== undefined ? { image_url: payload.image_url } : {}),
      ...(payload.tags !== undefined ? { tags: payload.tags } : {}),
    };

    if (Object.keys(campaignUpdates).length > 0) {
      const { error: campaignError } = await supabase
        .from("campaigns")
        .update(campaignUpdates)
        .eq("tenant_id", tenantId)
        .eq("id", id);

      if (campaignError) {
        throw new ApiError(500, campaignError.message);
      }
    }

    if (payload.applicable_location_ids) {
      const currentIds = new Set(currentCampaign.applicable_location_ids);
      const nextIds = new Set(payload.applicable_location_ids);

      const removedIds = currentCampaign.applicable_location_ids.filter(
        (locationId) => !nextIds.has(locationId),
      );
      const addedIds = payload.applicable_location_ids.filter(
        (locationId) => !currentIds.has(locationId),
      );

      if (removedIds.length > 0) {
        const { error: deleteError } = await supabase
          .from("campaign_locations")
          .delete()
          .eq("campaign_id", id)
          .in("location_id", removedIds);

        if (deleteError) {
          throw new ApiError(500, deleteError.message);
        }
      }

      if (addedIds.length > 0) {
        const { error: insertError } = await supabase
          .from("campaign_locations")
          .insert(
            addedIds.map((locationId) => ({
              campaign_id: id,
              location_id: locationId,
            })),
          );

        if (insertError) {
          throw new ApiError(500, insertError.message);
        }
      }
    }

    if (payload.hero_offer) {
      const { error: offerError } = await supabase.from("hero_offers").upsert(
        {
          campaign_id: id,
          type: payload.hero_offer.type,
          value_json: payload.hero_offer.value,
        },
        { onConflict: "campaign_id" },
      );

      if (offerError) {
        throw new ApiError(500, offerError.message);
      }
    }

    const updatedCampaign = await getTenantCampaignOrThrow(supabase, tenantId, id);
    return NextResponse.json(updatedCampaign);
  } catch (error) {
    return getErrorResponse(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();
    const tenantId = await requireTenantId();

    await getTenantCampaignOrThrow(supabase, tenantId, id);

    const { error } = await supabase
      .from("campaigns")
      .update({ status: "cancelled" })
      .eq("tenant_id", tenantId)
      .eq("id", id);

    if (error) {
      throw new ApiError(500, error.message);
    }

    const cancelledCampaign = await getTenantCampaignOrThrow(supabase, tenantId, id);
    return NextResponse.json(cancelledCampaign);
  } catch (error) {
    return getErrorResponse(error);
  }
}
