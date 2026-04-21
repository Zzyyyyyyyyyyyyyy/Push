import "server-only";

import { randomBytes } from "node:crypto";

import type { PosterType, QRCodeRecord } from "@/lib/attribution/mock-qr-codes-extended";

type SupabaseLike = {
  auth?: {
    getUser: () => Promise<{
      data: { user: { id: string } | null };
      error: { message: string } | null;
    }>;
  };
  from: (table: string) => any;
};

export type AttributionLocation = {
  id: string;
  name: string;
  address: string;
  city: string | null;
  state: string | null;
  zip: string | null;
  lat: number | null;
  lng: number | null;
  distance_meters: number | null;
};

type CampaignRow = {
  id: string;
  merchant_id: string;
  title: string;
  description: string | null;
  hero_offer_text: string | null;
  applicable_location_ids: string[] | null;
};

type CreatorRow = {
  id: string;
  name: string;
  instagram_handle: string | null;
  avatar_url?: string | null;
};

type MerchantRow = {
  id: string;
  business_name: string;
  address: string;
};

type QRRow = {
  id: string;
  short_code: string;
  campaign_id: string;
  creator_id: string | null;
  poster_type: PosterType;
  hero_message: string;
  sub_message: string;
  scan_url: string;
  scan_count: number;
  verified_customers: number;
  creator_name?: string | null;
  creator_handle?: string | null;
  disabled: boolean;
  created_at: string;
  last_active_at: string;
  attributed_revenue?: number;
};

type LocationRow = {
  id: string;
  merchant_id: string;
  name: string;
  address: string;
  city: string | null;
  state: string | null;
  zip: string | null;
  lat: number | null;
  lng: number | null;
};

export function buildShortCode() {
  return randomBytes(4).toString("base64url").slice(0, 8).toLowerCase();
}

export function buildRedemptionCode() {
  return randomBytes(4).toString("hex").toUpperCase();
}

