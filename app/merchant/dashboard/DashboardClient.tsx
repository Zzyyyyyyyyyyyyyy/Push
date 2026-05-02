'use client';

import { PageHeader } from '@/components/merchant/shared';
import { ActiveCampaigns } from './sections/ActiveCampaigns';
import { InboxCard } from './sections/InboxCard';
import { LocationCard } from './sections/LocationCard';
import { PerformanceSnapshot } from './sections/PerformanceSnapshot';
import { RecentApplications } from './sections/RecentApplications';
import type {
  Application,
  Campaign,
  InboxPreview,
  MerchantLocationPreview,
} from './types';
import './dashboard.css';

export type DashboardState = {
  campaigns: Campaign[];
  applications: Application[];
  mtdSpend: number;
  totalReach: number;
  inbox: InboxPreview[];
  locations: MerchantLocationPreview[];
};

interface DashboardClientProps {
  initialData: DashboardState;
}

export default function DashboardClient({ initialData }: DashboardClientProps) {
  return (
    <div className="db-dashboard">
      <PageHeader
        eyebrow="Operations"
        title="Dashboard"
        subtitle="Live snapshot of campaigns, applications, inbox, and locations."
      />
      <div className="db-grid">
        <PerformanceSnapshot
          campaigns={initialData.campaigns}
          applications={initialData.applications}
          mtdSpend={initialData.mtdSpend}
          totalReach={initialData.totalReach}
        />
        <ActiveCampaigns campaigns={initialData.campaigns} />
        <InboxCard conversations={initialData.inbox} />
        <LocationCard locations={initialData.locations} />
        <RecentApplications applications={initialData.applications} />
      </div>
    </div>
  );
}
