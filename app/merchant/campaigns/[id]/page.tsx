import { notFound } from 'next/navigation';
import { PageHeader, ProgressBar, TierBadge } from '@/components/merchant/shared';
import { CampaignActions } from './CampaignActions';
import { getCampaignById } from '../mock';
import '../campaigns.css';

interface CampaignDetailPageProps {
  params: Promise<{ id: string }>;
}

function formatCurrency(value: number): string {
  return `$${value.toLocaleString()}`;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function daysBetween(start: string, end: string): number {
  const startDate = new Date(start).getTime();
  const endDate = new Date(end).getTime();
  return Math.max(Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)), 0);
}

export default async function CampaignDetailPage({ params }: CampaignDetailPageProps) {
  const { id } = await params;
  const campaign = getCampaignById(id);

  if (!campaign) notFound();

  const budgetRemaining = Math.max(campaign.budgetTotal - campaign.budgetUsed, 0);
  const remainingPercent = campaign.budgetTotal > 0 ? (budgetRemaining / campaign.budgetTotal) * 100 : 0;
  const progressColor = remainingPercent > 50 ? 'champagne' : remainingPercent < 20 ? 'primary' : 'tertiary';
  const createdDaysAgo = daysBetween(campaign.createdAt, new Date().toISOString());
  const daysToClose = daysBetween(new Date().toISOString(), campaign.closeDate);

  return (
    <div className="cd-page">
      <div className="cd-layout">
        <div className="cd-left">
          <PageHeader
            eyebrow={campaign.id.toUpperCase()}
            title={campaign.title}
            subtitle={`${campaign.merchantVertical} · ${campaign.city} · Created ${formatDate(campaign.createdAt)}`}
          />

          <section className="cd-section">
            <h2 className="cd-section-title">Overview</h2>
            <div className="cd-section-body">
              <p>{campaign.brief}</p>
              <p><strong>Target audience:</strong> {campaign.targetAudience}</p>
              <p><strong>Vertical:</strong> {campaign.merchantVertical}</p>
              <p><strong>Schedule:</strong> {campaign.schedule}</p>
            </div>
          </section>

          <section className="cd-section">
            <h2 className="cd-section-title">Attribution Rules</h2>
            <div className="cd-rule-grid">
              <p><span>Payout per conversion</span><strong>{formatCurrency(campaign.payoutPerConversion)}</strong></p>
              <p><span>Conversion cap</span><strong>{campaign.conversionCap}</strong></p>
              <p><span>Attribution window</span><strong>{campaign.attributionWindowDays} days</strong></p>
            </div>
          </section>

          <section className="cd-section">
            <h2 className="cd-section-title">Creator Roster</h2>
            <ul className="cd-creator-list">
              {campaign.creators.map((creator) => (
                <li className="cd-creator-row" key={creator.id}>
                  <div>
                    <p className="cd-creator-name">{creator.name}</p>
                    <TierBadge tier={creator.tier} />
                  </div>
                  <p className="cd-creator-roi">ROI {creator.roi.toFixed(1)}x</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="cd-section">
            <h2 className="cd-section-title">Timeline</h2>
            <ul className="cd-timeline">
              {campaign.timeline.map((event) => (
                <li className="cd-timeline-item" key={`${event.label}-${event.date}`}>
                  <p className="cd-timeline-head">{event.label} · {formatDate(event.date)}</p>
                  <p>{event.note}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="cd-right">
          <div className="cd-sticky-card">
            <p className="cd-eyebrow">BUDGET STATUS</p>
            <p className="cd-budget-number">{formatCurrency(budgetRemaining)}</p>
            <ProgressBar value={remainingPercent} max={100} color={progressColor} height={6} />
            <hr className="cd-divider" />
            <CampaignActions initialStatus={campaign.status} />
            <p className="cd-meta">SLA countdown: {daysToClose} days</p>
            <p className="cd-meta">Created {createdDaysAgo} days ago</p>
            <p className="cd-meta">Close date: {formatDate(campaign.closeDate)}</p>
          </div>
        </aside>
      </div>

      <div className="cd-bottom-bar">
        <ProgressBar value={remainingPercent} max={100} color={progressColor} height={4} />
        <CampaignActions initialStatus={campaign.status} />
      </div>
    </div>
  );
}
