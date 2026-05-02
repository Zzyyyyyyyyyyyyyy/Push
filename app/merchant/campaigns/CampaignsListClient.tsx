'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { EmptyState, FilterTabs } from '@/components/merchant/shared';
import { CampaignStatus, type Campaign } from '@/lib/data/types';

interface CampaignsListClientProps {
  campaigns: Campaign[];
}

const TAB_ORDER = ['all', 'active', 'paused', 'draft', 'closed'] as const;
type TabValue = (typeof TAB_ORDER)[number];
type CardStatus = 'active' | 'paused' | 'draft' | 'closed';

const STATUS_LABEL: Record<CardStatus, string> = {
  active: 'Active',
  paused: 'Paused',
  draft: 'Draft',
  closed: 'Closed',
};

function numberOrZero(value: number | null | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function formatUsd(cents: number): string {
  return `$${Math.round(cents / 100).toLocaleString('en-US')}`;
}

function getCardStatus(status: Campaign['status']): CardStatus {
  if (status === CampaignStatus.Completed || status === CampaignStatus.Cancelled) {
    return 'closed';
  }
  return status;
}

function matchesTab(campaign: Campaign, tab: TabValue): boolean {
  if (tab === 'all') return true;
  return getCardStatus(campaign.status) === tab;
}

function daysLeft(endDate: string): { value: string; eyebrow: string } {
  const end = new Date(endDate).getTime();
  if (Number.isNaN(end)) {
    return { value: '—', eyebrow: 'DEADLINE' };
  }
  const now = Date.now();
  const diff = end - now;
  if (diff <= 0) {
    return { value: 'Ended', eyebrow: 'DEADLINE' };
  }
  const days = Math.ceil(diff / (24 * 60 * 60 * 1000));
  return { value: `${days}d`, eyebrow: 'DAYS LEFT' };
}

function categoryFromTags(tags: string[] | undefined): string | null {
  if (!tags || tags.length === 0) return null;
  const tag = tags[0];
  if (!tag) return null;
  return tag.charAt(0).toUpperCase() + tag.slice(1);
}

function imageInitial(title: string): string {
  return title.trim().charAt(0).toUpperCase() || 'C';
}

export function CampaignsListClient({ campaigns }: CampaignsListClientProps) {
  const [activeTab, setActiveTab] = useState<TabValue>('all');

  const tabCounts = useMemo(() => {
    return TAB_ORDER.reduce<Record<TabValue, number>>(
      (acc, tab) => {
        acc[tab] = campaigns.filter((campaign) => matchesTab(campaign, tab)).length;
        return acc;
      },
      { all: 0, active: 0, paused: 0, draft: 0, closed: 0 },
    );
  }, [campaigns]);

  const filtered = useMemo(
    () => campaigns.filter((campaign) => matchesTab(campaign, activeTab)),
    [activeTab, campaigns],
  );

  return (
    <section className="cm-list-section">
      <FilterTabs
        tabs={TAB_ORDER.map((tab) => ({
          value: tab,
          label: tab.toUpperCase(),
          count: tabCounts[tab],
        }))}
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
        <div className="cm-card-grid">
          {filtered.map((campaign) => {
            const cardStatus = getCardStatus(campaign.status);
            const reward = numberOrZero(campaign.reward_per_visit);
            const accepted = numberOrZero(campaign.accepted_creators);
            const max = numberOrZero(campaign.max_creators);
            const deadline = daysLeft(campaign.end_date);
            const category = categoryFromTags(campaign.tags);
            const cardClass = ['cm-card', `cm-card--${cardStatus}`].join(' ');

            return (
              <Link className={cardClass} href={`/merchant/campaigns/${campaign.id}`} key={campaign.id}>
                <header className="cm-card-head">
                  <div className="cm-card-thumb" aria-hidden="true">
                    {campaign.image_url ? (
                      <img src={campaign.image_url} alt="" loading="lazy" decoding="async" />
                    ) : (
                      <span>{imageInitial(campaign.title)}</span>
                    )}
                  </div>

                  <div className="cm-card-identity">
                    <h2 className="cm-card-title">{campaign.title}</h2>
                    {category ? <p className="cm-card-eyebrow">{category}</p> : null}
                  </div>

                  <span className={`cm-card-pill cm-card-pill--${cardStatus}`}>
                    {STATUS_LABEL[cardStatus]}
                  </span>
                </header>

                <p className="cm-card-desc">{campaign.description || campaign.location || '—'}</p>

                <div className="cm-card-stats">
                  <div className="cm-card-stat">
                    <span className="cm-card-stat-eyebrow">Reward</span>
                    <span className="cm-card-stat-num">{reward > 0 ? formatUsd(reward) : '—'}</span>
                  </div>
                  <div className="cm-card-stat">
                    <span className="cm-card-stat-eyebrow">Spots</span>
                    <span className="cm-card-stat-num">
                      {accepted}/{max}
                    </span>
                  </div>
                  <div className="cm-card-stat">
                    <span className="cm-card-stat-eyebrow">{deadline.eyebrow}</span>
                    <span className="cm-card-stat-num">{deadline.value}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
