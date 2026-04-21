export type AttributionSummary = {
  scans: number;
  verified_customers: number;
  revenue_attributed: number;
  roi: number;
  fraud_flags: number;
  by_creator: {
    creator_id: string;
    scans: number;
    verified: number;
    revenue: number;
    roi: number;
  }[];
  by_location: {
    location_id: string;
    scans: number;
    verified: number;
    revenue: number;
  }[];
  by_day: {
    date: string;
    scans: number;
    verified: number;
  }[];
};

type AnalyticsFilterInput = {
  campaignId?: string;
  creatorId?: string;
  locationId?: string;
  from?: Date;
  to?: Date;
};

type CampaignRow = {
  id?: string;
  title?: string | null;
  merchant_id?: string | null;
};

type ScanRow = {
  id?: string;
  scan_id?: string;
  creator_id?: string | null;
  campaign_id?: string | null;
  matched_location_id?: string | null;
  created_at?: string | null;
  scanned_at?: string | null;
  campaigns?: CampaignRow | CampaignRow[] | null;
};

type VerificationRow = {
  id?: string;
  scan_id?: string | null;
  decision?: string | null;
  revenue_attributed_cents?: number | string | null;
  revenue_cents?: number | string | null;
  verified_customer?: boolean | null;
  is_verified?: boolean | null;
  created_at?: string | null;
};

type CreatorRow = {
  id: string;
  name?: string | null;
};

type LocationRow = {
  id: string;
  name?: string | null;
};

function toIso(input: Date): string {
  return input.toISOString();
}

function toDateKey(value: string | null | undefined): string {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime()) ? new Date().toISOString().slice(0, 10) : date.toISOString().slice(0, 10);
}

function toCampaignRow(input: ScanRow["campaigns"]): CampaignRow | null {
  if (Array.isArray(input)) {
    return input[0] ?? null;
  }
  return input ?? null;
}

function toNumber(value: number | string | null | undefined): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function roundRoi(revenue: number, verifiedCustomers: number): number {
  return Number((revenue / Math.max(verifiedCustomers * 1200, 1)).toFixed(2));
}

function isVerified(row: VerificationRow | undefined): boolean {
  if (!row) return false;
  return row.verified_customer === true || row.is_verified === true || row.decision === "approved" || row.decision === "auto_approved";
}

function isFraudFlag(row: VerificationRow | undefined): boolean {
  if (!row?.decision) return false;
  return row.decision === "manual_review" || row.decision === "auto_rejected";
}

async function fetchScans(
  supabase: any,
  tenantId: string,
  filters: AnalyticsFilterInput,
): Promise<ScanRow[]> {
  const from = filters.from ?? new Date(Date.now() - 30 * 86400000);
  const to = filters.to ?? new Date();

  let query = supabase
    .from("qr_scans")
    .select("id, scan_id, creator_id, campaign_id, matched_location_id, created_at, scanned_at, campaigns!left(id, title, merchant_id)")
    .gte("scanned_at", toIso(from))
    .lte("scanned_at", toIso(to));

  if (filters.campaignId) {
    query = query.eq("campaign_id", filters.campaignId);
  }

  if (filters.creatorId) {
    query = query.eq("creator_id", filters.creatorId);
  }

  if (filters.locationId) {
    query = query.eq("matched_location_id", filters.locationId);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).filter((row: ScanRow) => {
    const campaign = toCampaignRow(row.campaigns);
    return campaign?.merchant_id === tenantId;
  });
}

async function fetchVerifications(
  supabase: any,
  scanIds: string[],
): Promise<Map<string, VerificationRow>> {
  const map = new Map<string, VerificationRow>();

  if (scanIds.length === 0) {
    return map;
  }

  const { data, error } = await supabase
    .from("ai_verifications")
    .select("id, scan_id, decision, revenue_attributed_cents, revenue_cents, verified_customer, is_verified, created_at")
    .in("scan_id", scanIds);

  if (error) {
    return map;
  }

  for (const row of (data ?? []) as VerificationRow[]) {
    if (row.scan_id) {
      map.set(row.scan_id, row);
    }
  }

  return map;
}

