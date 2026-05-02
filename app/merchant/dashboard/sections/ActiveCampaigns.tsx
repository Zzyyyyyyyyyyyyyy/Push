"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Campaign } from "../types";
import "./active-campaigns.css";

type ActiveCampaignsProps = {
  campaigns: Campaign[];
};

function formatTimestamp(date: Date) {
  const day = date.toLocaleDateString("en-GB", { day: "2-digit" });
  const month = date.toLocaleDateString("en-GB", { month: "short" });
  const time = date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return `${day} ${month} · ${time}`;
}

function getDotClass(category?: string | null) {
  if (category === "story") return "ac-campaign-dot ac-campaign-dot--story";
  if (category === "reel") return "ac-campaign-dot ac-campaign-dot--reel";
  return "ac-campaign-dot ac-campaign-dot--default";
}

export function ActiveCampaigns({ campaigns }: ActiveCampaignsProps) {
  const [timestamp, setTimestamp] = useState("");

  const activeCampaigns = useMemo(
    () =>
      campaigns
        .filter((campaign) => campaign.status === "active")
        .sort(
          (a, b) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime(),
        )
        .slice(0, 3),
    [campaigns],
  );

  useEffect(() => {
    setTimestamp(formatTimestamp(new Date()));
  }, []);

  return (
    <section className="ac-card" aria-labelledby="active-campaigns-title">
      <header className="ac-header">
        <h2 id="active-campaigns-title" className="ac-eyebrow">
          Active Campaigns
        </h2>
        {/* Keep the server fallback empty and fill the localized timestamp after mount to avoid hydration drift. */}
        <time className="ac-timestamp" suppressHydrationWarning>
          {timestamp}
        </time>
        <Link
          className="ac-more"
          href="/merchant/campaigns"
          aria-label="View all campaigns"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="ac-more-icon"
            fill="none"
          >
            <path
              d="M3 8h10M9 4l4 4-4 4"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
          </svg>
        </Link>
      </header>

      {activeCampaigns.length > 0 ? (
        <div className="ac-list" role="list">
          {activeCampaigns.map((campaign) => (
            <article className="ac-row" key={campaign.id} role="listitem">
              <span
                className={getDotClass(campaign.category)}
                aria-hidden="true"
              />
              <h3 className="ac-title">{campaign.title}</h3>
              <span className="ac-chip">Active</span>
            </article>
          ))}
        </div>
      ) : (
        <div className="ac-empty">
          <p className="ac-empty-eyebrow">No Campaigns Yet</p>
          <p className="ac-empty-body">
            Launch a campaign to start receiving creator applications.
          </p>
          <Link className="ac-empty-action" href="/merchant/campaigns">
            View Campaigns
          </Link>
        </div>
      )}
    </section>
  );
}
