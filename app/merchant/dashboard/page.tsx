import Link from 'next/link';
import { PageHeader } from '@/components/merchant/shared';
import { api, getAttributionSummary } from '@/lib/data/api-client';
import { CampaignStatus, type Campaign as MerchantCampaign } from '@/lib/data/types';
import type { MockApplication } from '@/lib/data/mock-applications';
import { ActiveCampaigns } from './sections/ActiveCampaigns';
import { KPIGrid } from './sections/KPIGrid';
import { RecentApplications } from './sections/RecentApplications';
import type { Application, Campaign } from './types';
import './dashboard.css';

function calculateTotalReach(applications: MockApplication[]) {
  const followersByCreator = new Map<string, number>();

  for (const application of applications) {
    if (!followersByCreator.has(application.creator.handle)) {
      followersByCreator.set(application.creator.handle, application.creator.followers);
    }
  }

  return [...followersByCreator.values()].reduce((sum, followers) => sum + followers, 0);
}

function mapApplicationStatus(
  status: MockApplication['status'],
): Application['status'] {
  if (status === 'accepted') return 'accepted';
  if (status === 'declined') return 'rejected';
  return 'pending';
}

function mapApplications(applications: MockApplication[]): Application[] {
  return applications.map((application) => ({
    id: application.id,
    campaign_id: application.campaignId,
    campaign_title: application.campaignName,
    creator_name: application.creator.name,
    creator_handle: application.creator.handle,
    creator_tier: application.creator.tier,
    creator_score: application.creator.pushScore,
    creator_avatar: application.creator.avatar,
    creator_followers: application.creator.followers,
    status: mapApplicationStatus(application.status),
    milestone: 'accepted',
    applied_at: application.appliedAt,
  }));
}

function mapCampaigns(campaigns: MerchantCampaign[]): Campaign[] {
  return campaigns.map((campaign) => ({
    id: campaign.id,
    merchant_id: campaign.merchant_id,
    title: campaign.title,
    description: campaign.description ?? '',
    payout: campaign.reward_per_visit,
    spots_total: campaign.max_creators,
    spots_remaining: Math.max(campaign.max_creators - campaign.accepted_creators, 0),
    deadline: campaign.end_date,
    status:
      campaign.status === CampaignStatus.Completed || campaign.status === CampaignStatus.Cancelled
        ? 'closed'
        : campaign.status,
    created_at: campaign.created_at,
    applications_count: campaign.accepted_creators,
    qr_scans: 0,
    attributed_revenue: 0,
  }));
}

export default async function MerchantDashboardPage() {
  const now = new Date();
  const from = new Date(now);
  from.setDate(from.getDate() - 30);

  const [campaignsResult, applicantsResult, summary] = await Promise.all([
    api.merchant.getCampaigns(),
    api.merchant.getApplicants({ page: 1, limit: 50 }),
    getAttributionSummary({ from: from.toISOString(), to: now.toISOString() }),
  ]);

  const campaigns = campaignsResult.ok ? mapCampaigns(campaignsResult.data) : [];
  const applications = mapApplications(applicantsResult.data);
  const totalReach = calculateTotalReach(applicantsResult.data);

  return (
    <div className="db-dashboard-page">
      <PageHeader
        eyebrow="OVERVIEW"
        title="Merchant Dashboard"
        subtitle="Your Push business at a glance."
        action={
          <Link href="/merchant/campaigns/new" className="db-primary-action">
            New Campaign
          </Link>
        }
      />

      <KPIGrid
        campaigns={campaigns}
        applications={applications}
        mtdSpend={summary.revenue_attributed}
        totalReach={totalReach}
      />

      <ActiveCampaigns campaigns={campaigns} />
      <RecentApplications applications={applications} />
    </div>
  );
}