async function fetchCreatorNames(
  supabase: any,
  creatorIds: string[],
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  if (creatorIds.length === 0) return result;

  const { data } = await supabase
    .from("creators")
    .select("id, name")
    .in("id", creatorIds);

  for (const row of (data ?? []) as CreatorRow[]) {
    result.set(row.id, row.name ?? row.id);
  }

  return result;
}

async function fetchLocationNames(
  supabase: any,
  locationIds: string[],
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  if (locationIds.length === 0) return result;

  const { data } = await supabase
    .from("locations")
    .select("id, name")
    .in("id", locationIds);

  for (const row of (data ?? []) as LocationRow[]) {
    result.set(row.id, row.name ?? row.id);
  }

  return result;
}

function buildSummaryRows(
  scans: ScanRow[],
  verifications: Map<string, VerificationRow>,
): AttributionSummary {
  const byCreator = new Map<string, { creator_id: string; scans: number; verified: number; revenue: number; roi: number }>();
  const byLocation = new Map<string, { location_id: string; scans: number; verified: number; revenue: number }>();
  const byDay = new Map<string, { date: string; scans: number; verified: number }>();

  let verifiedCustomers = 0;
  let revenueAttributed = 0;
  let fraudFlags = 0;

  for (const scan of scans) {
    const scanId = scan.scan_id ?? scan.id ?? "";
    const verification = verifications.get(scanId);
    const verified = isVerified(verification);
    const revenue = toNumber(
      verification?.revenue_attributed_cents ?? verification?.revenue_cents,
    );
    const date = toDateKey(scan.scanned_at ?? scan.created_at);
    const creatorId = scan.creator_id ?? "unknown";
    const locationId = scan.matched_location_id ?? "unknown";

    if (verified) verifiedCustomers += 1;
    revenueAttributed += revenue;
    if (isFraudFlag(verification)) fraudFlags += 1;

    const creatorBucket =
      byCreator.get(creatorId) ??
      { creator_id: creatorId, scans: 0, verified: 0, revenue: 0, roi: 0 };
    creatorBucket.scans += 1;
    creatorBucket.verified += verified ? 1 : 0;
    creatorBucket.revenue += revenue;
    creatorBucket.roi = roundRoi(creatorBucket.revenue, creatorBucket.verified);
    byCreator.set(creatorId, creatorBucket);

    const locationBucket =
      byLocation.get(locationId) ??
      { location_id: locationId, scans: 0, verified: 0, revenue: 0 };
    locationBucket.scans += 1;
    locationBucket.verified += verified ? 1 : 0;
    locationBucket.revenue += revenue;
    byLocation.set(locationId, locationBucket);

    const dayBucket = byDay.get(date) ?? { date, scans: 0, verified: 0 };
    dayBucket.scans += 1;
    dayBucket.verified += verified ? 1 : 0;
    byDay.set(date, dayBucket);
  }

  return {
    scans: scans.length,
    verified_customers: verifiedCustomers,
    revenue_attributed: revenueAttributed,
    roi: roundRoi(revenueAttributed, verifiedCustomers),
    fraud_flags: fraudFlags,
    by_creator: Array.from(byCreator.values()).sort((a, b) => b.revenue - a.revenue),
    by_location: Array.from(byLocation.values()).sort((a, b) => b.verified - a.verified),
    by_day: Array.from(byDay.values()).sort((a, b) => a.date.localeCompare(b.date)),
  };
}

export async function getKpis(
  supabase: any,
  tenantId: string,
  periodDays: number,
): Promise<{
  total_scans: number;
  verified_customers: number;
  revenue_attributed: number;
  roi: number;
}> {
  const from = new Date(Date.now() - periodDays * 86400000);
  const summary = await getAttributionSummary(supabase, tenantId, { from, to: new Date() });

  return {
    total_scans: summary.scans,
    verified_customers: summary.verified_customers,
    revenue_attributed: summary.revenue_attributed,
    roi: summary.roi,
  };
}

