"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { NewDisputeModal } from "@/components/disputes/NewDisputeModal";
import {
  EmptyState,
  FilterTabs,
  KPICard,
  PageHeader,
  StatusBadge,
  TierBadge,
} from "@/components/merchant/shared";
import { getDisputesForRole } from "@/lib/disputes/mock-disputes";
import type { Dispute } from "@/lib/disputes/types";
import { DISPUTE_REASON_LABELS } from "@/lib/disputes/types";
import "./disputes.css";

type DisputeTab =
  | "all"
  | "open"
  | "evidence_required"
  | "awaiting_response"
  | "resolved"
  | "escalated";

const SLA_WINDOW_HOURS = 72;

function formatAmount(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

function hoursFromNow(dateIso: string): number {
  const diffMs = new Date(dateIso).getTime() - Date.now();
  return Math.floor(diffMs / 3_600_000);
}

function slaDeadlineIso(dispute: Dispute): string {
  return new Date(
    new Date(dispute.createdAt).getTime() + SLA_WINDOW_HOURS * 3_600_000,
  ).toISOString();
}

function formatCountdown(hoursLeft: number): string {
  if (hoursLeft <= 0) return "Overdue";
  const days = Math.floor(hoursLeft / 24);
  const hours = hoursLeft % 24;
  if (days > 0) return `${days}d ${hours}h left`;
  return `${hours}h left`;
}

function isResolved(dispute: Dispute): boolean {
  return dispute.status === "resolved" || dispute.status === "closed";
}

function isEscalated(dispute: Dispute): boolean {
  const hoursOpen = Math.floor(
    (Date.now() - new Date(dispute.createdAt).getTime()) / 3_600_000,
  );
  return !isResolved(dispute) && (dispute.amount >= 100 || hoursOpen > 60);
}

function hasEvidenceGap(dispute: Dispute): boolean {
  return dispute.status === "awaiting_response" && dispute.evidence.length === 0;
}

function asStatus(dispute: Dispute): {
  status: "active" | "pending" | "resolved" | "closed";
  label: string;
} {
  if (dispute.status === "resolved") return { status: "resolved", label: "Resolved" };
  if (dispute.status === "closed") return { status: "closed", label: "Closed" };
  if (dispute.status === "under_review") {
    return { status: "active", label: "Under Review" };
  }
  if (dispute.status === "awaiting_response") {
    return { status: "pending", label: "Awaiting Response" };
  }
  return { status: "pending", label: "Open" };
}

function tierForName(name: string): "seed" | "explorer" | "operator" | "proven" | "closer" | "partner" {
  const tiers = ["seed", "explorer", "operator", "proven", "closer", "partner"] as const;
  const hash = Array.from(name).reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return tiers[hash % tiers.length];
}

export default function MerchantDisputesPage() {
  const [activeTab, setActiveTab] = useState<DisputeTab>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [localDisputes, setLocalDisputes] = useState<Dispute[]>([]);

  const disputes = useMemo(() => {
    return [...localDisputes, ...getDisputesForRole("merchant")];
  }, [localDisputes]);

  const filtered = useMemo(() => {
    if (activeTab === "all") return disputes;
    if (activeTab === "open") {
      return disputes.filter((d) => d.status === "open" || d.status === "under_review");
    }
    if (activeTab === "evidence_required") {
      return disputes.filter(hasEvidenceGap);
    }
    if (activeTab === "awaiting_response") {
      return disputes.filter((d) => d.status === "awaiting_response");
    }
    if (activeTab === "resolved") {
      return disputes.filter(isResolved);
    }
    return disputes.filter(isEscalated);
  }, [activeTab, disputes]);

  const kpis = useMemo(() => {
    const openCases = disputes.filter(
      (d) => d.status === "open" || d.status === "under_review" || d.status === "awaiting_response",
    );
    const slaAtRisk = openCases.filter((d) => {
      const hoursLeft = hoursFromNow(slaDeadlineIso(d));
      return hoursLeft > 0 && hoursLeft < 24;
    });

    const resolvedWithDuration = disputes.filter((d) => d.resolvedAt && isResolved(d));
    const avgResolutionDays = resolvedWithDuration.length
      ? Math.round(
          resolvedWithDuration.reduce((sum, d) => {
            return sum + (new Date(d.resolvedAt!).getTime() - new Date(d.createdAt).getTime()) / 86_400_000;
          }, 0) / resolvedWithDuration.length,
        )
      : 0;

    const resolvedWithOutcome = disputes.filter((d) => isResolved(d) && d.outcome);
    const merchantWins = resolvedWithOutcome.filter(
      (d) => d.outcome === "refund_merchant" || d.outcome === "dismissed",
    ).length;
    const winRate = resolvedWithOutcome.length
      ? Math.round((merchantWins / resolvedWithOutcome.length) * 100)
      : 0;

    return {
      openCases: openCases.length,
      slaAtRisk: slaAtRisk.length,
      avgResolution: avgResolutionDays > 0 ? `${avgResolutionDays} days` : "—",
      winRate: `${winRate}%`,
    };
  }, [disputes]);

  const tabs = useMemo(
    () => [
      { value: "all", label: "All", count: disputes.length },
      {
        value: "open",
        label: "Open",
        count: disputes.filter((d) => d.status === "open" || d.status === "under_review").length,
      },
      {
        value: "evidence_required",
        label: "Evidence Required",
        count: disputes.filter(hasEvidenceGap).length,
      },
      {
        value: "awaiting_response",
        label: "Awaiting Response",
        count: disputes.filter((d) => d.status === "awaiting_response").length,
      },
      {
        value: "resolved",
        label: "Resolved",
        count: disputes.filter(isResolved).length,
      },
      {
        value: "escalated",
        label: "Escalated",
        count: disputes.filter(isEscalated).length,
      },
    ],
    [disputes],
  );

  return (
    <div className="dl-page">
      <PageHeader
        eyebrow="INTEGRITY OPS"
        title="Disputes"
        subtitle="Review attribution disputes raised by creators or merchants. SLA tracked per case."
        action={
          <button
            className="dl-new-dispute-btn"
            type="button"
            onClick={() => setIsModalOpen(true)}
          >
            New Dispute
          </button>
        }
      />

      <section className="dl-kpi-grid" aria-label="Dispute KPIs">
        <KPICard label="Open Cases" value={kpis.openCases} delay={40} />
        <KPICard
          label="SLA at Risk"
          value={kpis.slaAtRisk}
          variant="accent"
          delta="Under 24h remaining"
          deltaPositive={false}
          delay={100}
        />
        <KPICard label="Avg Resolution Time" value={kpis.avgResolution} delay={160} />
        <KPICard label="Win Rate" value={kpis.winRate} delay={220} />
      </section>

      <div className="dl-tabs-wrap">
        <FilterTabs
          tabs={tabs}
          value={activeTab}
          onChange={(value) => setActiveTab(value as DisputeTab)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="dl-empty-wrap">
          <EmptyState
            title="No disputes right now"
            description="Cases that require your review will appear here with SLA countdown tracking."
          />
        </div>
      ) : (
        <div className="dl-list" role="list" aria-label="Dispute list">
          {filtered.map((dispute) => {
            const status = asStatus(dispute);
            const hoursLeft = hoursFromNow(slaDeadlineIso(dispute));
            const isRisk = hoursLeft > 0 && hoursLeft < 24;
            const subject = `${DISPUTE_REASON_LABELS[dispute.reason]} · ${dispute.campaignTitle}`;
            const counterparty = dispute.filedByRole === "merchant" ? dispute.creatorName : dispute.merchantName;

            return (
              <article key={dispute.id} className="dl-row" role="listitem">
                <div className="dl-row-main">
                  <p className="dl-case-id">{dispute.id}</p>
                  <h2 className="dl-subject">{subject}</h2>

                  <div className="dl-counterparty-row">
                    <span className="dl-counterparty-name">{counterparty}</span>
                    <TierBadge tier={tierForName(counterparty)} />
                  </div>
                </div>

                <div className="dl-status-wrap">
                  <StatusBadge status={status.status}>{status.label}</StatusBadge>
                  <span className={`dl-sla-chip${isRisk ? " dl-sla-chip--risk" : ""}`}>
                    {formatCountdown(hoursLeft)}
                  </span>
                </div>

                <p className="dl-amount">{formatAmount(dispute.amount)}</p>

                <div className="dl-cta-wrap">
                  <Link href={`/merchant/disputes/${dispute.id}`} className="dl-review-btn" aria-label={`Review case ${dispute.id}`}>
                    Review <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <NewDisputeModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        filedByRole="merchant"
        filedBy="Flamingo Estate NYC"
        onCreated={(created) => setLocalDisputes((prev) => [created, ...prev])}
      />
    </div>
  );
}
