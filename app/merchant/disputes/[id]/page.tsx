"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  PageHeader,
  ProgressBar,
  StatusBadge,
  TierBadge,
} from "@/components/merchant/shared";
import { getDisputeById } from "@/lib/disputes/mock-disputes";
import type { Dispute, DisputeEvent } from "@/lib/disputes/types";
import {
  DISPUTE_REASON_LABELS,
  DISPUTE_STATUS_LABELS,
} from "@/lib/disputes/types";
import "./dispute-detail.css";

const SLA_WINDOW_HOURS = 72;

function formatAmount(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function hoursFromNow(iso: string): number {
  return Math.floor((new Date(iso).getTime() - Date.now()) / 3_600_000);
}

function daysAgo(iso: string): number {
  return Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000),
  );
}

function getSlaMeta(dispute: Dispute): {
  hoursLeft: number;
  percentLeft: number;
  isRisk: boolean;
} {
  const opened = new Date(dispute.createdAt).getTime();
  const deadline = opened + SLA_WINDOW_HOURS * 3_600_000;
  const hoursLeft = Math.floor((deadline - Date.now()) / 3_600_000);
  const percentLeft = Math.max(
    0,
    Math.min(100, Math.round(((deadline - Date.now()) / (SLA_WINDOW_HOURS * 3_600_000)) * 100)),
  );
  const isRisk = hoursLeft > 0 && hoursLeft < 24;
  return { hoursLeft, percentLeft, isRisk };
}

function statusForBadge(dispute: Dispute): {
  status: "active" | "pending" | "resolved" | "closed";
  label: string;
} {
  if (dispute.status === "resolved") return { status: "resolved", label: "Resolved" };
  if (dispute.status === "closed") return { status: "closed", label: "Closed" };
  if (dispute.status === "under_review") {
    return { status: "active", label: DISPUTE_STATUS_LABELS[dispute.status] };
  }
  return { status: "pending", label: DISPUTE_STATUS_LABELS[dispute.status] };
}

function tierForName(name: string): "seed" | "explorer" | "operator" | "proven" | "closer" | "partner" {
  const tiers = ["seed", "explorer", "operator", "proven", "closer", "partner"] as const;
  const hash = Array.from(name).reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return tiers[hash % tiers.length];
}

function ctaLabel(dispute: Dispute): string {
  if (dispute.status === "open" || dispute.status === "awaiting_response") {
    return "Submit Response";
  }
  return "Escalate to Platform";
}

function timelineEvents(dispute: Dispute): DisputeEvent[] {
  return [...dispute.events].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
}

