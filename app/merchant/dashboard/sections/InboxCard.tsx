import Link from "next/link";
import type { JSX } from "react";

import type { InboxPreview } from "../types";
import "./inbox-card.css";

interface InboxCardProps {
  conversations: InboxPreview[];
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

export function InboxCard({ conversations }: InboxCardProps): JSX.Element {
  const visibleConversations = conversations.slice(0, 5);

  return (
    <section className="ib-card" aria-labelledby="ib-title">
      <div className="ib-header">
        <p className="ib-eyebrow" id="ib-title">
          INBOX
        </p>
        <Link
          className="ib-more-link"
          href="/merchant/messages"
          aria-label="View all messages"
        >
          <span aria-hidden="true">↗</span>
        </Link>
      </div>

      {visibleConversations.length > 0 ? (
        <div className="ib-avatar-row" aria-label="Recent conversations">
          {visibleConversations.map((conversation) => {
            const variantClass = conversation.active
              ? "ib-avatar--active"
              : "ib-avatar--ghost";

            const messagesHref = `/merchant/messages?creator=${encodeURIComponent(
              conversation.creatorHandle.replace(/^@/, ""),
            )}`;
            return (
              <Link
                className={`ib-avatar ${variantClass}`}
                key={conversation.creatorHandle}
                href={messagesHref}
                aria-label={`Open conversation with ${conversation.creatorName}`}
                title={`${conversation.creatorName} — ${conversation.creatorHandle}`}
              >
                <span className="ib-avatar__initials">
                  {getInitials(conversation.creatorName)}
                </span>
                {conversation.active ? (
                  <span className="ib-avatar__dot" aria-hidden="true" />
                ) : null}
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="ib-empty">
          <p className="ib-empty-title">No conversations yet</p>
          <p className="ib-empty-description">
            Creator messages will appear here once you accept applicants.
          </p>
          <Link className="ib-empty-cta" href="/merchant/messages">
            Open messages
          </Link>
        </div>
      )}
    </section>
  );
}