function haversineMeters(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number,
) {
  const earthRadiusMeters = 6371000;
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const deltaLat = toRadians(endLat - startLat);
  const deltaLng = toRadians(endLng - startLng);
  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(toRadians(startLat)) *
      Math.cos(toRadians(endLat)) *
      Math.sin(deltaLng / 2) *
      Math.sin(deltaLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusMeters * c;
}

function toQrCodeRecord(
  row: QRRow,
  campaignName: string,
  creator?: CreatorRow | null,
): QRCodeRecord {
  return {
    id: row.id,
    campaign_id: row.campaign_id,
    campaign_name: campaignName,
    creator_id: row.creator_id ?? "",
    creator_name: creator?.name ?? row.creator_name ?? "Unknown creator",
    creator_handle:
      creator?.instagram_handle ?? row.creator_handle ?? "",
    poster_type: row.poster_type,
    hero_message: row.hero_message,
    sub_message: row.sub_message,
    scan_url: row.scan_url,
    scan_count: row.scan_count,
    conversion_count: row.verified_customers,
    verified_customers: row.verified_customers,
    attributed_revenue: row.attributed_revenue ?? 0,
    created_at: row.created_at,
    last_active_at: row.last_active_at,
    disabled: row.disabled,
  };
}

export async function getCurrentMerchantId(supabase: SupabaseLike) {
  if (!supabase.auth?.getUser) {
    throw new Error("Authenticated Supabase client required.");
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw new Error(`Failed to load current user: ${error.message}`);
  }
  if (!user) {
    throw new Error("Authentication required.");
  }

  const { data, error: merchantError } = await supabase
    .from("merchants")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (merchantError) {
    throw new Error(`Failed to load merchant: ${merchantError.message}`);
  }

  return data.id as string;
}

async function getCampaignMap(supabase: SupabaseLike, campaignIds: string[]) {
  if (campaignIds.length === 0) {
    return new Map<string, CampaignRow>();
  }

  const { data, error } = await supabase
    .from("campaigns")
    .select("id, merchant_id, title, description, hero_offer_text, applicable_location_ids")
    .in("id", campaignIds);

  if (error) {
    throw new Error(`Failed to load campaigns: ${error.message}`);
  }

  return new Map<string, CampaignRow>(
    ((data ?? []) as CampaignRow[]).map((campaign) => [campaign.id, campaign]),
  );
}

async function getLocationsByIds(
  supabase: SupabaseLike,
  locationIds: string[],
  merchantId?: string,
) {
  let query = supabase
    .from("locations")
    .select("id, merchant_id, name, address, city, state, zip, lat, lng");

  if (locationIds.length > 0) {
    query = query.in("id", locationIds);
  } else if (merchantId) {
    query = query.eq("merchant_id", merchantId);
  } else {
    return [] as LocationRow[];
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to load locations: ${error.message}`);
  }

  return (data ?? []) as LocationRow[];
}

export function withDistance(
  locations: LocationRow[],
  coords?: { lat?: number | null; lng?: number | null } | null,
) {
  const canMeasure =
    typeof coords?.lat === "number" && typeof coords?.lng === "number";

  return locations
    .map<AttributionLocation>((location) => ({
      ...location,
      distance_meters:
        canMeasure &&
        typeof location.lat === "number" &&
        typeof location.lng === "number"
          ? Math.round(
              haversineMeters(coords.lat as number, coords.lng as number, location.lat, location.lng),
            )
          : null,
    }))
    .sort((left, right) => {
      if (left.distance_meters === null) return 1;
      if (right.distance_meters === null) return -1;
      return left.distance_meters - right.distance_meters;
    });
}

export async function listMerchantQrCodes(
  supabase: SupabaseLike,
  filters: { campaignId?: string | null; posterType?: string | null; status?: string | null },
) {
  const merchantId = await getCurrentMerchantId(supabase);

  const { data: campaigns, error: campaignError } = await supabase
    .from("campaigns")
    .select("id, title")
    .eq("merchant_id", merchantId);

  if (campaignError) {
    throw new Error(`Failed to load merchant campaigns: ${campaignError.message}`);
  }

  const campaignRows = (campaigns ?? []) as { id: string; title: string }[];
  const campaignIds = campaignRows.map((campaign) => campaign.id);
  if (campaignIds.length === 0) {
    return [];
  }

  let query = supabase
    .from("qr_codes")
    .select(
      "id, short_code, campaign_id, creator_id, poster_type, hero_message, sub_message, scan_url, scan_count, verified_customers, attributed_revenue, disabled, created_at, last_active_at",
    )
    .in("campaign_id", campaignIds);

  if (filters.campaignId) {
    query = query.eq("campaign_id", filters.campaignId);
  }
  if (filters.posterType) {
    query = query.eq("poster_type", filters.posterType);
  }
  if (filters.status === "active") {
    query = query.eq("disabled", false);
  }
  if (filters.status === "disabled") {
    query = query.eq("disabled", true);
  }

  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) {
    throw new Error(`Failed to load QR codes: ${error.message}`);
  }

  const campaignTitleMap = new Map<string, string>(
    campaignRows.map((campaign) => [campaign.id, campaign.title]),
  );

  const qrRows = (data ?? []) as QRRow[];
  const creatorIds = [
    ...new Set(
      qrRows
        .map((row) => row.creator_id)
        .filter((value): value is string => typeof value === "string" && value.length > 0),
    ),
  ];

  const creatorMap = new Map<string, CreatorRow>();
  if (creatorIds.length > 0) {
    const { data: creators, error: creatorError } = await supabase
      .from("creators")
      .select("id, name, instagram_handle, avatar_url")
      .in("id", creatorIds);

    if (creatorError) {
      throw new Error(`Failed to load creators: ${creatorError.message}`);
    }

    for (const creator of (creators ?? []) as CreatorRow[]) {
      creatorMap.set(creator.id, creator);
    }
  }

  return qrRows.map<QRCodeRecord>((row) =>
    toQrCodeRecord(
      row,
      campaignTitleMap.get(row.campaign_id) ?? "Campaign",
      row.creator_id ? creatorMap.get(row.creator_id) ?? null : null,
    ),
  );
}

export async function getMerchantQrCodeDetail(supabase: SupabaseLike, id: string) {
  const merchantId = await getCurrentMerchantId(supabase);

  const { data: qr, error } = await supabase
    .from("qr_codes")
    .select(
      "id, short_code, campaign_id, creator_id, poster_type, hero_message, sub_message, scan_url, scan_count, verified_customers, disabled, created_at, last_active_at, attributed_revenue",
    )
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw new Error(`Failed to load QR code: ${error.message}`);
  }

  const { data: campaign, error: campaignError } = await supabase
    .from("campaigns")
    .select("id, merchant_id, title, description, hero_offer_text, applicable_location_ids")
    .eq("id", (qr as QRRow).campaign_id)
    .eq("merchant_id", merchantId)
    .single();

  if (campaignError) {
    if (campaignError.code === "PGRST116") return null;
    throw new Error(`Failed to load campaign: ${campaignError.message}`);
  }

  const campaignRow = campaign as CampaignRow;
  const locations = withDistance(
    await getLocationsByIds(
      supabase,
      campaignRow.applicable_location_ids ?? [],
      campaignRow.merchant_id,
    ),
  );

  return {
    qr: toQrCodeRecord(qr as QRRow, campaignRow.title, null),
    campaign: campaignRow,
    applicable_locations: locations,
  };
}

export async function getPublicQrContext(
  supabase: SupabaseLike,
  shortCode: string,
  coords?: { lat?: number | null; lng?: number | null } | null,
) {
  const { data: qr, error } = await supabase
    .from("qr_codes")
    .select(
      "id, short_code, campaign_id, creator_id, poster_type, hero_message, sub_message, scan_url, scan_count, verified_customers, disabled, created_at, last_active_at, attributed_revenue",
    )
    .eq("short_code", shortCode)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw new Error(`Failed to load QR code by short code: ${error.message}`);
  }

  const qrRow = qr as QRRow;
  const campaignMap = await getCampaignMap(supabase, [qrRow.campaign_id]);
  const campaign = campaignMap.get(qrRow.campaign_id);
  if (!campaign) {
    throw new Error(`Campaign ${qrRow.campaign_id} not found for QR code ${qrRow.id}.`);
  }

  const { data: merchant, error: merchantError } = await supabase
    .from("merchants")
    .select("id, business_name, address")
    .eq("id", campaign.merchant_id)
    .single();

  if (merchantError) {
    throw new Error(`Failed to load merchant: ${merchantError.message}`);
  }

  let creator: CreatorRow | null = null;
  if (qrRow.creator_id) {
    const { data: creatorRow, error: creatorError } = await supabase
      .from("creators")
      .select("id, name, instagram_handle, avatar_url")
      .eq("id", qrRow.creator_id)
      .single();

    if (creatorError && creatorError.code !== "PGRST116") {
      throw new Error(`Failed to load creator: ${creatorError.message}`);
    }
    creator = (creatorRow ?? null) as CreatorRow | null;
  }

  const locations = withDistance(
    await getLocationsByIds(
      supabase,
      campaign.applicable_location_ids ?? [],
      campaign.merchant_id,
    ),
    coords,
  );

  return {
    qr: qrRow,
    campaign,
    merchant: merchant as MerchantRow,
    creator,
    applicable_locations: locations,
  };
}
