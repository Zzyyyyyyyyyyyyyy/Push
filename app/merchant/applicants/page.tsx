"use client";

import { useMemo, useState } from "react";
import { merchantMock } from "@/lib/data/api-client";
import type { ApplicationStatus, MockApplication } from "@/lib/data/mock-applications";
import { EmptyState, FilterTabs, PageHeader, StatusBadge, TierBadge } from "@/components/merchant/shared";
import "./applicants.css";

type ApplicantsTab = "all" | "pending" | "approved" | "rejected" | "shortlist";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const second = parts[1]?.[0] ?? "";
  return `${first}${second}`.toUpperCase();
}

function formatRoi(applicant: MockApplication): string {
  const roi = applicant.creator.conversionRate * 100;
  return `${roi >= 0 ? "+" : ""}${roi.toFixed(1)}%`;
}

function toSharedStatus(status: ApplicationStatus): { status: "active" | "closed" | "pending" | "resolved"; label: string } {
  switch (status) {
    case "accepted":
      return { status: "active", label: "Approved" };
    case "declined":
      return { status: "closed", label: "Rejected" };
    case "shortlisted":
      return { status: "resolved", label: "Shortlist" };
    default:
      return { status: "pending", label: "Pending" };
  }
}

function ApplicantsListClient() {
  const [activeTab, setActiveTab] = useState<ApplicantsTab>("all");
  const [refreshKey, setRefreshKey] = useState(0);

  const allApplicants = useMemo(() => merchantMock.getApplicants({ page: 1, limit: 200 }).data, [refreshKey]);

  const tabCounts = useMemo(() => {
    const pending = allApplicants.filter((applicant) => applicant.status === "pending").length;
    const approved = allApplicants.filter((applicant) => applicant.status === "accepted").length;
    const rejected = allApplicants.filter((applicant) => applicant.status === "declined").length;
    const shortlist = allApplicants.filter((applicant) => applicant.status === "shortlisted").length;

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
      { value: "all", label: "All", count: tabCounts.all },
      { value: "pending", label: "Pending", count: tabCounts.pending },
      { value: "approved", label: "Approved", count: tabCounts.approved },
      { value: "rejected", label: "Rejected", count: tabCounts.rejected },
      { value: "shortlist", label: "Shortlist", count: tabCounts.shortlist },
    ],
    [tabCounts],
  );

  const filteredApplicants = useMemo(() => {
    if (activeTab === "all") return allApplicants;
    if (activeTab === "pending") return allApplicants.filter((applicant) => applicant.status === "pending");
    if (activeTab === "approved") return allApplicants.filter((applicant) => applicant.status === "accepted");
    if (activeTab === "rejected") return allApplicants.filter((applicant) => applicant.status === "declined");
    return allApplicants.filter((applicant) => applicant.status === "shortlisted");
  }, [activeTab, allApplicants]);

  const decide = (id: string, decision: "accept" | "decline") => {
    merchantMock.decideApplication(id, decision);
    setRefreshKey((value) => value + 1);
  };

  return (
    <section className="ap-section">
      <div className="ap-filter-row">
        <FilterTabs
          tabs={tabs}
          value={activeTab}
          onChange={(value) => setActiveTab(value as ApplicantsTab)}
        />
      </div>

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

              return (
                <article key={applicant.id} className="ap-card">
                  <div className="ap-card-main">
                    <div className="ap-avatar" aria-hidden="true">
                      {initials(applicant.creator.name)}
                    </div>

                    <div className="ap-identity">
                      <h2 className="ap-name">{applicant.creator.name}</h2>
                      <p className="ap-meta">NYC · {applicant.creator.handle}</p>
                      <div className="ap-badges">
                        <TierBadge tier={applicant.creator.tier} />
                        <StatusBadge status={mappedStatus.status}>{mappedStatus.label}</StatusBadge>
                      </div>
                    </div>

                    <div className="ap-roi">
                      <span className="ap-roi-value">{formatRoi(applicant)}</span>
                      <span className="ap-roi-label">HIST. ROI</span>
                    </div>
                  </div>

                  <div className="ap-actions">
                    <button type="button" className="btn-primary ap-action-btn" onClick={() => decide(applicant.id, "accept")}>
                      Accept
                    </button>
                    <button type="button" className="btn-ghost ap-action-btn" onClick={() => decide(applicant.id, "decline")}>
                      Reject
                    </button>
                    <a href={`/merchant/applicants?view=${applicant.id}`} className="btn-secondary ap-action-btn ap-action-link">
                      View
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default function MerchantApplicantsPage() {
  return (
    <div className="ap-page">
      <PageHeader
        eyebrow="TALENT PIPELINE"
        title="Applicants"
        subtitle="Review creators applying to your campaigns. Approve or reject within SLA."
        action={
          <button type="button" className="btn-secondary ap-export-btn">
            Export CSV
          </button>
        }
      />
      <ApplicantsListClient />
    </div>
  );
}
