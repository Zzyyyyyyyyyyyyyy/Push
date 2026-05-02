'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '@/lib/data/api-client';
import type {
  ApplicationStatus,
  CreatorTier,
  MockApplication,
} from '@/lib/data/mock-applications';
import {
  EmptyState,
  FilterTabs,
  TierBadge,
} from '@/components/merchant/shared';
import { ApplicantDetailDialog } from './ApplicantDetailDialog';
import './applicants.css';

type ApplicantsTab = 'all' | ApplicationStatus;
type Decision = 'accept' | 'decline' | 'shortlist';
type StatIcon = 'users' | 'clock' | 'check' | 'x';
type StatTone = 'all' | 'pending' | 'accepted' | 'declined';
type SortOption = 'recommended' | 'score' | 'recent' | 'tier';

type StatusCounts = {
  all: number;
  pending: number;
  accepted: number;
  declined: number;
  shortlisted: number;
};

interface ApplicantsPageClientProps {
  initialApplicants: MockApplication[];
}

// Status pill colors:
// - accepted → --success (green)
// - pending → --accent-blue per reference image (deviation from § 2.5 which
//   prescribes --warning; visual reference takes precedence here)
// - declined → --brand-red
// - shortlisted → --warning
const STATUS_PILL_LABEL: Record<ApplicationStatus, string> = {
  accepted: 'Accepted',
  pending: 'Pending',
  declined: 'Rejected',
  shortlisted: 'Shortlisted',
};

// Tier weight — higher = more priority in priority queue / sort.
const TIER_WEIGHT: Record<CreatorTier, number> = {
  partner: 6,
  closer: 5,
  proven: 4,
  operator: 3,
  explorer: 2,
  seed: 1,
};

// Premium tiers earn a champagne ★ stamp next to their name.
const PREMIUM_TIERS: ReadonlySet<CreatorTier> = new Set(['partner', 'closer']);

const SORT_LABEL: Record<SortOption, string> = {
  recommended: 'Recommended',
  score: 'Match Score',
  recent: 'Most Recent',
  tier: 'Tier',
};

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const second = parts[1]?.[0] ?? '';
  return `${first}${second}`.toUpperCase();
}

function matchesTab(status: ApplicationStatus, tab: ApplicantsTab): boolean {
  return tab === 'all' || status === tab;
}

function countApplications(applications: MockApplication[]): StatusCounts {
  return applications.reduce<StatusCounts>(
    (counts, application) => {
      counts.all += 1;
      counts[application.status] += 1;
      return counts;
    },
    {
      all: 0,
      pending: 0,
      accepted: 0,
      declined: 0,
      shortlisted: 0,
    },
  );
}

