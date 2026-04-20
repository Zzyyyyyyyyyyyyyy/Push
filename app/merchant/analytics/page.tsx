'use client';

import { useMemo, useState } from 'react';
import {
  EmptyState,
  FilterTabs,
  KPICard,
  PageHeader,
  ProgressBar,
  StatusBadge,
  TierBadge,
} from '@/components/merchant/shared';
import './analytics.css';

type RangeValue = '7d' | '30d' | '90d' | 'all';

type TierType = 'seed' | 'explorer' | 'operator' | 'proven' | 'closer' | 'partner';
type StatusType = 'active' | 'paused' | 'closed';

const RANGE_TABS = [
  { value: '7d', label: '7d' },
  { value: '30d', label: '30d' },
  { value: '90d', label: '90d' },
  { value: 'all', label: 'All' },
] as const;

const ROI_SERIES: Record<RangeValue, Array<{ label: string; roi: number; spend: number }>> = {
  '7d': [
    { label: 'Mon', roi: 2.1, spend: 260 },
    { label: 'Tue', roi: 2.4, spend: 310 },
    { label: 'Wed', roi: 2.9, spend: 380 },
    { label: 'Thu', roi: 3.1, spend: 420 },
    { label: 'Fri', roi: 3.4, spend: 510 },
    { label: 'Sat', roi: 2.7, spend: 330 },
    { label: 'Sun', roi: 2.5, spend: 300 },
  ],
  '30d': [
    { label: 'W1', roi: 2.4, spend: 920 },
    { label: 'W2', roi: 2.8, spend: 1080 },
    { label: 'W3', roi: 3.2, spend: 1240 },
    { label: 'W4', roi: 3.0, spend: 1170 },
  ],
  '90d': [
    { label: 'Jan', roi: 2.2, spend: 3280 },
    { label: 'Feb', roi: 2.6, spend: 3720 },
    { label: 'Mar', roi: 3.1, spend: 4190 },
  ],
  all: [
    { label: 'Q2', roi: 2.0, spend: 7800 },
    { label: 'Q3', roi: 2.5, spend: 9200 },
    { label: 'Q4', roi: 3.2, spend: 10900 },
    { label: 'Q1', roi: 3.0, spend: 10300 },
  ],
};

const TOP_CREATORS: Array<{
  name: string;
  tier: TierType;
  conversions: number;
  revenue: number;
  roi: number;
}> = [
  { name: 'Roberta Lane', tier: 'partner', conversions: 142, revenue: 12940, roi: 4.2 },
  { name: 'Kofi Brands', tier: 'proven', conversions: 119, revenue: 9870, roi: 3.6 },
  { name: 'Mila Retail', tier: 'operator', conversions: 88, revenue: 6240, roi: 2.7 },
  { name: 'Nova Market', tier: 'explorer', conversions: 64, revenue: 4010, roi: 2.1 },
  { name: 'Caro Studio', tier: 'seed', conversions: 41, revenue: 2190, roi: 1.5 },
];

const CAMPAIGNS: Array<{
  name: string;
  status: StatusType;
  roi: number;
  budgetUsed: number;
}> = [
  { name: "Roberta's Spring", status: 'active', roi: 4.2, budgetUsed: 63 },
  { name: 'Fort Greene Coffee', status: 'active', roi: 2.9, budgetUsed: 54 },
  { name: 'Bed-Stuy Retail Push', status: 'closed', roi: 1.8, budgetUsed: 100 },
  { name: 'Spring Launch', status: 'paused', roi: 2.1, budgetUsed: 50 },
  { name: 'Park Slope Beauty', status: 'active', roi: 4.8, budgetUsed: 72 },
  { name: 'Chelsea Night Promo', status: 'active', roi: 3.4, budgetUsed: 68 },
];

function TimeRangeSelector() {
  const [label, setLabel] = useState('Last 30 days');

  return (
    <button
      type="button"
      className="an-time-range"
      onClick={() => setLabel((current) => (current === 'Last 30 days' ? 'Last 90 days' : 'Last 30 days'))}
      aria-label="Select date range"
    >
      {label}
      <span aria-hidden="true">▾</span>
    </button>
  );
}

