'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '@/lib/data/api-client';
import type {
  ApplicationStatus,
  MockApplication,
} from '@/lib/data/mock-applications';
import {
  EmptyState,
  FilterTabs,
  PageHeader,
  StatusBadge,
  TierBadge,
} from '@/components/merchant/shared';
import './applicants.css';

type ApplicantsTab = 'all' | 'pending' | 'approved' | 'rejected' | 'shortlist';
type Decision = 'accept' | 'decline' | 'shortlist';

interface ApplicantsPageClientProps {
  initialApplicants: MockApplication[];
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const second = parts[1]?.[0] ?? '';
  return `${first}${second}`.toUpperCase();
}

function formatRoi(applicant: MockApplication): string {
  const roi = applicant.creator.conversionRate * 100;
  return `${roi >= 0 ? '+' : ''}${roi.toFixed(1)}%`;
}

function toSharedStatus(
  status: ApplicationStatus,
): { status: 'active' | 'closed' | 'pending' | 'resolved'; label: string } {
  switch (status) {
    case 'accepted':
      return { status: 'active', label: 'Approved' };
    case 'declined':
      return { status: 'closed', label: 'Rejected' };
    case 'shortlisted':
      return { status: 'resolved', label: 'Shortlist' };
    default:
      return { status: 'pending', label: 'Pending' };
  }
}

function matchesTab(status: ApplicationStatus, tab: ApplicantsTab): boolean {
  switch (tab) {
    case 'pending':
      return status === 'pending';
    case 'approved':
      return status === 'accepted';
    case 'rejected':
      return status === 'declined';
    case 'shortlist':
      return status === 'shortlisted';
    default:
      return true;
  }
}

function hasQrCode(value: unknown): value is MockApplication & { qr_code: unknown } {
  return Boolean(value && typeof value === 'object' && 'qr_code' in value);
}

function toastMessageForDecision(decision: Decision, response: unknown): string {
  if (hasQrCode(response) && response.qr_code) {
    return 'QR generated';
  }

  switch (decision) {
    case 'accept':
      return 'Application approved';
    case 'decline':
      return 'Application rejected';
    default:
      return 'Application shortlisted';
  }
}

export default function ApplicantsPageClient({
  initialApplicants,
}: ApplicantsPageClientProps) {
  const [activeTab, setActiveTab] = useState<ApplicantsTab>('all');
  const [allApplicants, setAllApplicants] = useState(initialApplicants);
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const filteredApplicants = useMemo(
    () => allApplicants.filter((application) => matchesTab(application.status, activeTab)),
    [activeTab, allApplicants],
  );

  const tabCounts = useMemo(() => {
    const pending = allApplicants.filter((applicant) => applicant.status === 'pending').length;
    const approved = allApplicants.filter((applicant) => applicant.status === 'accepted').length;
    const rejected = allApplicants.filter((applicant) => applicant.status === 'declined').length;
    const shortlist = allApplicants.filter((applicant) => applicant.status === 'shortlisted').length;

    return {
      all: allApplicants.length,
      pending,
      approved,
      rejected,
      shortlist,
    };
  }, [allApplicants]);

  const tabs = useMemo(
    () => [
      { value: 'all', label: 'All', count: tabCounts.all },
      { value: 'pending', label: 'Pending', count: tabCounts.pending },
      { value: 'approved', label: 'Approved', count: tabCounts.approved },
      { value: 'rejected', label: 'Rejected', count: tabCounts.rejected },
      { value: 'shortlist', label: 'Shortlist', count: tabCounts.shortlist },
    ],
    [tabCounts],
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

      if (!result) {
        throw new Error('Decision failed');
      }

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
      <PageHeader
        eyebrow="TALENT PIPELINE"
        title="Applicants"
        subtitle="Review creators applying to your campaigns. Approve, shortlist, or reject without leaving the queue."
      />

      <section className="ap-section">
        <div className="ap-filter-row">
          <FilterTabs
            tabs={tabs}
            value={activeTab}
            onChange={(value) => setActiveTab(value as ApplicantsTab)}
          />
        </div>

        {toastMessage ? (
          <div className="ap-toast" role="status" aria-live="polite">
            {toastMessage}
          </div>
        ) : null}

        <div className="ap-list">
          {filteredApplicants.length === 0 ? (
            <EmptyState
              title="No applicants yet"
              description="You have no creator applications yet. Publish a campaign to start receiving applicants."
              ctaLabel="Create a campaign"
              ctaHref="/merchant/campaigns/new"
            />
          ) : (
            <div className="ap-card-grid">
              {filteredApplicants.map((applicant) => {
                const mappedStatus = toSharedStatus(applicant.status);
                const isPending = pendingIds.includes(applicant.id);

                return (
                  <article key={applicant.id} className="ap-card">
                    <div className="ap-card-main">
                      <div className="ap-avatar" aria-hidden="true">
                        {initials(applicant.creator.name)}
                      </div>

                      <div className="ap-identity">
                        <h2 className="ap-name">{applicant.creator.name}</h2>
                        <p className="ap-meta">
                          {applicant.campaignName} · {applicant.creator.handle}
                        </p>
                        <div className="ap-badges">
                          <TierBadge tier={applicant.creator.tier} />
                          <StatusBadge status={mappedStatus.status}>
                            {mappedStatus.label}
                          </StatusBadge>
                        </div>
                      </div>

                      <div className="ap-roi">
                        <span className="ap-roi-value">{formatRoi(applicant)}</span>
                        <span className="ap-roi-label">HIST. ROI</span>
                      </div>
                    </div>

                    <div className="ap-actions">
                      <button
                        type="button"
                        className="btn-primary ap-action-btn"
                        disabled={isPending || applicant.status === 'accepted'}
                        onClick={() => void decide(applicant, 'accept')}
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        className="btn-secondary ap-action-btn"
                        disabled={isPending || applicant.status === 'shortlisted'}
                        onClick={() => void decide(applicant, 'shortlist')}
                      >
                        Shortlist
                      </button>
                      <button
                        type="button"
                        className="btn-ghost ap-action-btn"
                        disabled={isPending || applicant.status === 'declined'}
                        onClick={() => void decide(applicant, 'decline')}
                      >
                        Reject
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
