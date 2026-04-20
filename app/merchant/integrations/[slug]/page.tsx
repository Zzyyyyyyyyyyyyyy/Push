import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader, StatusBadge } from "@/components/merchant/shared";
import ConnectButton from "./ConnectButton";
import "../integrations.css";

type IntegrationCategory = "POS" | "Payments" | "Analytics" | "CRM";
type IntegrationStatus = "connected" | "available" | "coming_soon";

interface IntegrationDetail {
  slug: string;
  name: string;
  tagline: string;
  category: IntegrationCategory;
  status: IntegrationStatus;
  description: string;
  overview: string;
  supportedEvents: string[];
  dataItems: string[];
  apiVersion: string;
  pricingTier: string;
  lastSync: string;
  supportUrl: string;
}

const INTEGRATIONS: IntegrationDetail[] = [
  {
    slug: "stripe",
    name: "Stripe",
    tagline: "Payments you can reconcile in real time.",
    category: "Payments",
    status: "connected",
    description: "Sync charges, refunds, and payout events into Push attribution reporting.",
    overview:
      "Push ingests Stripe lifecycle events and maps each payment touchpoint back to campaign source and creator partner.",
    supportedEvents: ["charge.succeeded", "charge.refunded", "payout.paid"],
    dataItems: ["Customer email", "Transaction amount", "Payment status", "Payment method"],
    apiVersion: "2025-06-30",
    pricingTier: "Growth",
    lastSync: "2026-04-18 14:32 UTC",
    supportUrl: "https://docs.stripe.com",
  },
  {
    slug: "square",
    name: "Square",
    tagline: "Unify in-store and online payment signals.",
    category: "Payments",
    status: "available",
    description: "Capture card-present and card-not-present revenue in one attribution timeline.",
    overview:
      "Push combines Square payments and order context so in-store conversion can be compared with online traffic and campaigns.",
    supportedEvents: ["payment.updated", "refund.updated", "order.updated"],
    dataItems: ["Order ID", "Location ID", "Net revenue", "Payment channel"],
    apiVersion: "2025-10-17",
    pricingTier: "Starter",
    lastSync: "Never",
    supportUrl: "https://developer.squareup.com/docs",
  },
  {
    slug: "shopify",
    name: "Shopify",
    tagline: "Track storefront conversion from click to checkout.",
    category: "POS",
    status: "connected",
    description: "Map campaign traffic to storefront sessions, carts, and completed checkouts.",
    overview:
      "Push links Shopify storefront behavior and order outcomes to creator traffic, giving a single attribution trail from visit to purchase.",
    supportedEvents: ["orders/create", "orders/updated", "checkouts/create"],
    dataItems: ["Shop domain", "Order value", "Discount code", "Landing source"],
    apiVersion: "2025-07",
    pricingTier: "Starter",
    lastSync: "2026-04-18 14:29 UTC",
    supportUrl: "https://shopify.dev/docs",
  },
  {
    slug: "toast",
    name: "Toast",
    tagline: "Bring restaurant POS orders into Push.",
    category: "POS",
    status: "coming_soon",
    description: "Connect menu, ticket, and tender data to campaign-level attribution for locations.",
    overview:
      "Push will stream Toast order-close and payment events so local store performance can be attributed to influencer and ad spend.",
    supportedEvents: ["orders.closed", "payments.completed", "refunds.created"],
    dataItems: ["Restaurant ID", "Ticket total", "Order channel", "Service mode"],
    apiVersion: "v2",
    pricingTier: "Scale",
    lastSync: "Never",
    supportUrl: "https://doc.toasttab.com",
  },
  {
    slug: "klaviyo",
    name: "Klaviyo",
    tagline: "Tie retention automations back to paid channels.",
    category: "CRM",
    status: "available",
    description: "Push audience, campaign, and flow outcomes into attribution alongside paid spend.",
    overview:
      "Push adds Klaviyo campaign and flow outcomes to paid channel reporting, showing where lifecycle messaging lifts conversion.",
    supportedEvents: ["campaign.sent", "flow.completed", "profile.updated"],
    dataItems: ["Profile ID", "Flow revenue", "List membership", "Campaign ID"],
    apiVersion: "2025-01-15",
    pricingTier: "Growth",
    lastSync: "Never",
    supportUrl: "https://developers.klaviyo.com",
  },
  {
    slug: "google-analytics",
    name: "Google Analytics",
    tagline: "Validate attribution with analytics sessions.",
    category: "Analytics",
    status: "available",
    description: "Join GA4 session and conversion events to Push campaign touchpoints and ROAS views.",
    overview:
      "Push compares GA4 session and event data against campaign-attributed conversions to validate channel quality and drop-off points.",
    supportedEvents: ["session_start", "purchase", "generate_lead"],
    dataItems: ["Session source", "Landing page", "Conversion value", "Device category"],
    apiVersion: "GA4 Data API v1",
    pricingTier: "Starter",
    lastSync: "Never",
    supportUrl: "https://developers.google.com/analytics",
  },
];

