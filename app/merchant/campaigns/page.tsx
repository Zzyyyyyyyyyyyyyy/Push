import Link from 'next/link';
import { KPICard, PageHeader } from '@/components/merchant/shared';
import { CampaignsListClient } from './CampaignsListClient';
import { MOCK_CAMPAIGNS } from './mock';
import './campaigns.css';

function formatCurrency(value: number): string {
  return `$${value.toLocaleString()}`;
}

export default function CampaignsPage() {
  const activeCampaigns = MOCK_CAMPAIGNS.filter((campaign) => campaign.status === 'active').length;
  const mtdSpend = MOCK_CAMPAIGNS.reduce((sum, campaign) => sum + campaign.budgetUsed, 0);
  const totalReach = MOCK_CAMPAIGNS.reduce((sum, campaign) => sum + campaign.totalReach, 0);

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

      <CampaignsListClient campaigns={MOCK_CAMPAIGNS} />
    </div>
  );
}
