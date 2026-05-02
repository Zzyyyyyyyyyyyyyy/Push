import { api } from '@/lib/data/api-client';
import type { Campaign } from '@/lib/data/types';
import CampaignsPageClient from './CampaignsPageClient';
import { getMockCampaignList } from './mockMapper';

const USE_MOCK =
  typeof process !== 'undefined' && process.env.NEXT_PUBLIC_USE_MOCK === '1';

async function getCampaigns(): Promise<Campaign[]> {
  if (USE_MOCK) {
    return getMockCampaignList();
  }
  try {
    const result = await api.merchant.getCampaigns();
    return result.ok ? result.data : [];
  } catch {
    return [];
  }
}

export default async function CampaignsPage() {
  const initialCampaigns = await getCampaigns();

  return <CampaignsPageClient initialCampaigns={initialCampaigns} />;
}