function uploadType(filename: string): string {
  const parts = filename.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : "FILE";
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MerchantDisputeDetailPage() {
  const params = useParams<{ id: string }>();
  const dispute = getDisputeById(params.id);
  const [files, setFiles] = useState<File[]>([]);
  const [comment, setComment] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);

  if (!dispute) {
    return (
      <div className="dd-not-found">
        <h1>Dispute not found</h1>
        <Link href="/merchant/disputes">Back to disputes</Link>
      </div>
    );
  }

  const subject = `${DISPUTE_REASON_LABELS[dispute.reason]} · ${dispute.campaignTitle}`;
  const counterpart = dispute.filedByRole === "merchant" ? dispute.creatorName : dispute.merchantName;
  const status = statusForBadge(dispute);
  const sla = getSlaMeta(dispute);
  const events = useMemo(() => timelineEvents(dispute), [dispute]);
  const decisions = useMemo(
    () =>
      events.filter(
        (event) =>
          event.authorRole === "admin" ||
          event.type === "admin_decision" ||
          event.type === "status_change",
      ),
    [events],
  );

  function onFilePick(next: FileList | null) {
    if (!next?.length) return;
    setFiles((prev) => [...prev, ...Array.from(next)]);
  }

  function onDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragOver(false);
    onFilePick(event.dataTransfer.files);
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function onSubmitEvidence(event: React.FormEvent) {
    event.preventDefault();
    setComment("");
    setFiles([]);
  }

  return (
    <div className="dd-page">
      <div className="dd-back-link-wrap">
        <Link href="/merchant/disputes" className="dd-back-link">
          ← Back to Disputes
        </Link>
      </div>

      <div className="dd-layout">
        <main className="dd-main">
          <PageHeader
            eyebrow={`CASE • ${dispute.id}`}
            title={subject}
            subtitle={`${formatDate(dispute.createdAt)} • ${counterpart}`}
          />

          <section className="dd-section">
            <h2 className="dd-section-title">Summary</h2>
            <div className="dd-summary-grid">
              <article className="dd-summary-card">
                <p className="dd-summary-label">Brief</p>
                <p className="dd-summary-copy">{dispute.description}</p>
              </article>
              <article className="dd-summary-card">
                <p className="dd-summary-label">Original Conversion Event</p>
                <p className="dd-summary-copy">{dispute.campaignTitle}</p>
              </article>
              <article className="dd-summary-card">
                <p className="dd-summary-label">Amount</p>
                <p className="dd-summary-amount">{formatAmount(dispute.amount)}</p>
              </article>
            </div>
          </section>

          <section className="dd-section">
            <h2 className="dd-section-title">Evidence Timeline</h2>
            <div className="dd-timeline">
              {events.map((event) => (
                <article key={event.id} className="dd-timeline-item">
                  <p className="dd-timeline-time">{formatDateTime(event.createdAt)}</p>
                  <div className="dd-timeline-content">
                    <p className="dd-timeline-author">{event.authorName}</p>
                    <p className="dd-timeline-message">{event.message}</p>

                    {event.evidence?.length ? (
                      <div className="dd-attachment-grid">
                        {event.evidence.map((attachment) => (
                          <div key={attachment.id} className="dd-attachment-card">
                            <p className="dd-attachment-name">{attachment.label}</p>
                            <p className="dd-attachment-meta">
                              {attachment.type.toUpperCase()} · External · {formatDate(attachment.uploadedAt)}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="dd-section">
            <h2 className="dd-section-title">Upload New Evidence</h2>
            <form className="dd-upload-form" onSubmit={onSubmitEvidence}>
              <div
                className={`dd-dropzone${isDragOver ? " dd-dropzone--drag" : ""}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={onDrop}
              >
                <p className="dd-dropzone-title">Drag and drop evidence files</p>
                <p className="dd-dropzone-sub">PNG, JPG, PDF up to 10MB each</p>
                <label className="dd-dropzone-input-label" htmlFor="dd-evidence-upload">
                  Select Files
                </label>
                <input
                  id="dd-evidence-upload"
                  className="dd-dropzone-input"
                  type="file"
                  multiple
                  onChange={(event) => onFilePick(event.target.files)}
                />
              </div>

              {files.length > 0 ? (
                <div className="dd-upload-files">
                  {files.map((file, index) => (
                    <article key={`${file.name}-${index}`} className="dd-upload-file-row">
                      <div>
                        <p className="dd-upload-file-name">{file.name}</p>
                        <p className="dd-upload-file-meta">
                          {uploadType(file.name)} · {formatFileSize(file.size)}
                        </p>
                      </div>
                      <button
                        className="dd-file-remove"
                        type="button"
                        onClick={() => removeFile(index)}
                        aria-label={`Remove ${file.name}`}
                      >
                        Remove
                      </button>
                    </article>
                  ))}
                </div>
              ) : null}

              <textarea
                className="dd-comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Add context for reviewers (optional)"
              />

              <button className="dd-submit-evidence" type="submit">
                Submit Evidence
              </button>
            </form>
          </section>

          <section className="dd-section">
            <h2 className="dd-section-title">Decision Log</h2>
            {decisions.length === 0 ? (
              <p className="dd-decision-empty">No platform decisions recorded yet.</p>
            ) : (
              <div className="dd-decision-list">
                {decisions.map((entry) => (
                  <article key={entry.id} className="dd-decision-item">
                    <p className="dd-decision-head">
                      <span>{entry.authorName}</span>
                      <span>{formatDateTime(entry.createdAt)}</span>
                    </p>
                    <p className="dd-decision-message">{entry.message}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>

        <aside className="dd-side">
          <div className="dd-sticky-card">
            <p className="dd-side-eyebrow">DISPUTE STATUS</p>
            <StatusBadge status={status.status}>{status.label}</StatusBadge>

            <p className="dd-side-amount">{formatAmount(dispute.amount)}</p>

            <p className={`dd-sla-countdown${sla.isRisk ? " dd-sla-countdown--risk" : ""}`}>
              {sla.hoursLeft <= 0
                ? "SLA overdue"
                : `${Math.floor(sla.hoursLeft / 24)}d ${sla.hoursLeft % 24}h remaining`}
            </p>

            <ProgressBar
              value={sla.percentLeft}
              max={100}
              color={sla.percentLeft < 20 ? "primary" : "tertiary"}
              height={4}
            />

            <hr className="dd-divider" />

            <button className="dd-primary-cta" type="button">
              {ctaLabel(dispute)}
            </button>
            <button className="dd-ghost-cta" type="button">
              Download case file
            </button>

            <p className="dd-side-meta">
              Opened by {dispute.filedBy} <TierBadge tier={tierForName(dispute.filedBy)} /> · {daysAgo(dispute.createdAt)} days ago
            </p>
          </div>
        </aside>
      </div>

      <div className="dd-bottom-bar">
        <p className="dd-bottom-amount">{formatAmount(dispute.amount)}</p>
        <button className="dd-primary-cta" type="button">
          {ctaLabel(dispute)}
        </button>
      </div>
    </div>
  );
}