// Relative time computed AFTER mount (in useEffect) to avoid SSR/CSR
// hydration mismatch — Date.now() differs between server render and client.
function formatRelativeTime(value: string): string {
  const timestamp = new Date(value).getTime();
  if (Number.isNaN(timestamp)) return 'Applied recently';

  const diffMs = Date.now() - timestamp;
  const diffMinutes = Math.max(0, Math.floor(diffMs / 60000));

  if (diffMinutes < 60) {
    return diffMinutes <= 1 ? 'Applied now' : `Applied ${diffMinutes}m ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `Applied ${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  return diffDays === 1 ? 'Applied 1d ago' : `Applied ${diffDays}d ago`;
}

function isToday(value: string): boolean {
  const ts = new Date(value).getTime();
  if (Number.isNaN(ts)) return false;
  return Date.now() - ts < ONE_DAY_MS;
}

function formatCompact(value: number): string {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

function priorityScore(app: MockApplication): number {
  // Composite weight for "Today's Priority" sort: tier dominates, then matchScore.
  return TIER_WEIGHT[app.creator.tier] * 100 + app.matchScore;
}

function buildMetaLine(app: MockApplication): string {
  const tierLabel = `${app.creator.tier.charAt(0).toUpperCase()}${app.creator.tier.slice(1)}`;
  const campaignsLabel = `${app.creator.campaignsCompleted} past`;
  const conversionPct = Math.round(app.creator.conversionRate * 100);
  return `${tierLabel} · ${campaignsLabel} · ${conversionPct}% conv.`;
}

function hasQrCode(value: unknown): value is MockApplication & { qr_code: unknown } {
  return Boolean(value && typeof value === 'object' && 'qr_code' in value);
}

function toastMessageForDecision(decision: Decision, response: unknown): string {
  if (hasQrCode(response) && response.qr_code) return 'QR generated';
  switch (decision) {
    case 'accept':
      return 'Application approved';
    case 'decline':
      return 'Application rejected';
    default:
      return 'Application shortlisted';
  }
}

function StatIconSvg({ icon }: { icon: StatIcon }) {
  if (icon === 'users') {
    return (
      <svg className="ap-stat-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path d="M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 20v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }
  if (icon === 'clock') {
    return (
      <svg className="ap-stat-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    );
  }
  if (icon === 'check') {
    return (
      <svg className="ap-stat-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path d="M20 6 9 17l-5-5" />
      </svg>
    );
  }
  return (
    <svg className="ap-stat-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function StarStamp() {
  return (
    <span className="ap-tier-stamp" aria-label="Premium tier" title="Premium tier creator">
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M8 1.5l1.93 4 4.41.5-3.27 3 .87 4.34L8 11.4l-3.94 1.94.87-4.34-3.27-3 4.41-.5z" />
      </svg>
    </span>
  );
}

function StatTile({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon: StatIcon;
  tone: StatTone;
}) {
  return (
    <article className={`ap-stat-tile ap-stat-tile--${tone}`} aria-label={`${label}: ${value}`}>
      <StatIconSvg icon={icon} />
      <span className="ap-stat-value">{value}</span>
      <span className="ap-stat-label">{label}</span>
    </article>
  );
}

interface ApplicantCardProps {
  applicant: MockApplication;
  appliedLabel: string;
  isPending: boolean;
  onDecide: (applicant: MockApplication, decision: Decision) => void;
  onOpenDetail: (applicant: MockApplication) => void;
  variant: 'priority' | 'grid';
}

function ApplicantCard({
  applicant,
  appliedLabel,
  isPending,
  onDecide,
  onOpenDetail,
  variant,
}: ApplicantCardProps) {
  const cardClass = [
    variant === 'priority' ? 'ap-priority-card' : 'ap-applicant-card',
    `ap-applicant-card--${applicant.status}`,
  ].join(' ');

  const handleCardClick = (event: React.MouseEvent<HTMLElement>) => {
    // Don't open detail when clicking the inline action buttons or the
    // sample-thumb links — those have their own behavior.
    const target = event.target as HTMLElement;
    if (target.closest('.ap-action-btn') || target.closest('a')) return;
    onOpenDetail(applicant);
  };

  const handleCardKey = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onOpenDetail(applicant);
    }
  };

  const tierIsPremium = PREMIUM_TIERS.has(applicant.creator.tier);
  const matchScore = Math.round(applicant.matchScore);
  const meta = buildMetaLine(applicant);

  return (
    <article
      className={cardClass}
      onClick={handleCardClick}
      onKeyDown={handleCardKey}
      role="button"
      tabIndex={0}
      aria-label={`Open ${applicant.creator.name}'s application details`}
    >
      <header className="ap-card-head">
        <div className="ap-avatar" aria-hidden="true">
          {applicant.creator.avatar ? (
            <img
              src={applicant.creator.avatar}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ) : (
            <span>{initials(applicant.creator.name)}</span>
          )}
        </div>

        <div className="ap-identity">
          <h3 className="ap-name">
            <span className="ap-name-text">{applicant.creator.name}</span>
            {tierIsPremium ? <StarStamp /> : null}
          </h3>
          <p className="ap-handle">{applicant.creator.handle}</p>
          <p className="ap-meta-line">{meta}</p>
        </div>

        {/*
         * Status is already conveyed by the left accent bar on the card,
         * so a redundant status pill in the head would just steal width
         * from the name column. Only the TODAY badge stays here — it's a
         * distinct "fresh / urgent" signal, not status.
         */}
        {isToday(applicant.appliedAt) ? (
          <div className="ap-card-corner">
            <span className="ap-today-badge">New today</span>
          </div>
        ) : null}
      </header>

      <div className="ap-match-block">
        <div className="ap-match-head">
          <span
            className="ap-match-eyebrow"
            title="Match Score combines tier, follower fit, location proximity, and past campaign signals."
          >
            Match Score
          </span>
          <span className="ap-match-value">{matchScore}%</span>
        </div>
        <div className="ap-match-bar" role="progressbar" aria-valuenow={matchScore} aria-valuemin={0} aria-valuemax={100}>
          <span
            className="ap-match-bar-fill"
            style={{ width: `${matchScore}%` }}
          />
        </div>
      </div>

      {/*
        Sample URLs ARE real Unsplash thumbnails per
        lib/data/mock-applications.ts pickSamples(). Each application has 3.
        For privacy on a real merchant build these would be portfolio links
        from the creator's connected social profiles.
      */}
      <div className="ap-thumb-row" aria-label={`${applicant.creator.name} recent work`}>
        {applicant.sampleUrls.slice(0, 3).map((url, i) => (
          <span className="ap-thumb" key={`${applicant.id}-thumb-${i}`}>
            <img src={url} alt="" loading="lazy" decoding="async" />
          </span>
        ))}
      </div>

      {variant === 'priority' && applicant.coverLetter ? (
        <p className="ap-cover-letter">{applicant.coverLetter}</p>
      ) : null}

      <div className="ap-card-stats">
        <div className="ap-stat-pair">
          <span className="ap-stat-eyebrow">Followers</span>
          <span className="ap-stat-num">{formatCompact(applicant.creator.followers)}</span>
        </div>
        <div className="ap-stat-pair">
          <span className="ap-stat-eyebrow">Push Score</span>
          <span className="ap-stat-num">{Math.round(applicant.creator.pushScore)}</span>
        </div>
        <div className="ap-stat-pair">
          <span className="ap-stat-eyebrow">Campaign</span>
          <span className="ap-stat-num ap-stat-num--small">{applicant.campaignName}</span>
        </div>
      </div>

      <footer className="ap-card-foot">
        <div className="ap-meta">
          <TierBadge tier={applicant.creator.tier} />
          <span className="ap-applied-at" suppressHydrationWarning>
            {appliedLabel}
          </span>
        </div>

        <div
          className="ap-actions"
          aria-label={`Actions for ${applicant.creator.name}`}
        >
          <button
            type="button"
            className="btn-primary ap-action-btn"
            disabled={isPending || applicant.status === 'accepted'}
            onClick={() => onDecide(applicant, 'accept')}
          >
            Accept
          </button>
          <button
            type="button"
            className="btn-secondary ap-action-btn"
            disabled={isPending || applicant.status === 'shortlisted'}
            onClick={() => onDecide(applicant, 'shortlist')}
          >
            Shortlist
          </button>
          <button
            type="button"
            className="btn-ghost ap-action-btn"
            disabled={isPending || applicant.status === 'declined'}
            onClick={() => onDecide(applicant, 'decline')}
          >
            Reject
          </button>
        </div>
      </footer>
    </article>
  );
}

export default function ApplicantsPageClient({
  initialApplicants,
}: ApplicantsPageClientProps) {
  const [activeTab, setActiveTab] = useState<ApplicantsTab>('all');
  const [allApplicants, setAllApplicants] = useState(initialApplicants);
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [appliedAtLabels, setAppliedAtLabels] = useState<Record<string, string>>({});
  const [detailApplicantId, setDetailApplicantId] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Re-resolve the detail applicant from current state on every render so
  // optimistic status updates inside the dialog stay in sync (e.g. the
  // moment a user clicks Accept the Match Score / status accent updates).
  const detailApplicant = useMemo(
    () =>
      detailApplicantId
        ? allApplicants.find((a) => a.id === detailApplicantId) ?? null
        : null,
    [detailApplicantId, allApplicants],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Compute relative-time labels after mount (hydration-safe).
  useEffect(() => {
    const labels: Record<string, string> = {};
    for (const a of allApplicants) {
      labels[a.id] = formatRelativeTime(a.appliedAt);
    }
    setAppliedAtLabels(labels);
  }, [allApplicants]);

  // Today's Priority Queue: top 10 pending applicants in a horizontally
  // scrollable rail. Sort logic mirrors the user's chosen `sortBy` so the
  // dropdown above the queue changes the order (Recommended = tier×match,
  // Score = pure matchScore, Recent = appliedAt desc, Tier = pure tier).
  const priorityQueue = useMemo(() => {
    const pool = allApplicants.filter((a) => a.status === 'pending');
    const sorted = [...pool];
    switch (sortBy) {
      case 'score':
        sorted.sort((a, b) => b.matchScore - a.matchScore);
        break;
      case 'recent':
        sorted.sort(
          (a, b) =>
            new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime(),
        );
        break;
      case 'tier':
        sorted.sort(
          (a, b) => TIER_WEIGHT[b.creator.tier] - TIER_WEIGHT[a.creator.tier],
        );
        break;
      case 'recommended':
      default:
        sorted.sort((a, b) => priorityScore(b) - priorityScore(a));
        break;
    }
    return sorted.slice(0, 10);
  }, [allApplicants, sortBy]);

  const filteredApplicants = useMemo(() => {
    let list = allApplicants.filter((a) => matchesTab(a.status, activeTab));

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (a) =>
          a.creator.name.toLowerCase().includes(q) ||
          a.creator.handle.toLowerCase().includes(q),
      );
    }

    switch (sortBy) {
      case 'score':
        list = [...list].sort((a, b) => b.matchScore - a.matchScore);
        break;
      case 'recent':
        list = [...list].sort(
          (a, b) =>
            new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime(),
        );
        break;
      case 'tier':
        list = [...list].sort(
          (a, b) => TIER_WEIGHT[b.creator.tier] - TIER_WEIGHT[a.creator.tier],
        );
        break;
      case 'recommended':
      default:
        list = [...list].sort((a, b) => priorityScore(b) - priorityScore(a));
        break;
    }

    return list;
  }, [allApplicants, activeTab, searchQuery, sortBy]);

  const byStatus = useMemo(() => countApplications(allApplicants), [allApplicants]);

  const tabs = useMemo(
    () => [
      { value: 'all', label: 'All', count: byStatus.all },
      { value: 'pending', label: 'Pending', count: byStatus.pending },
      { value: 'accepted', label: 'Approved', count: byStatus.accepted },
      { value: 'declined', label: 'Rejected', count: byStatus.declined },
      { value: 'shortlisted', label: 'Shortlist', count: byStatus.shortlisted },
    ],
    [byStatus],
  );

  const showToast = (message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2500);
  };

  const decide = async (application: MockApplication, decision: Decision) => {
    setPendingIds((current) => [...current, application.id]);

    const statusMap: Record<Decision, ApplicationStatus> = {
      accept: 'accepted',
      decline: 'declined',
      shortlist: 'shortlisted',
    };
    const optimistic = { ...application, status: statusMap[decision] };

    setAllApplicants((current) =>
      current.map((item) => (item.id === optimistic.id ? optimistic : item)),
    );

    try {
      const result = await api.merchant.decideApplication(application.id, decision);
      if (!result) throw new Error('Decision failed');

      setAllApplicants((current) =>
        current.map((item) => (item.id === result.id ? result : item)),
      );
      showToast(toastMessageForDecision(decision, result));
    } catch {
      setAllApplicants((current) =>
        current.map((item) => (item.id === application.id ? application : item)),
      );
      showToast('Unable to update application');
    } finally {
      setPendingIds((current) => current.filter((id) => id !== application.id));
    }
  };

  return (
    <div className="ap-page">
      {/*
        Compact top bar — replaces the verbose <PageHeader>. Only search
        lives here. Sort moves down to the priority-queue header (where it
        meaningfully changes what surfaces), and filter pills move down to
        the All Applicants header (where they meaningfully filter the grid).
      */}
      <header className="ap-top-bar">
        <div className="ap-top-bar-title">
          <p className="ap-top-bar-eyebrow">Talent Pipeline</p>
          <h1 className="ap-top-bar-h1">Applicants</h1>
          <span className="ap-top-bar-count">{byStatus.all} total</span>
        </div>

        <div className="ap-top-bar-controls" role="toolbar" aria-label="Search applicants">
          <label className="ap-search">
            <span className="ap-search-icon" aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="none">
                <circle cx="7" cy="7" r="5" />
                <path d="m11 11 3 3" />
              </svg>
            </span>
            <input
              type="search"
              className="ap-search-input"
              placeholder="Search by name or handle"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </label>
        </div>
      </header>

      <section className="ap-section">
        <div className="ap-stat-grid" aria-label="Applicant status totals">
          <StatTile label="All Applicants" value={byStatus.all} icon="users" tone="all" />
          <StatTile label="Pending" value={byStatus.pending} icon="clock" tone="pending" />
          <StatTile label="Approved" value={byStatus.accepted} icon="check" tone="accepted" />
          <StatTile label="Rejected" value={byStatus.declined} icon="x" tone="declined" />
        </div>

        {toastMessage ? (
          <div className="ap-toast" role="status" aria-live="polite">
            {toastMessage}
          </div>
        ) : null}

        {priorityQueue.length > 0 ? (
          <div className="ap-priority-section" aria-label="Today's priority queue">
            <header className="ap-section-head">
              <div className="ap-section-head-text">
                <p className="ap-section-eyebrow">Today’s Priority Queue</p>
                <p className="ap-section-meta">
                  Top {priorityQueue.length} pending — sorted by {SORT_LABEL[sortBy]} · scroll for more
                </p>
              </div>
              <label className="ap-sort">
                <span className="ap-sort-eyebrow">Sort</span>
                <select
                  className="ap-sort-select"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value as SortOption)}
                >
                  {(Object.keys(SORT_LABEL) as SortOption[]).map((option) => (
                    <option value={option} key={option}>
                      {SORT_LABEL[option]}
                    </option>
                  ))}
                </select>
              </label>
            </header>
            <div className="ap-priority-grid">
              {priorityQueue.map((applicant) => (
                <ApplicantCard
                  key={`priority-${applicant.id}`}
                  applicant={applicant}
                  appliedLabel={appliedAtLabels[applicant.id] ?? ''}
                  isPending={pendingIds.includes(applicant.id)}
                  onDecide={decide}
                  onOpenDetail={(a) => setDetailApplicantId(a.id)}
                  variant="priority"
                />
              ))}
            </div>
          </div>
        ) : null}

        <header className="ap-section-head">
          <div className="ap-section-head-text">
            <p className="ap-section-eyebrow">All Applicants</p>
            <p className="ap-section-meta">
              {filteredApplicants.length} of {byStatus.all} match current filters
            </p>
          </div>
          <div className="ap-filter-row">
            <FilterTabs
              tabs={tabs}
              value={activeTab}
              onChange={(value) => setActiveTab(value as ApplicantsTab)}
            />
          </div>
        </header>

        <div className="ap-list">
          {filteredApplicants.length === 0 ? (
            <EmptyState
              title="No applicants match"
              description="Try clearing the search or switching to a different status."
              ctaLabel="Reset filters"
              ctaHref="/merchant/applicants"
            />
          ) : (
            <div className="ap-applicant-grid">
              {filteredApplicants.map((applicant) => (
                <ApplicantCard
                  key={applicant.id}
                  applicant={applicant}
                  appliedLabel={appliedAtLabels[applicant.id] ?? ''}
                  isPending={pendingIds.includes(applicant.id)}
                  onDecide={decide}
                  onOpenDetail={(a) => setDetailApplicantId(a.id)}
                  variant="grid"
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <ApplicantDetailDialog
        applicant={detailApplicant}
        appliedLabel={
          detailApplicant ? appliedAtLabels[detailApplicant.id] ?? '' : ''
        }
        isPending={
          detailApplicant ? pendingIds.includes(detailApplicant.id) : false
        }
        onClose={() => setDetailApplicantId(null)}
        onDecide={decide}
      />
    </div>
  );
}
