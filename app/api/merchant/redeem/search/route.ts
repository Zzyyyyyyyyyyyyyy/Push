import { NextRequest, NextResponse } from "next/server";

import { createServerSupabaseClient } from "@/lib/supabase-server";
import { requireTenantId } from "@/lib/supabase/tenant";

type SearchRow = {
  claim_id: string;
  claim_code: string;
  claimed_at: string;
  status: string;
  phone_last_four: string | null;
  creators:
    | {
        handle: string | null;
        instagram_handle?: string | null;
      }
    | {
        handle: string | null;
        instagram_handle?: string | null;
      }[]
    | null;
  hero_offer:
    | {
        type: string | null;
        value_text: string | null;
        value_numeric: number | string | null;
      }
    | {
        type: string | null;
        value_text: string | null;
        value_numeric: number | string | null;
      }[]
    | null;
  campaign:
    | {
        title: string | null;
      }
    | {
        title: string | null;
      }[]
    | null;
};

class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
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

async function getMerchantId(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  tenantId: string,
) {
  const { data, error } = await supabase
    .from("merchants")
    .select("id")
    .eq("tenant_id", tenantId)
    .maybeSingle();

  if (error) {
    throw new ApiError(500, error.message);
  }

  if (!data?.id) {
    throw new ApiError(404, "Merchant not found");
  }

  return data.id as string;
}

function pickOne<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value ?? null;
}

function normalizeOfferValue(
  value: number | string | null | undefined,
): number | null {
  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "string" && value.length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";

    if (!query) {
      return NextResponse.json([]);
    }

    const supabase = await createServerSupabaseClient();
    const tenantId = await requireTenantId();
    const merchantId = await getMerchantId(supabase, tenantId);
    const isPhoneLastFour = /^\d{4}$/.test(query);

    let search = supabase
      .from("offer_claims")
      .select(
        `
          claim_id,
          claim_code,
          claimed_at,
          status,
          phone_last_four,
          creators:creator_id (
            handle,
            instagram_handle
          ),
          hero_offer:hero_offer_id (
            type,
            value_text,
            value_numeric
          ),
          campaign:campaign_id (
            title
          )
        `,
      )
      .eq("merchant_id", merchantId)
      .eq("status", "claimed")
      .order("claimed_at", { ascending: false })
      .limit(20);

    search = isPhoneLastFour
      ? search.eq("phone_last_four", query)
      : search.eq("claim_code", query);

    const { data, error } = await search;

    if (error) {
      throw new ApiError(500, error.message);
    }

    const results = ((data ?? []) as SearchRow[]).map((row) => {
      const creator = pickOne(row.creators);
      const heroOffer = pickOne(row.hero_offer);
      const campaign = pickOne(row.campaign);
      const creatorHandle = creator?.instagram_handle ?? creator?.handle ?? "";

      return {
        claim_id: row.claim_id,
        claim_code: row.claim_code,
        creator: {
          handle: creatorHandle,
          name: creator?.handle ?? creatorHandle ?? null,
        },
        hero_offer: {
          type: heroOffer?.type ?? null,
          value_text: heroOffer?.value_text ?? null,
          value_numeric: normalizeOfferValue(heroOffer?.value_numeric),
        },
        campaign: {
          title: campaign?.title ?? null,
        },
        claimed_at: row.claimed_at,
        status: row.status,
        phone_last_four: row.phone_last_four,
      };
    });

    return NextResponse.json(results);
  } catch (error) {
    return getErrorResponse(error);
  }
}
