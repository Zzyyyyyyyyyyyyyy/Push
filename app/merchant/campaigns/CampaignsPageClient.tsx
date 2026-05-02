'use client';

import Link from 'next/link';
import { PageHeader } from '@/components/merchant/shared';
import type { Campaign } from '@/lib/data/types';
import { CampaignsListClient } from './CampaignsListClient';
import './campaigns.css';

interface CampaignsPageClientProps {
  initialCampaigns: Campaign[];
}

interface StatTileProps {
  label: string;
  value: string | number;
  variant: 'dark' | 'green' | 'blue';
  icon: 'campaigns' | 'spend' | 'reach';
}

function numberOrZero(value: number | null | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function formatUsd(cents: number | null | undefined): string {
  const dollars = Math.round(numberOrZero(cents) / 100);
  return `$${dollars.toLocaleString('en-US')}`;
}

function StatIcon({ icon }: { icon: StatTileProps['icon'] }) {
  if (icon === 'spend') {
    return (
      <svg aria-hidden="true" className="cm-stat-icon" viewBox="0 0 24 24">
        <path d="M12 3v18" />
        <path d="M17 7.5C16.2 5.9 14.5 5 12 5c-2.8 0-5 1.4-5 3.5 0 2.4 2.4 3.1 5 3.5 2.8.5 5 1.1 5 3.5S14.8 19 12 19c-2.7 0-4.6-.9-5.5-2.7" />
      </svg>
    );
  }

  if (icon === 'reach') {
    return (
      <svg aria-hidden="true" className="cm-stat-icon" viewBox="0 0 24 24">
        <path d="M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 20v-2a4 4 0 0 0-3-3.9" />
        <path d="M16 3.1a4 4 0 0 1 0 7.8" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" className="cm-stat-icon" viewBox="0 0 24 24">
      <path d="M4 5h16" />
      <path d="M4 12h16" />
      <path d="M4 19h16" />
      <path d="M8 3v4" />
      <path d="M16 10v4" />
      <path d="M12 17v4" />
    </svg>
  );
}

function StatTile({ label, value, variant, icon }: StatTileProps) {
  return (
    <article className={`cm-stat-tile cm-stat-tile--${variant}`}>
      <StatIcon icon={icon} />
      <p className="cm-stat-value">{value}</p>
      <p className="cm-stat-label">{label}</p>
    </article>
  );
}

export default function CampaignsPageClient({ initialCampaigns }: CampaignsPageClientProps) {
  const activeCampaigns = initialCampaigns.filter((campaign) => campaign.status === 'active').length;
  const mtdSpend = initialCampaigns.reduce(
    (sum, campaign) =>
      sum +
      Math.max(numberOrZero(campaign.budget_total) - numberOrZero(campaign.budget_remaining), 0),
    0,
  );
  const totalReach = initialCampaigns.reduce(
    (sum, campaign) => sum + numberOrZero(campaign.accepted_creators),
    0,
  );

  return (
    <div className="cm-page">
      <PageHeader
        eyebrow="CAMPAIGNS"
        title="Your Campaigns"
        subtitle="Manage active promotions, review pending launches, and close finished campaigns."
        action={
          <Link className="btn-primary" href="/merchant/campaigns/new">
            <svg aria-hidden="true" className="cm-cta-icon" viewBox="0 0 24 24">
              <path d="M12 5v14" />
              <path d="M5 12h14" />
            </svg>
            New Campaign
          </Link>
        }
      />

      <section className="cm-stat-grid" aria-label="Campaign KPIs">
        <StatTile label="Active Campaigns" value={activeCampaigns} variant="dark" icon="campaigns" />
        <StatTile label="MTD Spend" value={formatUsd(mtdSpend)} variant="green" icon="spend" />
        <StatTile
          label="Total Reach"
          value={numberOrZero(totalReach).toLocaleString('en-US')}
          variant="blue"
          icon="reach"
        />
      </section>

      <CampaignsListClient campaigns={initialCampaigns} />
    </div>
  );
}
