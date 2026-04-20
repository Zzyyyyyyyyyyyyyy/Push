import Link from 'next/link';
import { PageHeader } from '@/components/merchant/shared';
import { DEMO_ANALYTICS, DEMO_APPLICATIONS, DEMO_CAMPAIGNS } from './mock-data';
import { ActiveCampaigns } from './sections/ActiveCampaigns';
import { KPIGrid } from './sections/KPIGrid';
import { RecentApplications } from './sections/RecentApplications';
import './dashboard.css';

function calculateTotalReach() {
  const followersByCreator = new Map<string, number>();

  for (const application of DEMO_APPLICATIONS) {
    if (!followersByCreator.has(application.creator_handle)) {
      followersByCreator.set(application.creator_handle, application.creator_followers);
    }
  }

  return [...followersByCreator.values()].reduce((sum, followers) => sum + followers, 0);
}

export default function MerchantDashboardPage() {
  const totalReach = calculateTotalReach();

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
        campaigns={DEMO_CAMPAIGNS}
        applications={DEMO_APPLICATIONS}
        mtdSpend={DEMO_ANALYTICS.total_spend}
        totalReach={totalReach}
      />

      <ActiveCampaigns campaigns={DEMO_CAMPAIGNS} />
      <RecentApplications applications={DEMO_APPLICATIONS} />
    </div>
  );
}