const STEP_COPY = [
  {
    title: "Authenticate",
    description: "Authorize Push with read access for events and transaction metadata.",
  },
  {
    title: "Map events",
    description: "Match provider events to Push conversion and attribution signal types.",
  },
  {
    title: "Validate sync",
    description: "Confirm live payloads in Push and publish the integration to production.",
  },
] as const;

function badgeMeta(status: IntegrationStatus) {
  if (status === "connected") {
    return { badge: "active" as const, label: "Connected", sideLabel: "connected" };
  }

  return {
    badge: status === "coming_soon" ? ("draft" as const) : ("paused" as const),
    label: status === "coming_soon" ? "Coming soon" : "Available",
    sideLabel: "disconnected",
  };
}

function IntegrationGlyph({ slug }: { slug: string }) {
  if (slug === "stripe") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="3" y="3" width="26" height="26" stroke="var(--dark)" strokeWidth="2" fill="none" />
        <path d="M10 13H22M10 19H18" stroke="var(--primary)" strokeWidth="3" strokeLinecap="square" />
      </svg>
    );
  }

  if (slug === "shopify") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M8 10H24L22 26H10L8 10Z" stroke="var(--dark)" strokeWidth="2" fill="none" />
        <path d="M12 10C12 7.8 13.8 6 16 6C18.2 6 20 7.8 20 10" stroke="var(--primary)" strokeWidth="2" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <rect x="7" y="7" width="18" height="18" stroke="var(--dark)" strokeWidth="2" fill="none" />
      <path d="M10 16H22" stroke="var(--primary)" strokeWidth="2" />
    </svg>
  );
}

function StepIcon({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <rect x="6" y="8" width="20" height="16" stroke="var(--dark)" strokeWidth="2" fill="none" />
        <path d="M12 16L15 19L20 13" stroke="var(--primary)" strokeWidth="2" fill="none" />
      </svg>
    );
  }

  if (index === 1) {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M8 10H24M8 16H24M8 22H18" stroke="var(--dark)" strokeWidth="2" />
        <circle cx="24" cy="22" r="2" fill="var(--primary)" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M6 16H26" stroke="var(--dark)" strokeWidth="2" />
      <path d="M18 10L26 16L18 22" stroke="var(--primary)" strokeWidth="2" fill="none" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 8L6.2 11.2L13 4.5" stroke="var(--primary)" strokeWidth="1.8" fill="none" />
    </svg>
  );
}

export default function IntegrationDetailPage({ params }: { params: { slug: string } }) {
  const integration = INTEGRATIONS.find((item) => item.slug === params.slug);

  if (!integration) {
    notFound();
  }

  const meta = badgeMeta(integration.status);
  const isConnected = integration.status === "connected";

  return (
    <div className="int-page">
      <PageHeader
        eyebrow={`INTEGRATION · ${integration.slug.toUpperCase()}`}
        title={integration.name}
        subtitle={integration.tagline}
        action={<ConnectButton name={integration.name} initialConnected={isConnected} />}
      />

      <div className="int-detail-grid">
        <div className="int-detail-main">
          <section className="int-panel">
            <div className="int-overview-head">
              <div className="int-logo-container" aria-label={`${integration.name} logo`}>
                <IntegrationGlyph slug={integration.slug} />
              </div>
              <div>
                <h2>Overview</h2>
                <p>{integration.overview}</p>
              </div>
            </div>
            <h3>Supported events</h3>
            <ul className="int-list-events">
              {integration.supportedEvents.map((eventName) => (
                <li key={eventName}>{eventName}</li>
              ))}
            </ul>
          </section>

          <section className="int-panel">
            <h2>How it works</h2>
            <div className="int-steps">
              {STEP_COPY.map((step, index) => (
                <article className="int-step" key={step.title}>
                  <div className="int-step-icon">
                    <StepIcon index={index} />
                  </div>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="int-panel">
            <h2>What you'll share</h2>
            <ul className="int-data-items">
              {integration.dataItems.map((item) => (
                <li key={item}>
                  <span className="int-check-icon">
                    <CheckIcon />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="int-panel">
            <h2>Support &amp; Docs</h2>
            <p>{integration.description}</p>
            <a href={integration.supportUrl} target="_blank" rel="noopener noreferrer" className="int-btn int-btn--ghost">
              Open docs →
            </a>
          </section>
        </div>

        <aside className="int-sidebar">
          <div className="int-sidebar-status">
            <StatusBadge status={meta.badge}>{meta.label}</StatusBadge>
            <p>{meta.sideLabel}</p>
          </div>

          {isConnected ? <p className="int-sidebar-sync">Last sync: {integration.lastSync}</p> : null}

          <ConnectButton name={integration.name} initialConnected={isConnected} variant="sidebar" />

          <dl className="int-sidebar-meta">
            <div>
              <dt>Tier requirement</dt>
              <dd>{integration.pricingTier}</dd>
            </div>
            <div>
              <dt>API version</dt>
              <dd>{integration.apiVersion}</dd>
            </div>
          </dl>

          <Link href="/merchant/integrations" className="int-btn int-btn--ghost">
            Back to integrations
          </Link>
        </aside>
      </div>
    </div>
  );
}
