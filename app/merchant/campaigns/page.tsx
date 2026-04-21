import Link from 'next/link';
import { KPICard, PageHeader } from '@/components/merchant/shared';
import { api } from '@/lib/data/api-client';
import { CampaignStatus, type Campaign } from '@/lib/data/types';
import { CampaignsListClient } from './CampaignsListClient';
import type { CampaignRecord } from './mock';
import './campaigns.css';

function formatCurrency(value: number): string {
  return `$${value.toLocaleString()}`;
}

function mapCampaignStatus(status: Campaign['status']): CampaignRecord['status'] {
  if (status === CampaignStatus.Completed || status === CampaignStatus.Cancelled) {
    return 'closed';
  }

  return status;
}

function mapCampaign(campaign: Campaign): CampaignRecord {
  const budgetTotal = Math.max(campaign.budget_total, 0);
  const budgetUsed = Math.max(campaign.budget_total - campaign.budget_remaining, 0);

  return {
    id: campaign.id,
    title: campaign.title,
    tenant_id: campaign.tenant_id,
    merchantVertical: 'MERCHANT CAMPAIGN',
    city: 'New York',
    status: mapCampaignStatus(campaign.status),
    createdAt: (campaign.created_at ?? '').slice(0, 10),
    closeDate: (campaign.end_date ?? '').slice(0, 10),
    imageUrl: campaign.image_url,
    budgetTotal,
    budgetUsed,
    totalReach: 0,
    applicants: campaign.accepted_creators,
    brief: campaign.description,
    targetAudience: '',
    schedule: '',
    payoutPerConversion: campaign.reward_per_visit,
    conversionCap: campaign.max_creators,
    attributionWindowDays: 14,
    applicable_location_ids: campaign.applicable_location_ids,
    hero_offer: campaign.hero_offer,
    creators: [],
    timeline: [],
  };
}

export default async function CampaignsPage() {
  const res = await api.merchant.getCampaigns();
  const campaigns = res.ok ? res.data.map(mapCampaign) : [];
  const activeCampaigns = campaigns.filter((campaign) => campaign.status === 'active').length;
  const mtdSpend = campaigns.reduce((sum, campaign) => sum + campaign.budgetUsed, 0);
  const totalReach = campaigns.reduce((sum, campaign) => sum + campaign.totalReach, 0);

  return (
    <div className="cl-page">
      <PageHeader
        eyebrow="CAMPAIGNS"
        title="Your Campaigns"
        subtitle="Manage active promotions, review pending launches, and close finished campaigns."
        action={
          <Link className="btn-primary text" href="/merchant/campaigns/new">
            New Campaign
          </Link>
        }
      />

      <section className="cl-kpi-row" aria-label="Campaign KPIs">
        <KPICard label="Active Campaigns" value={activeCampaigns} />
        <KPICard label="MTD Spend" value={formatCurrency(mtdSpend)} />
        <KPICard label="Total Reach" value={totalReach.toLocaleString()} />
      </section>

      <CampaignsListClient campaigns={campaigns} />
    </div>
  );
}