function ROITimeSeries({ range }: { range: RangeValue }) {
  const data = ROI_SERIES[range];
  const maxROI = Math.max(...data.map((item) => item.roi));

  return (
    <div className="an-chart" role="img" aria-label="ROI time series">
      {data.map((item) => {
        const height = Math.max(12, (item.roi / maxROI) * 100);

        return (
          <div key={item.label} className="an-chart-item">
            <div className="an-chart-track">
              <span className="an-chart-tooltip">{item.roi.toFixed(1)}x · ${item.spend}</span>
              <div className="an-chart-bar" style={{ height: `${height}%` }} />
            </div>
            <span className="an-chart-label">{item.label}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function MerchantAnalyticsPage() {
  const [range, setRange] = useState<RangeValue>('30d');
  const totalRevenue = useMemo(() => TOP_CREATORS.reduce((sum, row) => sum + row.revenue, 0), []);

  return (
    <div className="an-page">
      <PageHeader
        eyebrow="PERFORMANCE"
        title="Analytics"
        subtitle="Track ROI, conversions, creator performance, and fraud signals across all campaigns."
        action={<TimeRangeSelector />}
      />

      <section className="an-kpis" aria-label="Overview metrics">
        <KPICard label="Total Conversions" value="1,684" delta="+14.2% vs last period" delay={40} />
        <KPICard label="Revenue Attributed" value={`$${totalRevenue.toLocaleString()}`} delta="+$9.8%" delay={100} />
        <KPICard label="Blended ROI" value="3.2x" delta="+0.4x" delay={160} />
        <KPICard label="Active Creators" value="24" delta="+3 net" delay={220} />
        <KPICard label="Fraud Rate" value="1.3%" delta="-0.4%" deltaPositive={false} variant="accent" delay={280} />
      </section>

      <section className="an-section" aria-labelledby="roi-title">
        <div className="an-section-head">
          <p className="an-eyebrow">TIME SERIES</p>
          <h2 id="roi-title">Return on spend</h2>
        </div>
        <div className="an-section-controls">
          <FilterTabs tabs={[...RANGE_TABS]} value={range} onChange={(value) => setRange(value as RangeValue)} />
        </div>
        <ROITimeSeries range={range} />
      </section>

      <section className="an-section" aria-labelledby="creators-title">
        <div className="an-section-head">
          <p className="an-eyebrow">LEADERBOARD</p>
          <h2 id="creators-title">Top Creators by ROI</h2>
        </div>
        {TOP_CREATORS.length === 0 ? (
          <div className="an-empty-wrap">
            <EmptyState
              title="No creators yet"
              description="Creator ROI will appear once campaigns receive verified conversion events."
              ctaLabel="Open campaigns"
              ctaHref="/merchant/campaigns"
            />
          </div>
        ) : (
          <div className="an-table-wrap">
            <table className="an-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Name</th>
                  <th>Tier</th>
                  <th>Conversions</th>
                  <th>Revenue</th>
                  <th>ROI</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {TOP_CREATORS.map((creator, index) => (
                  <tr key={creator.name}>
                    <td>{index + 1}</td>
                    <td className="an-name">{creator.name}</td>
                    <td>
                      <TierBadge tier={creator.tier} />
                    </td>
                    <td>{creator.conversions}</td>
                    <td>${creator.revenue.toLocaleString()}</td>
                    <td className="an-roi">{creator.roi.toFixed(1)}x</td>
                    <td>
                      <a className="an-view" href="/merchant/creators">
                        View
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="an-section" aria-labelledby="campaign-title">
        <div className="an-section-head">
          <p className="an-eyebrow">BREAKDOWN</p>
          <h2 id="campaign-title">Campaign performance</h2>
        </div>
        {CAMPAIGNS.length === 0 ? (
          <div className="an-empty-wrap">
            <EmptyState
              title="No campaigns found"
              description="Create a campaign to start tracking ROI and budget consumption in this breakdown."
              ctaLabel="Create campaign"
              ctaHref="/merchant/campaigns"
            />
          </div>
        ) : (
          <div className="an-campaign-grid">
            {CAMPAIGNS.map((campaign) => (
              <article key={campaign.name} className="an-campaign-card">
                <div className="an-campaign-top">
                  <h3>{campaign.name}</h3>
                  <StatusBadge status={campaign.status} />
                </div>
                <p className="an-campaign-roi">{campaign.roi.toFixed(1)}x</p>
                <div className="an-progress">
                  <span>Budget used {campaign.budgetUsed}%</span>
                  <ProgressBar value={campaign.budgetUsed} max={100} color="tertiary" height={4} />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
