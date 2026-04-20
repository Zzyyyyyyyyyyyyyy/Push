'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { EmptyState, FilterTabs, ProgressBar, StatusBadge } from '@/components/merchant/shared';
import type { CampaignRecord } from './mock';

interface CampaignsListClientProps {
  campaigns: CampaignRecord[];
}

const TAB_ORDER = ['all', 'active', 'paused', 'draft', 'closed'] as const;
type TabValue = (typeof TAB_ORDER)[number];

function formatCurrency(value: number): string {
  return `$${value.toLocaleString()}`;
}

export function CampaignsListClient({ campaigns }: CampaignsListClientProps) {
  const [activeTab, setActiveTab] = useState<TabValue>('all');

  const tabCounts = useMemo(() => {
    return TAB_ORDER.reduce<Record<TabValue, number>>(
      (acc, tab) => {
        acc[tab] = tab === 'all' ? campaigns.length : campaigns.filter((campaign) => campaign.status === tab).length;
        return acc;
      },
      { all: 0, active: 0, paused: 0, draft: 0, closed: 0 },
    );
  }, [campaigns]);

  const filtered = useMemo(() => {
    return activeTab === 'all' ? campaigns : campaigns.filter((campaign) => campaign.status === activeTab);
  }, [activeTab, campaigns]);

  return (
    <section className="cl-list-section">
      <FilterTabs
        tabs={TAB_ORDER.map((tab) => ({ value: tab, label: tab, count: tabCounts[tab] }))}
        value={activeTab}
        onChange={(value) => setActiveTab(value as TabValue)}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No campaigns yet"
          description="Create a campaign to start attracting creators, launch promotions, and track conversion performance in one place."
          ctaLabel="Create your first campaign"
          ctaHref="/merchant/campaigns/new"
        />
      ) : (
        <div className="cl-list">
          {filtered.map((campaign) => {
            const budgetRemaining = Math.max(campaign.budgetTotal - campaign.budgetUsed, 0);
            const budgetUsedPercent = campaign.budgetTotal > 0 ? (campaign.budgetUsed / campaign.budgetTotal) * 100 : 0;

            return (
              <Link className="cl-row" href={`/merchant/campaigns/${campaign.id}`} key={campaign.id}>
                {campaign.imageUrl ? (
                  <img alt={campaign.title} className="cl-row-image" src={campaign.imageUrl} />
                ) : (
                  <div className="cl-row-image cl-row-image--placeholder" aria-hidden="true" />
                )}

                <div className="cl-row-main">
                  <div className="cl-row-heading">
                    <h3 className="cl-row-title">{campaign.title}</h3>
                    <p className="cl-row-eyebrow">{campaign.merchantVertical}</p>
                  </div>

                  <div className="cl-row-meta">
                    <StatusBadge status={campaign.status} />
                    <ProgressBar value={budgetUsedPercent} max={100} color="primary" height={4} />
                  </div>
                </div>

                <div className="cl-row-stats">
                  <p className="cl-row-budget">{formatCurrency(budgetRemaining)}</p>
                  <p className="cl-row-statline">Applicants {campaign.applicants}</p>
                  <span className="cl-row-cta">View →</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
