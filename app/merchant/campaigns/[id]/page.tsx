import { notFound } from 'next/navigation';
import { PageHeader, ProgressBar, TierBadge } from '@/components/merchant/shared';
import { MOCK_QR_CODES } from '@/lib/attribution/mock-qr-codes-extended';
import { getAttributionSummary } from '@/lib/data/api-client';
import { MOCK_LOCATIONS } from '@/lib/merchant/mock-locations';
import { CampaignActions } from './CampaignActions';
import { getCampaignById } from '../mock';
import '../campaigns.css';

interface CampaignDetailPageProps {
  params: Promise<{ id: string }>;
}

function formatCurrency(value: number): string {
  return `$${value.toLocaleString()}`;
}

function formatCurrencyFromCents(value: number): string {
  return `$${(value / 100).toLocaleString('en-US')}`;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function daysBetween(start: string, end: string): number {
  const startDate = new Date(start).getTime();
  const endDate = new Date(end).getTime();
  return Math.max(Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)), 0);
}

function formatHeroOffer(campaign: NonNullable<ReturnType<typeof getCampaignById>>): { type: string; value: string } {
  const { type, value } = campaign.hero_offer;

  switch (type) {
    case 'percent_off':
      return { type: 'Percent off', value: `${value}% off` };
    case 'fixed_amount':
      return { type: 'Fixed amount', value: `$${(Number(value) / 100).toLocaleString('en-US')}` };
    case 'free_item':
      return { type: 'Free item', value: String(value) };
    case 'bogo':
      return { type: 'Buy one, get one', value: String(value) };
    default:
      return { type: 'Offer', value: String(value) };
  }
}

