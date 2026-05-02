'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { EmptyState, PageHeader, ProgressBar, StatusBadge } from '@/components/merchant/shared';
import type { AttributionSummary } from '@/lib/data/api-client';
import { CampaignStatus, type Campaign } from '@/lib/data/types';
import { CampaignActions } from './CampaignActions';
import '../campaigns.css';

export interface CampaignDetailPageData {
  campaign: Campaign | null;
  summary: AttributionSummary;
}

interface CampaignDetailPageClientProps {
  initialData: CampaignDetailPageData;
}

const DETAIL_TABS = ['overview', 'creators', 'locations', 'timeline'] as const;
type DetailTab = (typeof DETAIL_TABS)[number];

const tabId = (tab: DetailTab) => `cd-tab-${tab}`;
const panelId = (tab: DetailTab) => `cd-panel-${tab}`;

function numberOrZero(value: number | null | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function formatUsd(value: number | null | undefined): string {
  return `$${numberOrZero(value).toLocaleString('en-US')}`;
}

function formatDate(value: string | null | undefined): string {
  if (!value) {
    return 'No deadline';
  }

  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getBadgeStatus(status: Campaign['status']): 'active' | 'paused' | 'draft' | 'closed' {
  if (status === CampaignStatus.Completed || status === CampaignStatus.Cancelled) {
    return 'closed';
  }

  return status;
}

function normalizeActionStatus(status: Campaign['status']): 'active' | 'paused' | 'draft' | 'closed' {
  return getBadgeStatus(status);
}

export default function CampaignDetailPageClient({
  initialData,
}: CampaignDetailPageClientProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const focusTabAt = (index: number) => {
    const target = tabRefs.current[index];
    if (target) {
      setActiveTab(DETAIL_TABS[index]);
      target.focus();
    }
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = DETAIL_TABS.length - 1;
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        focusTabAt(index === 0 ? last : index - 1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        focusTabAt(index === last ? 0 : index + 1);
        break;
      case 'Home':
        event.preventDefault();
        focusTabAt(0);
        break;
      case 'End':
        event.preventDefault();
        focusTabAt(last);
        break;
      default:
        break;
    }
  };

  if (!initialData.campaign) {
    return (
      <div className="cd-page">
        <PageHeader
          eyebrow="Campaign"
          title="Campaign detail"
          subtitle="Review campaign status, budget pacing, and creator attribution."
        />
        <EmptyState
          title="Campaign not found"
          description="The requested campaign could not be found for this merchant account."
          ctaLabel="Back to campaigns"
          ctaHref="/merchant/campaigns"
        />
      </div>
    );
  }

  const { campaign, summary } = initialData;
  const budgetTotal = numberOrZero(campaign.budget_total);
  const budgetRemaining = Math.max(numberOrZero(campaign.budget_remaining), 0);
  const budgetUsed = Math.max(budgetTotal - budgetRemaining, 0);
  const budgetUsedPercent = budgetTotal > 0 ? (budgetUsed / budgetTotal) * 100 : 0;
  const badgeStatus = getBadgeStatus(campaign.status);
  const topCreators = [...summary.by_creator].sort((left, right) => right.revenue - left.revenue);
  const topLocations = [...summary.by_location].sort((left, right) => right.revenue - left.revenue);
  const timeline = [...summary.by_day].sort((left, right) => left.date.localeCompare(right.date));

  return (
    <div className="cd-page">
      <div className="cd-layout">
        <div className="cd-left">
          <PageHeader
            eyebrow={campaign.id}
            title={campaign.title}
            subtitle={`${campaign.location} · Created ${formatDate(campaign.created_at)}`}
          />

          <section className="dashboard-kpi-grid cd-kpi-grid" aria-label="Campaign attribution KPIs">
            <article className="kpi-card">
              <p className="kpi-card__eyebrow">Scans</p>
              <p className="kpi-card__numeral">{numberOrZero(summary.scans).toLocaleString('en-US')}</p>
              <p className="kpi-card__delta kpi-card__delta--flat">
                {numberOrZero(summary.fraud_flags)} fraud flags
              </p>
            </article>
            <article className="kpi-card">
              <p className="kpi-card__eyebrow">Verified</p>
              <p className="kpi-card__numeral">{numberOrZero(summary.verified_customers).toLocaleString('en-US')}</p>
              <p className="kpi-card__delta kpi-card__delta--flat">
                ROI {numberOrZero(summary.roi).toFixed(2)}x
              </p>
            </article>
            <article className="kpi-card">
              <p className="kpi-card__eyebrow">Revenue</p>
              <p className="kpi-card__numeral kpi-card__numeral--primary">
                {formatUsd(numberOrZero(summary.revenue_attributed) / 100)}
              </p>
              <p className="kpi-card__delta kpi-card__delta--flat">Attributed sales</p>
            </article>
          </section>

          <div className="cd-tabs" role="tablist" aria-label="Campaign detail sections">
            {DETAIL_TABS.map((tab, index) => {
              const selected = activeTab === tab;
              return (
                <button
                  aria-controls={panelId(tab)}
                  aria-selected={selected}
                  className="btn-pill"
                  id={tabId(tab)}
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  role="tab"
                  tabIndex={selected ? 0 : -1}
                  type="button"
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {activeTab === 'overview' && (
            <div
              aria-labelledby={tabId('overview')}
              className="cd-tabpanel"
              id={panelId('overview')}
              role="tabpanel"
              tabIndex={0}
            >
              <section className="cd-section">
                <h2 className="cd-section-title">Overview</h2>
                <div className="cd-section-body">
                  <p>{campaign.description || 'No campaign description provided.'}</p>
                  <p>
                    <strong>Status:</strong>{' '}
                    <StatusBadge status={badgeStatus}>{campaign.status}</StatusBadge>
                  </p>
                  <p>
                    <strong>Start date:</strong> {formatDate(campaign.start_date)}
                  </p>
                  <p>
                    <strong>Deadline:</strong> {formatDate(campaign.end_date)}
                  </p>
                  <p>
                    <strong>Locations:</strong> {campaign.applicable_location_ids.length}
                  </p>
                </div>
              </section>

              <section className="cd-section">
                <h2 className="cd-section-title">Budget & Performance</h2>
                <div className="cd-rule-grid">
                  <p>
                    <span>Total budget</span>
                    <strong>{formatUsd(budgetTotal)}</strong>
                  </p>
                  <p>
                    <span>Budget used</span>
                    <strong>{formatUsd(budgetUsed)}</strong>
                  </p>
                  <p>
                    <span>Budget remaining</span>
                    <strong>{formatUsd(budgetRemaining)}</strong>
                  </p>
                  <p>
                    <span>Payout per visit</span>
                    <strong>{formatUsd(campaign.reward_per_visit)}</strong>
                  </p>
                  <p>
                    <span>Accepted creators</span>
                    <strong>{numberOrZero(campaign.accepted_creators)}</strong>
                  </p>
                  <p>
                    <span>Max creators</span>
                    <strong>{numberOrZero(campaign.max_creators)}</strong>
                  </p>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'creators' && (
            <div
              aria-labelledby={tabId('creators')}
              className="cd-tabpanel"
              id={panelId('creators')}
              role="tabpanel"
              tabIndex={0}
            >
              <section className="cd-section">
                <h2 className="cd-section-title">Per-Creator Attribution</h2>
                {topCreators.length === 0 ? (
                  <EmptyState
                    title="No creator attribution yet"
                    description="Accepted creators and attributed activity will appear here once scans and verified visits are recorded."
                  />
                ) : (
                  <div className="cl-list">
                    {topCreators.map((creator) => (
                      <article className="cl-row" key={creator.creator_id}>
                        <div className="cl-row-image cl-row-image--placeholder" aria-hidden="true" />
                        <div className="cl-row-main">
                          <div className="cl-row-heading">
                            <h3 className="cl-row-title">{creator.creator_id}</h3>
                            <p className="cl-row-eyebrow">Creator</p>
                          </div>
                          <div className="cl-row-meta">
                            <p className="cl-row-statline">Scans: {numberOrZero(creator.scans)}</p>
                            <p className="cl-row-statline">Verified: {numberOrZero(creator.verified)}</p>
                            <ProgressBar
                              value={Math.max(0, Math.min(numberOrZero(creator.roi) * 100, 100))}
                              max={100}
                              color="primary"
                              height={4}
                            />
                          </div>
                        </div>
                        <div className="cl-row-stats">
                          <p className="cl-row-budget">{formatUsd(numberOrZero(creator.revenue) / 100)}</p>
                          <p className="cl-row-statline">ROI {numberOrZero(creator.roi).toFixed(2)}x</p>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === 'locations' && (
            <div
              aria-labelledby={tabId('locations')}
              className="cd-tabpanel"
              id={panelId('locations')}
              role="tabpanel"
              tabIndex={0}
            >
              <section className="cd-section">
                <h2 className="cd-section-title">Locations</h2>
                {topLocations.length === 0 ? (
                  <EmptyState
                    title="No location attribution yet"
                    description="Location-level scans and revenue will appear once campaign activity is recorded."
                  />
                ) : (
                  <div className="cd-rule-grid">
                    {topLocations.map((location) => (
                      <p key={location.location_id}>
                        <span>{location.location_id}</span>
                        <strong>
                          {numberOrZero(location.scans)} scans · {formatUsd(numberOrZero(location.revenue) / 100)}
                        </strong>
                      </p>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === 'timeline' && (
            <div
              aria-labelledby={tabId('timeline')}
              className="cd-tabpanel"
              id={panelId('timeline')}
              role="tabpanel"
              tabIndex={0}
            >
              <section className="cd-section">
                <h2 className="cd-section-title">Timeline</h2>
                {timeline.length === 0 ? (
                  <EmptyState
                    title="No timeline activity yet"
                    description="Daily scan and verification activity will appear here once customers interact with the campaign."
                  />
                ) : (
                  <ol className="cd-timeline">
                    {timeline.map((entry) => (
                      <li className="cd-timeline-item" key={entry.date}>
                        <span className="cd-timeline-head">{formatDate(entry.date)}</span>
                        <p>
                          {numberOrZero(entry.scans)} scans · {numberOrZero(entry.verified)} verified customers
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </div>
          )}
        </div>

        <aside className="cd-right">
          <div className="cd-sticky-card">
            <p className="cd-eyebrow">Budget status</p>
            <p className="cd-budget-number">{formatUsd(budgetRemaining)}</p>
            <ProgressBar value={budgetUsedPercent} max={100} color="primary" height={6} />
            <hr className="cd-divider" />
            <CampaignActions campaignId={campaign.id} initialStatus={normalizeActionStatus(campaign.status)} />
            <p className="cd-meta">Budget used: {formatUsd(budgetUsed)}</p>
            <p className="cd-meta">Status: {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}</p>
            <p className="cd-meta">Deadline: {formatDate(campaign.end_date)}</p>
          </div>
        </aside>
      </div>

      <div className="cd-bottom-bar">
        <ProgressBar value={budgetUsedPercent} max={100} color="primary" height={4} />
        <CampaignActions campaignId={campaign.id} initialStatus={normalizeActionStatus(campaign.status)} />
      </div>
    </div>
  );
}
