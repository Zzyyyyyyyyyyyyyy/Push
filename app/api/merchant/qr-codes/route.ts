import { NextRequest, NextResponse } from "next/server";

import {
  buildShortCode,
  getCurrentMerchantId,
  getMerchantQrCodeDetail,
  listMerchantQrCodes,
} from "@/lib/attribution/queries";
import { supabaseService } from "@/lib/supabase/service";
import { requireTenantId } from "@/lib/supabase/tenant";

const POSTER_TYPES = new Set(["a4", "table-tent", "window-sticker", "cash-register"]);

class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function readRequiredString(value: unknown, field: string) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ApiError(400, `${field} is required`);
  }

  return value.trim();
}

function parseCreatePayload(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new ApiError(400, "Invalid QR create payload");
  }

  const payload = input as Record<string, unknown>;

  const campaignId = readRequiredString(payload.campaign_id, "campaign_id");
  const posterType = readRequiredString(payload.poster_type, "poster_type");

  if (!POSTER_TYPES.has(posterType)) {
    throw new ApiError(422, "poster_type is invalid");
  }

  return {
    campaign_id: campaignId,
    poster_type: posterType,
    hero_message: readRequiredString(payload.hero_message, "hero_message"),
    sub_message: readRequiredString(payload.sub_message, "sub_message"),
    creator_id:
      typeof payload.creator_id === "string" && payload.creator_id.trim().length > 0
        ? payload.creator_id.trim()
        : null,
  };
}

async function resolveCreatorId(
  supabase: ReturnType<typeof supabaseService>,
  campaignId: string,
  preferredCreatorId: string | null,
) {
  const { data: existingRows, error: existingError } = await supabase
    .from("qr_codes")
    .select("creator_id")
    .eq("campaign_id", campaignId);

  if (existingError) {
    throw new ApiError(500, existingError.message);
  }

  const usedCreatorIds = new Set(
    ((existingRows ?? []) as Array<{ creator_id: string | null }>)
      .map((row) => row.creator_id)
      .filter((value): value is string => typeof value === "string" && value.length > 0),
  );

  if (preferredCreatorId) {
    if (usedCreatorIds.has(preferredCreatorId)) {
      throw new ApiError(409, "A QR code already exists for that campaign and creator");
    }

    const { data: creator, error: creatorError } = await supabase
      .from("creators")
      .select("id")
      .eq("id", preferredCreatorId)
      .maybeSingle();

    if (creatorError) {
      throw new ApiError(500, creatorError.message);
    }
    if (!creator?.id) {
      throw new ApiError(404, "Creator not found");
    }

    return creator.id as string;
  }

  const { data: creators, error: creatorError } = await supabase
    .from("creators")
    .select("id")
    .order("created_at", { ascending: true });

  if (creatorError) {
    throw new ApiError(500, creatorError.message);
  }

  const availableCreator = ((creators ?? []) as Array<{ id: string }>).find(
    (creator) => !usedCreatorIds.has(creator.id),
  );

  if (!availableCreator) {
    throw new ApiError(409, "No unused creator is available for this campaign");
  }

  return availableCreator.id;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const supabase = supabaseService();
    const tenantId = await requireTenantId();
    const data = await listMerchantQrCodes(
      supabase,
      {
        campaignId: searchParams.get("campaignId"),
        posterType: searchParams.get("posterType"),
        status: searchParams.get("status") ?? "all",
      },
      tenantId,
    );

    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to list merchant QR codes.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = supabaseService();
    const tenantId = await requireTenantId();
    const merchantId = await getCurrentMerchantId(supabase, tenantId);
    const payload = parseCreatePayload(await request.json());

    const { data: campaign, error: campaignError } = await supabase
      .from("campaigns")
      .select("id")
      .eq("id", payload.campaign_id)
      .eq("merchant_id", merchantId)
      .maybeSingle();

    if (campaignError) {
      throw new ApiError(500, campaignError.message);
    }
    if (!campaign?.id) {
      throw new ApiError(404, "Campaign not found");
    }

    const creatorId = await resolveCreatorId(
      supabase,
      payload.campaign_id,
      payload.creator_id,
    );

    let createdId: string | null = null;
    let shortCodeConflict = false;

    for (let attempt = 0; attempt < 5 && !createdId; attempt += 1) {
      const shortCode = buildShortCode();
      const { data, error } = await supabase
        .from("qr_codes")
        .insert({
          creator_id: creatorId,
          campaign_id: payload.campaign_id,
          merchant_id: merchantId,
          short_code: shortCode,
          poster_type: payload.poster_type,
          hero_message: payload.hero_message,
          sub_message: payload.sub_message,
          scan_url: `/scan/${shortCode}`,
          last_active_at: new Date().toISOString(),
        })
        .select("id")
        .single();

      if (!error) {
        createdId = (data as { id: string }).id;
        break;
      }

      const code = typeof error.code === "string" ? error.code : "";
      const message = error.message.toLowerCase();
      if (
        code === "23505" &&
        (message.includes("short_code") || message.includes("qr_codes_short_code"))
      ) {
        shortCodeConflict = true;
        continue;
      }

      if (
        code === "23505" &&
        (message.includes("campaign_creator") || message.includes("creator"))
      ) {
        throw new ApiError(409, "A QR code already exists for that campaign and creator");
      }

      throw new ApiError(500, error.message);
    }

    if (!createdId) {
      throw new ApiError(
        shortCodeConflict ? 409 : 500,
        shortCodeConflict ? "Failed to generate a unique QR short code" : "Failed to create QR code",
      );
    }

    const detail = await getMerchantQrCodeDetail(supabase, createdId, tenantId);
    if (!detail) {
      throw new ApiError(500, "Created QR code could not be reloaded");
    }

    return NextResponse.json(detail.qr);
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to create merchant QR code.",
      },
      { status: 500 },
    );
  }
}