export default async function CampaignDetailPage({ params }: CampaignDetailPageProps) {
  const { id } = await params;
  const campaign = getCampaignById(id);

  if (!campaign) notFound();

  const attributionSummary = await getAttributionSummary({ campaignId: campaign.id });

  const budgetRemaining = Math.max(campaign.budgetTotal - campaign.budgetUsed, 0);
  const remainingPercent = campaign.budgetTotal > 0 ? (budgetRemaining / campaign.budgetTotal) * 100 : 0;
  const progressColor = remainingPercent > 50 ? 'champagne' : remainingPercent < 20 ? 'primary' : 'tertiary';
  const createdDaysAgo = daysBetween(campaign.createdAt, new Date().toISOString());
  const daysToClose = daysBetween(new Date().toISOString(), campaign.closeDate);
  const heroOffer = formatHeroOffer(campaign);
  const locationStats = new Map(attributionSummary.by_location.map((location) => [location.location_id, location]));
  const participatingLocations = campaign.applicable_location_ids.map((locationId) => {
    const location = MOCK_LOCATIONS.find((entry) => entry.id === locationId);
    const stats = locationStats.get(locationId);

    return {
      id: locationId,
      businessName: location?.business_name ?? 'Unknown location',
      address: location ? `${location.address}, ${location.city}, ${location.state}` : 'Address unavailable',
      scans: stats?.scans ?? 0,
      verified: stats?.verified ?? 0,
      revenue: stats?.revenue ?? 0,
    };
  });
  const topCreators = [...attributionSummary.by_creator].sort((left, right) => right.revenue - left.revenue).slice(0, 3);
  const creatorHandleById = new Map(MOCK_QR_CODES.map((record) => [record.creator_id, record.creator_handle]));
  const topCreatorRows = topCreators.map((creator) => ({
    ...creator,
    handle: creatorHandleById.get(creator.creator_id) ?? `@${creator.creator_id.replace(/^creator-/, '').replace(/-/g, '.')}`,
  }));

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
            <div style={{ display: 'grid', gap: 16 }}>
              <p className="cd-eyebrow">HERO OFFER</p>
              <div style={{ display: 'grid', gap: 12 }}>
                <h2 className="cd-section-title" style={{ paddingBottom: 0, borderBottom: 0 }}>Hero Offer</h2>
                <p style={{ margin: 0 }}>{campaign.hero_offer.description ?? heroOffer.value}</p>
                <div style={{ display: 'grid', gap: 12 }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                      gap: 16,
                    }}
                  >
                    <div style={{ border: '1px solid var(--line)', padding: 16, background: 'var(--surface-elevated)' }}>
                      <p style={{ margin: 0, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Type</p>
                      <p style={{ margin: '8px 0 0', fontFamily: 'var(--font-display)', fontSize: 24, lineHeight: 1.05 }}>{heroOffer.type}</p>
                    </div>
                    <div style={{ border: '1px solid var(--line)', padding: 16, background: 'var(--surface-elevated)' }}>
                      <p style={{ margin: 0, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Value</p>
                      <p style={{ margin: '8px 0 0', fontFamily: 'var(--font-display)', fontSize: 24, lineHeight: 1.05 }}>{heroOffer.value}</p>
                    </div>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
                    Applicable at {campaign.applicable_location_ids.length} location(s)
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="cd-section">
            <div style={{ display: 'grid', gap: 16 }}>
              <p className="cd-eyebrow">BY LOCATION</p>
              <h2 className="cd-section-title" style={{ paddingBottom: 0, borderBottom: 0 }}>Participating Locations</h2>
            </div>
            <div style={{ display: 'grid', gap: 16 }}>
              {participatingLocations.map((location) => {
                const isInactive = location.scans === 0;

                return (
                  <article
                    key={location.id}
                    style={{
                      border: '1px solid var(--line)',
                      background: isInactive ? 'var(--surface-muted)' : 'var(--surface-elevated)',
                      padding: 24,
                      display: 'grid',
                      gap: 16,
                      opacity: isInactive ? 0.72 : 1,
                    }}
                  >
                    <div style={{ display: 'grid', gap: 8 }}>
                      <h4 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 20, lineHeight: 1.05 }}>{location.businessName}</h4>
                      <p style={{ margin: 0, fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--text-muted)' }}>{location.address}</p>
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                        gap: 16,
                      }}
                    >
                      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
                        <p style={{ margin: 0, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Scans</p>
                        <p style={{ margin: '8px 0 0', fontFamily: 'var(--font-display)', fontSize: 24 }}>{location.scans}</p>
                      </div>
                      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
                        <p style={{ margin: 0, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Verified Customers</p>
                        <p style={{ margin: '8px 0 0', fontFamily: 'var(--font-display)', fontSize: 24 }}>{location.verified}</p>
                      </div>
                      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
                        <p style={{ margin: 0, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Revenue Attributed</p>
                        <p style={{ margin: '8px 0 0', fontFamily: 'var(--font-display)', fontSize: 24 }}>{formatCurrencyFromCents(location.revenue)}</p>
                      </div>
                    </div>
                    {isInactive ? (
                      <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>No activity yet</p>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>

          <section className="cd-section">
            <div style={{ display: 'grid', gap: 16 }}>
              <p className="cd-eyebrow">TOP CREATORS</p>
              <h2 className="cd-section-title" style={{ paddingBottom: 0, borderBottom: 0 }}>Creators Driving Conversions</h2>
            </div>
            {topCreatorRows.length === 0 ? (
              <div style={{ border: '1px solid var(--line)', background: 'var(--surface-muted)', padding: 24 }}>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>No creator attribution yet</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 16 }}>
                {topCreatorRows.map((creator) => (
                  <article key={creator.creator_id} style={{ border: '1px solid var(--line)', background: 'var(--surface-elevated)', padding: 24, display: 'grid', gap: 16 }}>
                    <p style={{ margin: 0, fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--primary)' }}>{creator.handle}</p>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                        gap: 16,
                      }}
                    >
                      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
                        <p style={{ margin: 0, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Scans</p>
                        <p style={{ margin: '8px 0 0', fontFamily: 'var(--font-display)', fontSize: 24 }}>{creator.scans}</p>
                      </div>
                      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
                        <p style={{ margin: 0, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Verified</p>
                        <p style={{ margin: '8px 0 0', fontFamily: 'var(--font-display)', fontSize: 24 }}>{creator.verified}</p>
                      </div>
                      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
                        <p style={{ margin: 0, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Revenue</p>
                        <p style={{ margin: '8px 0 0', fontFamily: 'var(--font-display)', fontSize: 24 }}>{formatCurrencyFromCents(creator.revenue)}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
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
