import type { AttributionSummary } from '@/lib/data/api-client';
import { CampaignStatus, type Campaign } from '@/lib/data/types';
import { MOCK_CAMPAIGNS, type CampaignRecord } from './mock';

export const DEMO_MERCHANT_ID = 'demo-merchant-001';

export const RECORD_STATUS_TO_ENUM: Record<CampaignRecord['status'], CampaignStatus> = {
  active: CampaignStatus.Active,
  paused: CampaignStatus.Paused,
  draft: CampaignStatus.Draft,
  closed: CampaignStatus.Completed,
};

export function humanizeLocationId(locationId: string): string {
  return locationId
    .replace(/^loc-/, '')
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

const dollarsToCents = (dollars: number): number => Math.round(dollars * 100);

export function campaignRecordToCampaign(record: CampaignRecord): Campaign {
  const acceptedCreators = record.creators.length;
  return {
    id: record.id,
    merchant_id: DEMO_MERCHANT_ID,
    tenant_id: record.tenant_id,
    title: record.title,
    description: record.brief,
    location: record.city,
    lat: 0,
    lng: 0,
    budget_total: dollarsToCents(record.budgetTotal),
    budget_remaining: dollarsToCents(Math.max(record.budgetTotal - record.budgetUsed, 0)),
    reward_per_visit: dollarsToCents(record.payoutPerConversion),
    max_creators: Math.max(acceptedCreators, 12),
    accepted_creators: acceptedCreators,
    status: RECORD_STATUS_TO_ENUM[record.status],
    applicable_location_ids: record.applicable_location_ids,
    hero_offer: record.hero_offer,
    start_date: record.createdAt,
    end_date: record.closeDate,
    image_url: record.imageUrl,
    tags: [],
    created_at: record.createdAt,
  };
}

export function campaignRecordsToCampaigns(records: CampaignRecord[]): Campaign[] {
  return records.map(campaignRecordToCampaign);
}

export function getMockCampaignList(): Campaign[] {
  return campaignRecordsToCampaigns(MOCK_CAMPAIGNS);
}

export function attributionFallback(): AttributionSummary {
  return {
    scans: 0,
    verified_customers: 0,
    revenue_attributed: 0,
    roi: 0,
    fraud_flags: 0,
    by_creator: [],
    by_location: [],
    by_day: [],
  };
}

export function synthesizeAttributionSummary(record: CampaignRecord): AttributionSummary {
  const safePayout = Math.max(record.payoutPerConversion, 1);
  const totalROIWeight = record.creators.reduce((sum, creator) => sum + creator.roi, 0) || 1;
  const totalVerified = Math.max(0, Math.round(record.budgetUsed / safePayout));
  const totalScans = totalVerified > 0 ? Math.round(totalVerified / 0.62) : 0;
  const totalRevenueDollars = record.budgetUsed * 1.85;

  const by_creator = record.creators.map((creator) => {
    const share = creator.roi / totalROIWeight;
    const verified = Math.max(0, Math.round(totalVerified * share));
    const scans = Math.max(verified, Math.round(totalScans * share));
    const revenue = dollarsToCents(verified * safePayout * creator.roi);
    return { creator_id: creator.name, scans, verified, revenue, roi: creator.roi };
  });

  const locationCount = Math.max(record.applicable_location_ids.length, 1);
  const by_location = record.applicable_location_ids.map((locationId) => {
    const share = 1 / locationCount;
    return {
      location_id: humanizeLocationId(locationId),
      scans: Math.max(0, Math.round(totalScans * share)),
      verified: Math.max(0, Math.round(totalVerified * share)),
      revenue: dollarsToCents(totalRevenueDollars * share),
    };
  });

  const startMs = Date.parse(record.createdAt);
  const dayMs = 24 * 60 * 60 * 1000;
  const daysToShow = 7;
  const by_day: AttributionSummary['by_day'] = [];
  if (Number.isFinite(startMs)) {
    for (let i = 0; i < daysToShow; i += 1) {
      const date = new Date(startMs + i * dayMs);
      const factor = 0.55 + Math.sin(i * 1.1) * 0.25 + i * 0.04;
      by_day.push({
        date: date.toISOString().slice(0, 10),
        scans: Math.max(0, Math.round((totalScans / daysToShow) * factor)),
        verified: Math.max(0, Math.round((totalVerified / daysToShow) * factor)),
      });
    }
  }

  const avgRoi = record.creators.length > 0
    ? record.creators.reduce((sum, creator) => sum + creator.roi, 0) / record.creators.length
    : 0;

  return {
    scans: totalScans,
    verified_customers: totalVerified,
    revenue_attributed: dollarsToCents(totalRevenueDollars),
    roi: avgRoi,
    fraud_flags: totalScans > 0 ? Math.max(2, Math.round(totalScans * 0.025)) : 0,
    by_creator,
    by_location,
    by_day,
  };
}
