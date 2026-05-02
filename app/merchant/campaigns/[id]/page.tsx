import { cookies } from 'next/headers';
import type { AttributionSummary } from '@/lib/data/api-client';
import type { Campaign } from '@/lib/data/types';
import CampaignDetailPageClient, { type CampaignDetailPageData } from './CampaignDetailPageClient';
import { getCampaignById } from '../mock';
import {
  attributionFallback,
  campaignRecordToCampaign,
  synthesizeAttributionSummary,
} from '../mockMapper';

const USE_MOCK =
  typeof process !== 'undefined' && process.env.NEXT_PUBLIC_USE_MOCK === '1';

interface CampaignDetailPageProps {
  params: Promise<{ id: string }>;
}

type FetchResult<T> = {
  status: number;
  data: T | null;
};

function getBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return `http://localhost:${process.env.PORT ?? '3931'}`;
}

async function fetchMerchantJson<T>(path: string): Promise<FetchResult<T>> {
  const cookieHeader = (await cookies()).toString();
  const response = await fetch(`${getBaseUrl()}${path}`, {
    cache: 'no-store',
    headers: cookieHeader ? { cookie: cookieHeader } : undefined,
  });

  if (!response.ok) {
    return { status: response.status, data: null };
  }

  return {
    status: response.status,
    data: (await response.json()) as T,
  };
}

function getMockCampaignDetailPageData(id: string): CampaignDetailPageData {
  const record = getCampaignById(id);
  if (!record) {
    return { campaign: null, summary: attributionFallback() };
  }
  return {
    campaign: campaignRecordToCampaign(record),
    summary: synthesizeAttributionSummary(record),
  };
}

async function getCampaignDetailPageData(id: string): Promise<CampaignDetailPageData> {
  if (USE_MOCK) {
    return getMockCampaignDetailPageData(id);
  }

  const [campaignResult, attributionResult] = await Promise.all([
    fetchMerchantJson<Campaign>(`/api/merchant/campaigns/${id}`),
    fetchMerchantJson<AttributionSummary>(`/api/merchant/attribution/summary?campaignId=${id}`),
  ]);

  if (campaignResult.status === 404 || !campaignResult.data) {
    return {
      campaign: null,
      summary: attributionFallback(),
    };
  }

  return {
    campaign: campaignResult.data,
    summary: attributionResult.data ?? attributionFallback(),
  };
}

export default async function CampaignDetailPage({ params }: CampaignDetailPageProps) {
  const { id } = await params;
  const initialData = await getCampaignDetailPageData(id);

  return <CampaignDetailPageClient initialData={initialData} />;
}
