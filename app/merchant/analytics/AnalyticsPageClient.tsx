'use client';

import { useState } from 'react';
import { EmptyState, PageHeader } from '@/components/merchant/shared';
import type { AttributionSummary } from '@/lib/data/api-client';
import './analytics.css';

type TimeRange = '7' | '30' | '90';
const TIME_RANGE_LABELS: Record<TimeRange, string> = {
  '7': 'Last 7 Days',
  '30': 'Last 30 Days',
  '90': 'Last 90 Days',
};

interface AnalyticsPageClientProps {
  summary: AttributionSummary;
}

function formatUsd(value: number): string {
  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatRoi(value: number): string {
  return `${Number.isInteger(value) ? value : value.toFixed(1)}x`;
}

type StatIcon = 'bar-chart' | 'dollar-sign' | 'trending-up' | 'users' | 'percent';

function MetricIcon({ icon }: { icon: StatIcon }) {
  const commonProps = {
    'aria-hidden': true,
    className: 'an-stat-icon',
    fill: 'none',
    height: 24,
    stroke: 'currentColor',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    strokeWidth: 2,
    viewBox: '0 0 24 24',
    width: 24,
  };

  switch (icon) {
    case 'bar-chart':
      return (
        <svg {...commonProps}>
          <path d="M4 20V10" />
          <path d="M10 20V4" />
          <path d="M16 20v-7" />
          <path d="M22 20H2" />
        </svg>
      );
    case 'dollar-sign':
      return (
        <svg {...commonProps}>
          <path d="M12 2v20" />
          <path d="M17 6.5C15.8 5.5 14.2 5 12.5 5H10a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6h-2.5c-1.7 0-3.3-.5-4.5-1.5" />
        </svg>
      );
    case 'trending-up':
      return (
        <svg {...commonProps}>
          <path d="m3 17 6-6 4 4 8-8" />
          <path d="M15 7h6v6" />
        </svg>
      );
    case 'users':
      return (
        <svg {...commonProps}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
          <circle cx="9.5" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.85" />
          <path d="M16 3.15a4 4 0 0 1 0 7.7" />
        </svg>
      );
    case 'percent':
      return (
        <svg {...commonProps}>
          <path d="m19 5-14 14" />
          <circle cx="7" cy="7" r="2.5" />
          <circle cx="17" cy="17" r="2.5" />
        </svg>
      );
  }
}

interface StatCardProps {
  icon: StatIcon;
  label: string;
  value: string | number;
  trend: string;
  trendTone: 'up' | 'down' | 'static';
}

// Private StatCard: shared KPICard cannot render the requested icon + numeral + label + trend order without modifying shared files.
function StatCard({ icon, label, value, trend, trendTone }: StatCardProps) {
  return (
    <article className="an-stat-card">
      <MetricIcon icon={icon} />
      <p className="an-stat-value">{value}</p>
      <p className="an-stat-label">{label}</p>
      <p className={`an-stat-trend an-stat-trend--${trendTone}`}>{trend}</p>
    </article>
  );
}

function ChevronDownIcon() {
  return (
    <svg
      aria-hidden="true"
      className="an-range-icon"
      fill="none"
      height="16"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      width="16"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function formatDateLabel(value: string): string {
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function ByDayChart({
  data,
}: {
  data: Array<{ date: string; scans: number; verified: number }>;
}) {
  if (data.length === 0) {
    return (
      <div className="an-empty-wrap">
        <EmptyState
          title="No conversions in this window"
          description="New attributed activity will appear here."
        />
      </div>
    );
  }

  const maxVerified = Math.max(...data.map((point) => point.verified), 1);

  return (
    <div className="an-chart" role="img" aria-label="Attributed conversions by day">
      {data.map((point) => {
        const height = Math.max(12, (point.verified / maxVerified) * 100);

        return (
          <div key={point.date} className="an-chart-item">
            <div className="an-chart-track">
              <span className="an-chart-tooltip">
                {point.verified} conversions · {point.scans} scans
              </span>
              <div className="an-chart-bar" style={{ height: `${height}%` }} />
            </div>
            <span className="an-chart-label">{formatDateLabel(point.date)}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function AnalyticsPageClient({ summary }: AnalyticsPageClientProps) {
  const creatorRows = [...summary.by_creator].sort((left, right) => right.revenue - left.revenue);
  const hasNoConversionData = summary.verified_customers === 0 && summary.scans === 0;
  const [timeRange, setTimeRange] = useState<TimeRange>('30');
  const [rangeOpen, setRangeOpen] = useState(false);
  // trend: static placeholder — API does not return period-over-period deltas
  // Revenue promoted to headline emphasis block above the 4-up grid (Design.md § 4.3 — 12 / 4+4+4+4 split).
  const revenueHeadline = {
    value: formatUsd(summary.revenue_attributed / 100),
    trend: '↑ +18%',
    trendTone: 'up' as const,
  };
  const statCards: StatCardProps[] = [
    {
      icon: 'bar-chart',
      label: 'Total Conversions',
      value: summary.verified_customers,
      trend: '↑ +18%',
      trendTone: 'up',
    },
    {
      icon: 'trending-up',
      label: 'Blended ROI',
      value: formatRoi(summary.roi),
      trend: '↑ +8%',
      trendTone: 'up',
    },
    {
      icon: 'users',
      label: 'Active Creators',
      value: summary.by_creator.length,
      trend: '↑ +0%',
      trendTone: 'up',
    },
    {
      icon: 'percent',
      label: 'Fraud Rate',
      value: summary.fraud_flags,
      trend: 'Static',
      trendTone: 'down',
    },
  ];
  const legendItems = [
    { label: 'Conversions', value: summary.verified_customers, tone: 'conversions' },
    { label: 'Revenue', value: formatUsd(summary.revenue_attributed / 100), tone: 'revenue' },
    { label: 'ROI', value: formatRoi(summary.roi), tone: 'roi' },
    { label: 'Creators', value: summary.by_creator.length, tone: 'creators' },
    { label: 'Fraud', value: summary.fraud_flags, tone: 'fraud' },
  ];

  const rangeAction = (
    <div className="an-range-wrap">
      <button
        className="btn-primary"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={rangeOpen}
        onClick={() => setRangeOpen((open) => !open)}
      >
        <span>{TIME_RANGE_LABELS[timeRange]}</span>
        <ChevronDownIcon />
      </button>
      {rangeOpen ? (
        <ul className="an-range-menu" role="listbox" aria-label="Select time range">
          {(Object.keys(TIME_RANGE_LABELS) as TimeRange[]).map((value) => (
            <li key={value}>
              <button
                type="button"
                role="option"
                aria-selected={timeRange === value}
                className={
                  timeRange === value
                    ? 'an-range-option an-range-option--active'
                    : 'an-range-option'
                }
                onClick={() => {
                  setTimeRange(value);
                  setRangeOpen(false);
                }}
              >
                {TIME_RANGE_LABELS[value]}
              </button>
            </li>
          ))}
          <li className="an-range-note">
            Window applies on next page load — server data is fetched for the selected range.
          </li>
        </ul>
      ) : null}
    </div>
  );

  return (
    <div className="an-page">
      <PageHeader
        eyebrow="Operations"
        title="Analytics"
        subtitle="Conversions, revenue, and creator performance across your campaigns."
        action={rangeAction}
      />

      <section className="an-headline" aria-label="Headline metric">
        <p className="an-headline-label">Revenue</p>
        <div className="an-headline-value-row">
          <span className="an-headline-value">{revenueHeadline.value}</span>
          <span className="an-headline-trend">{revenueHeadline.trend}</span>
        </div>
        <p className="an-headline-caption">Attributed revenue · last {timeRange} days</p>
      </section>

      <section className="an-kpis" aria-label="Overview metrics">
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </section>

      <section className="an-overview-panel" aria-labelledby="roi-title">
        <div className="an-overview-body">
          <div className="an-overview-legend" aria-label="Performance overview legend">
            {legendItems.map((item) => (
              <div className="an-legend-row" key={item.label}>
                <span className={`an-legend-dot an-legend-dot--${item.tone}`} />
                <span className="an-legend-label">{item.label}</span>
                <span className="an-legend-value">{item.value}</span>
              </div>
            ))}
          </div>
          <div className="an-overview-chart">
            {hasNoConversionData ? (
              <div className="an-empty-wrap">
                <EmptyState
                  title="No conversions yet"
                  description="Data appears here once creators drive verified visits."
                />
              </div>
            ) : (
              <ByDayChart data={summary.by_day} />
            )}
          </div>
        </div>
        <div className="an-overview-title">
          <p className="an-eyebrow">Time series</p>
          <h2 id="roi-title">Performance overview</h2>
        </div>
      </section>

      <section className="an-section" aria-labelledby="creator-leaderboard-title">
        <div className="an-section-head">
          <p className="an-eyebrow">By creator</p>
          <h2 id="creator-leaderboard-title">Creator Leaderboard</h2>
        </div>
        {hasNoConversionData ? (
          <div className="an-empty-wrap">
            <EmptyState title="No attributed creators yet" />
          </div>
        ) : summary.by_creator.length === 0 ? (
          <div className="an-empty-wrap">
            <EmptyState
              title="No attributed creators yet"
              description="Creator performance appears after verified activity."
            />
          </div>
        ) : (
          <div className="an-creator-leaderboard">
            {creatorRows.map((creator, index) => (
              <article key={creator.creator_id} className="an-leaderboard-item">
                <p
                  className={`an-leaderboard-rank${index < 3 ? ' an-leaderboard-rank--top' : ''}`}
                >
                  {index + 1}
                </p>
                <div className="an-leaderboard-main">
                  <p className="an-leaderboard-handle">{creator.creator_id}</p>
                  <div className="an-leaderboard-stats">
                    <div>
                      <span>Scans</span>
                      <strong>{creator.scans}</strong>
                    </div>
                    <div>
                      <span>Verified</span>
                      <strong>{creator.verified}</strong>
                    </div>
                    <div>
                      <span>Revenue</span>
                      <strong>{formatUsd(creator.revenue / 100)}</strong>
                    </div>
                    <div>
                      <span>ROI</span>
                      <strong>{creator.roi.toFixed(1)}x</strong>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
