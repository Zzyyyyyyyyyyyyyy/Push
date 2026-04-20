import Link from "next/link";
import { EmptyState, PageHeader, StatusBadge } from "@/components/merchant/shared";
import CategoryFilterTabs from "./CategoryFilterTabs";
import "./integrations.css";

type IntegrationCategory = "POS" | "Payments" | "Analytics" | "CRM";
type IntegrationStatus = "connected" | "available" | "coming_soon";

interface IntegrationItem {
  slug: string;
  name: string;
  tagline: string;
  category: IntegrationCategory;
  status: IntegrationStatus;
  description: string;
  supportedEvents: string[];
  dataItems: string[];
  apiVersion: string;
  pricingTier: string;
}

const INTEGRATIONS: IntegrationItem[] = [
  {
    slug: "stripe",
    name: "Stripe",
    tagline: "Payments you can reconcile in real time.",
    category: "Payments",
    status: "connected",
    description: "Sync charges, refunds, and payout events into Push attribution reporting.",
    supportedEvents: ["charge.succeeded", "charge.refunded", "payout.paid"],
    dataItems: ["Customer email", "Transaction amount", "Payment status"],
    apiVersion: "2025-06-30",
    pricingTier: "Growth",
  },
  {
    slug: "square",
    name: "Square",
    tagline: "Unify in-store and online payment signals.",
    category: "Payments",
    status: "available",
    description: "Capture card-present and card-not-present revenue in one attribution timeline.",
    supportedEvents: ["payment.updated", "refund.updated", "order.updated"],
    dataItems: ["Order ID", "Location ID", "Net revenue"],
    apiVersion: "2025-10-17",
    pricingTier: "Starter",
  },
  {
    slug: "shopify",
    name: "Shopify",
    tagline: "Track storefront conversion from click to checkout.",
    category: "POS",
    status: "connected",
    description: "Map campaign traffic to storefront sessions, carts, and completed checkouts.",
    supportedEvents: ["orders/create", "orders/updated", "checkouts/create"],
    dataItems: ["Shop domain", "Order value", "Discount code"],
    apiVersion: "2025-07",
    pricingTier: "Starter",
  },
  {
    slug: "toast",
    name: "Toast",
    tagline: "Bring restaurant POS orders into Push.",
    category: "POS",
    status: "coming_soon",
    description: "Connect menu, ticket, and tender data to campaign-level attribution for locations.",
    supportedEvents: ["orders.closed", "payments.completed", "refunds.created"],
    dataItems: ["Restaurant ID", "Ticket total", "Order channel"],
    apiVersion: "v2",
    pricingTier: "Scale",
  },
  {
    slug: "klaviyo",
    name: "Klaviyo",
    tagline: "Tie retention automations back to paid channels.",
    category: "CRM",
    status: "available",
    description: "Push audience, campaign, and flow outcomes into attribution alongside paid spend.",
    supportedEvents: ["campaign.sent", "flow.completed", "profile.updated"],
    dataItems: ["Profile ID", "Flow revenue", "List membership"],
    apiVersion: "2025-01-15",
    pricingTier: "Growth",
  },
  {
    slug: "google-analytics",
    name: "Google Analytics",
    tagline: "Validate attribution with analytics sessions.",
    category: "Analytics",
    status: "available",
    description: "Join GA4 session and conversion events to Push campaign touchpoints and ROAS views.",
    supportedEvents: ["session_start", "purchase", "generate_lead"],
    dataItems: ["Session source", "Landing page", "Conversion value"],
    apiVersion: "GA4 Data API v1",
    pricingTier: "Starter",
  },
];

const CATEGORY_TABS = ["All", "POS", "Payments", "Analytics", "CRM"] as const;

type CategoryTab = (typeof CATEGORY_TABS)[number];

const CATEGORY_LABELS: Record<CategoryTab, string> = {
  All: "All",
  POS: "POS",
  Payments: "Payments",
  Analytics: "Analytics",
  CRM: "CRM",
};

function statusMeta(status: IntegrationStatus) {
  if (status === "connected") {
    return {
      badge: "active" as const,
      label: "Connected",
      ctaLabel: "Configure →",
      disabled: false,
    };
  }

  if (status === "available") {
    return {
      badge: "paused" as const,
      label: "Available",
      ctaLabel: "Connect →",
      disabled: false,
    };
  }

  return {
    badge: "draft" as const,
    label: "Coming soon",
    ctaLabel: "Coming soon",
    disabled: true,
  };
}

