"use client";

import { type ReactNode } from "react";

export type ChecklistItemStatus = "locked" | "active" | "done" | "skipped";

interface ChecklistItemProps {
  index: number;
  total: number;
  title: string;
  description: string;
  status: ChecklistItemStatus;
  children?: ReactNode;
  isExpanded?: boolean;
  onExpand?: () => void;
}

const STATUS_LABELS: Record<ChecklistItemStatus, string> = {
  locked: "Pending",
  active: "Current",
  done: "Done",
  skipped: "Skipped",
};

export function ChecklistItem({
  index,
  total,
  title,
  description,
  status,
  children,
  isExpanded,
  onExpand,
}: ChecklistItemProps) {
  const isInteractive = status === "active" || status === "done";

  return (
    <article
      className={[
        "chk-card",
        `chk-card--${status}`,
        isExpanded ? "chk-card--expanded" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <button
        aria-disabled={!isInteractive}
        aria-expanded={isExpanded}
        className="chk-card__header"
        disabled={!isInteractive}
        onClick={isInteractive ? onExpand : undefined}
        type="button"
      >
        <div className="chk-card__meta">
          <p className="eyebrow eyebrow--marketing chk-card__eyebrow">
            (STEP {String(index).padStart(2, "0")})
          </p>
          <span className={`chk-card__status chk-card__status--${status}`} />
        </div>

        <div className="chk-card__copy">
          <h3 className="chk-card__title">{title}</h3>
          <p className="chk-card__description">{description}</p>
        </div>

        <div className="chk-card__footer">
          <span className="chk-card__label">
            {STATUS_LABELS[status]} · {index}/{total}
          </span>
          {isInteractive ? (
            <span aria-hidden="true" className="chk-card__toggle">
              {isExpanded ? "Close" : "Open"}
            </span>
          ) : null}
        </div>
      </button>

      {isExpanded && children ? <div className="chk-card__body">{children}</div> : null}
    </article>
  );
}