export async function getTimeSeries(
  supabase: any,
  tenantId: string,
  from: Date,
  to: Date,
): Promise<{ date: string; scans: number; verified: number }[]> {
  const summary = await getAttributionSummary(supabase, tenantId, { from, to });
  return summary.by_day;
}

export async function getTopCampaigns(
  supabase: any,
  tenantId: string,
  from: Date,
  to: Date,
  limit = 5,
): Promise<
  {
    campaign_id: string;
    name: string;
    scans: number;
    verified: number;
    revenue: number;
  }[]
> {
  const scans = await fetchScans(supabase, tenantId, { from, to });
  const verifications = await fetchVerifications(
    supabase,
    scans.map((scan) => scan.scan_id ?? scan.id ?? "").filter(Boolean),
  );
  const buckets = new Map<
    string,
    {
      campaign_id: string;
      name: string;
      scans: number;
      verified: number;
      revenue: number;
    }
  >();

  for (const scan of scans) {
    const campaignId = scan.campaign_id ?? "unknown";
    const campaign = toCampaignRow(scan.campaigns);
    const verification = verifications.get(scan.scan_id ?? scan.id ?? "");
    const bucket =
      buckets.get(campaignId) ??
      {
        campaign_id: campaignId,
        name: campaign?.title ?? campaignId,
        scans: 0,
        verified: 0,
        revenue: 0,
      };

    bucket.scans += 1;
    bucket.verified += isVerified(verification) ? 1 : 0;
    bucket.revenue += toNumber(
      verification?.revenue_attributed_cents ?? verification?.revenue_cents,
    );
    buckets.set(campaignId, bucket);
  }

  return Array.from(buckets.values())
    .sort((a, b) => b.revenue - a.revenue || b.scans - a.scans)
    .slice(0, limit);
}

export async function getTopCreators(
  supabase: any,
  tenantId: string,
  from: Date,
  to: Date,
  limit = 5,
): Promise<
  {
    creator_id: string;
    name: string;
    scans: number;
    verified: number;
    revenue: number;
  }[]
> {
  const summary = await getAttributionSummary(supabase, tenantId, { from, to });
  const creatorIds = summary.by_creator.map((row) => row.creator_id).filter((id) => id !== "unknown");
  const names = await fetchCreatorNames(supabase, creatorIds);

  return summary.by_creator
    .map((row) => ({
      creator_id: row.creator_id,
      name: names.get(row.creator_id) ?? row.creator_id,
      scans: row.scans,
      verified: row.verified,
      revenue: row.revenue,
    }))
    .sort((a, b) => b.revenue - a.revenue || b.scans - a.scans)
    .slice(0, limit);
}

export async function getTopLocations(
  supabase: any,
  tenantId: string,
  from: Date,
  to: Date,
  limit = 5,
): Promise<
  {
    location_id: string;
    name: string;
    scans: number;
    verified: number;
  }[]
> {
  const summary = await getAttributionSummary(supabase, tenantId, { from, to });
  const locationIds = summary.by_location
    .map((row) => row.location_id)
    .filter((id) => id !== "unknown");
  const names = await fetchLocationNames(supabase, locationIds);

  return summary.by_location
    .map((row) => ({
      location_id: row.location_id,
      name: names.get(row.location_id) ?? row.location_id,
      scans: row.scans,
      verified: row.verified,
    }))
    .sort((a, b) => b.verified - a.verified || b.scans - a.scans)
    .slice(0, limit);
}

export async function getAttributionSummary(
  supabase: any,
  tenantId: string,
  filters: AnalyticsFilterInput,
): Promise<AttributionSummary> {
  const scans = await fetchScans(supabase, tenantId, filters);
  const scanIds = scans.map((scan) => scan.scan_id ?? scan.id ?? "").filter(Boolean);
  const verifications = await fetchVerifications(supabase, scanIds);
  return buildSummaryRows(scans, verifications);
}