function IntegrationLogo({ slug, name }: { slug: string; name: string }) {
  const common = {
    width: 32,
    height: 32,
    viewBox: "0 0 32 32",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    "aria-hidden": true,
  } as const;

  if (slug === "stripe") {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="26" height="26" stroke="var(--dark)" strokeWidth="2" />
        <path d="M10 13H22M10 19H18" stroke="var(--primary)" strokeWidth="3" strokeLinecap="square" />
      </svg>
    );
  }

  if (slug === "square") {
    return (
      <svg {...common}>
        <rect x="7" y="7" width="18" height="18" stroke="var(--dark)" strokeWidth="2" />
        <rect x="12" y="12" width="8" height="8" fill="var(--primary)" />
      </svg>
    );
  }

  if (slug === "shopify") {
    return (
      <svg {...common}>
        <path d="M8 10H24L22 26H10L8 10Z" stroke="var(--dark)" strokeWidth="2" />
        <path d="M12 10C12 7.8 13.8 6 16 6C18.2 6 20 7.8 20 10" stroke="var(--primary)" strokeWidth="2" />
      </svg>
    );
  }

  if (slug === "toast") {
    return (
      <svg {...common}>
        <path d="M9 11H23V23H9V11Z" stroke="var(--dark)" strokeWidth="2" />
        <path d="M13 8V11M19 8V11" stroke="var(--primary)" strokeWidth="2" />
      </svg>
    );
  }

  if (slug === "klaviyo") {
    return (
      <svg {...common}>
        <path d="M9 8V24" stroke="var(--dark)" strokeWidth="2" />
        <path d="M23 8L14 16L23 24" stroke="var(--primary)" strokeWidth="2" strokeLinejoin="bevel" />
      </svg>
    );
  }

  if (slug === "google-analytics") {
    return (
      <svg {...common}>
        <rect x="8" y="17" width="5" height="7" fill="var(--dark)" />
        <rect x="14" y="13" width="5" height="11" fill="var(--primary)" />
        <rect x="20" y="9" width="5" height="15" fill="var(--accent)" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <text x="16" y="19" textAnchor="middle" fill="var(--dark)" fontSize="10" fontWeight="700">
        {name.slice(0, 2).toUpperCase()}
      </text>
    </svg>
  );
}

function IntegrationCard({ integration }: { integration: IntegrationItem }) {
  const meta = statusMeta(integration.status);

  return (
    <article className="int-card">
      <div className="int-logo-container" aria-label={`${integration.name} logo`}>
        <IntegrationLogo slug={integration.slug} name={integration.name} />
      </div>
      <h3>{integration.name}</h3>
      <p>{integration.description}</p>
      <div className="int-card-meta">
        <StatusBadge status={meta.badge}>{meta.label}</StatusBadge>
        {meta.disabled ? (
          <button type="button" className="int-btn int-btn--disabled" disabled>
            {meta.ctaLabel}
          </button>
        ) : (
          <Link className="int-btn int-btn--link" href={`/merchant/integrations/${integration.slug}`}>
            {meta.ctaLabel}
          </Link>
        )}
      </div>
    </article>
  );
}

export default function IntegrationsPage({
  searchParams,
}: {
  searchParams?: { category?: string };
}) {
  const activeCategory = (searchParams?.category as CategoryTab | undefined) ?? "All";
  const safeCategory: CategoryTab = CATEGORY_TABS.includes(activeCategory) ? activeCategory : "All";

  const visible =
    safeCategory === "All"
      ? INTEGRATIONS
      : INTEGRATIONS.filter((item) => item.category === safeCategory);

  const connected = visible.filter((item) => item.status === "connected");
  const unconnected = visible.filter((item) => item.status !== "connected");

  const tabs = CATEGORY_TABS.map((tab) => ({
    value: tab,
    label: CATEGORY_LABELS[tab],
    count: tab === "All" ? INTEGRATIONS.length : INTEGRATIONS.filter((item) => item.category === tab).length,
  }));

  return (
    <div className="int-page">
      <PageHeader
        eyebrow="INTEGRATIONS"
        title="Connect your stack"
        subtitle="Wire Push attribution into your POS, payments, and analytics tools."
        action={
          <Link href="#request" className="int-request-link">
            Request integration
          </Link>
        }
      />

      <CategoryFilterTabs tabs={tabs} value={safeCategory} />

      {visible.length === 0 ? (
        <div className="int-empty-state" id="request">
          <EmptyState
            title="No integrations in this category"
            description="Try another filter or request a new integration for your stack."
            ctaLabel="Request integration"
            ctaHref="#request"
          />
        </div>
      ) : (
        <>
          {connected.length > 0 ? (
            <section className="int-section-block">
              <h2>Connected</h2>
              <div className="int-grid">
                {connected.map((integration) => (
                  <IntegrationCard key={integration.slug} integration={integration} />
                ))}
              </div>
            </section>
          ) : null}

          {unconnected.length > 0 ? (
            <section className="int-section-block" id="request">
              <h2>Available to connect</h2>
              <div className="int-grid">
                {unconnected.map((integration) => (
                  <IntegrationCard key={integration.slug} integration={integration} />
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
