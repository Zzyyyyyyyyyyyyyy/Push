import { api, getAttributionSummary } from '@/lib/data/api-client';
import { CampaignStatus, type Campaign as MerchantCampaign } from '@/lib/data/types';
import type { MockApplication } from '@/lib/data/mock-applications';
import { getMockInboxConversations } from '@/lib/data/mock-inbox';
import { MOCK_LOCATIONS } from '@/lib/merchant/mock-locations';
import DashboardClient, { type DashboardState } from './DashboardClient';
import type {
  Application,
  Campaign,
  InboxPreview,
  MerchantLocationPreview,
} from './types';

function mapApplicationStatus(status: MockApplication['status']): Application['status'] {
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
    category: campaign.tags?.[0] ?? undefined,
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

function loadInbox(): InboxPreview[] {
  return getMockInboxConversations().map((conversation) => ({
    id: conversation.id,
    creatorName: conversation.creatorName,
    creatorHandle: conversation.creatorHandle,
    initials: conversation.initials,
    active: conversation.active,
    unreadCount: conversation.unreadCount,
    lastMessagePreview: conversation.lastMessagePreview,
    lastMessageAt: conversation.lastMessageAt,
  }));
}

function loadLocations(): MerchantLocationPreview[] {
  return MOCK_LOCATIONS.map((location) => ({
    id: location.id,
    name: location.name,
    neighborhood: location.neighborhood,
    lat: location.lat,
    lng: location.lng,
    status: location.status,
    scans_7d: location.scans_7d,
    primary_campaign_status: location.primary_campaign_status,
  }));
}

const INITIAL_STATE: DashboardState = {
  campaigns: [],
  applications: [],
  mtdSpend: 0,
  totalReach: 0,
  inbox: [],
  locations: [],
};

async function getDashboardData(): Promise<DashboardState> {
  const now = new Date();
  const from = new Date(now);
  from.setDate(from.getDate() - 30);

  try {
    const [campaignsResult, applicantsResult, summary] = await Promise.all([
      api.merchant.getCampaigns(),
      api.merchant.getApplicants({
        status: ['pending', 'shortlisted', 'accepted'],
        page: 1,
        limit: 50,
      }),
      getAttributionSummary({ from: from.toISOString(), to: now.toISOString() }),
    ]);

    return {
      campaigns: campaignsResult.ok ? mapCampaigns(campaignsResult.data) : [],
      applications: mapApplications(applicantsResult.data),
      mtdSpend: Number.isFinite(summary.revenue_attributed) ? summary.revenue_attributed : 0,
      totalReach: Number.isFinite(summary.scans) ? summary.scans : 0,
      inbox: loadInbox(),
      locations: loadLocations(),
    };
  } catch {
    return { ...INITIAL_STATE, inbox: loadInbox(), locations: loadLocations() };
  }
}

export default async function MerchantDashboardPage() {
  const initialData = await getDashboardData();

  return <DashboardClient initialData={initialData} />;
}
