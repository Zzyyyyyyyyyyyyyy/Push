"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { MarketingFooter, MarketingNav } from "@/components/marketing/MarketingChrome";

type ClickPayload = {
  click_id: string;
  creator: {
    id: string;
    handle: string;
    name: string;
    avatar_url: string | null;
  } | null;
  campaign: {
    id: string;
    title: string;
    description: string | null;
  };
  hero_offer: {
    type: string;
    value_numeric: number | null;
    value_text: string | null;
    max_redemptions_total: number | null;
    valid_until: string | null;
  } | null;
  merchant: {
    id: string;
    name: string;
  };
  locations: Array<{
    id: string;
    name: string;
    address: string;
    lat: number | null;
    lng: number | null;
  }>;
  customer_cookie_id: string;
};

type ClaimPayload = {
  claim_id: string;
  claim_code: string;
  phone_last_4: string | null;
  expires_at: string | null;
  merchant_name: string;
  locations: Array<{
    id: string;
    name: string;
    address: string;
    lat: number | null;
    lng: number | null;
  }>;
  hero_offer: {
    type: string;
    value_numeric: number | null;
    value_text: string | null;
    valid_until: string | null;
  };
};

type ScanClientProps = {
  shortCode: string;
};

type LocationDistance = {
  id: string;
  name: string;
  address: string;
  lat: number | null;
  lng: number | null;
  distanceMiles: number | null;
};

function formatOffer(offer: ClickPayload["hero_offer"] | ClaimPayload["hero_offer"]) {
  if (!offer) {
    return "Offer unavailable";
  }

  if (offer.type === "percent_off" && typeof offer.value_numeric === "number") {
    return `${offer.value_numeric}% OFF YOUR FIRST VISIT`;
  }

  if (offer.type === "fixed_amount" && typeof offer.value_numeric === "number") {
    return `$${(offer.value_numeric / 100).toFixed(2)} OFF YOUR FIRST VISIT`;
  }

  return offer.value_text ?? offer.type.replace(/_/g, " ").toUpperCase();
}

function formatClaimCode(raw: string) {
  return raw.match(/.{1,2}/g)?.join("-") ?? raw;
}

function formatDateTime(value: string | null) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatValidity(validUntil: string | null) {
  if (!validUntil) {
    return "No expiry listed.";
  }

  return `Valid through ${new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(new Date(validUntil))}.`;
}

function daysRemaining(validUntil: string | null) {
  if (!validUntil) {
    return null;
  }

  const diff = new Date(validUntil).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (24 * 60 * 60 * 1000)));
}

function distanceBetweenMiles(
  from: { latitude: number; longitude: number },
  to: { latitude: number; longitude: number },
) {
  const earthRadiusMiles = 3958.8;
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const dLat = toRadians(to.latitude - from.latitude);
  const dLng = toRadians(to.longitude - from.longitude);
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);

  return earthRadiusMiles * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(distanceMiles: number | null) {
  if (distanceMiles === null) {
    return "Directions ready";
  }

  if (distanceMiles < 0.1) {
    return "Nearby";
  }

  return `${distanceMiles.toFixed(1)} mi`;
}

function buildDirectionsHref(location: Pick<LocationDistance, "address">) {
  return `https://maps.google.com/?q=${encodeURIComponent(location.address)}`;
}

async function parseJson<T>(response: Response) {
  const payload = (await response.json()) as T & { error?: string };
  if (!response.ok) {
    throw new Error(payload.error ?? "Request failed.");
  }
  return payload;
}

export default function ScanClient({ shortCode }: ScanClientProps) {
  const firedRef = useRef(false);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [claimStatus, setClaimStatus] = useState<"idle" | "submitting">("idle");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [clickData, setClickData] = useState<ClickPayload | null>(null);
  const [claimData, setClaimData] = useState<ClaimPayload | null>(null);
  const [sortedLocations, setSortedLocations] = useState<LocationDistance[]>([]);

  useEffect(() => {
    if (!shortCode || firedRef.current) {
      return;
    }

    firedRef.current = true;

    const recordClick = async () => {
      try {
        const response = await fetch("/api/attribution/click", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ short_code: shortCode }),
        });

        const payload = await parseJson<ClickPayload>(response);
        setClickData(payload);
        setSortedLocations(
          payload.locations.map((location) => ({
            ...location,
            distanceMiles: null,
          })),
        );
        setStatus("ready");
      } catch (clickError) {
        setError(clickError instanceof Error ? clickError.message : "Load failed");
        setStatus("error");
      }
    };

    void recordClick();
  }, [shortCode]);

  useEffect(() => {
    if (!clickData || !navigator.geolocation) {
      return;
    }

    const withCoordinates = clickData.locations.filter(
      (location) => location.lat !== null && location.lng !== null,
    );

    if (withCoordinates.length === 0) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const origin = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        const nextLocations = clickData.locations
          .map((location) => {
            if (location.lat === null || location.lng === null) {
              return { ...location, distanceMiles: null };
            }

            return {
              ...location,
              distanceMiles: distanceBetweenMiles(origin, {
                latitude: location.lat,
                longitude: location.lng,
              }),
            };
          })
          .sort((left, right) => {
            if (left.distanceMiles === null && right.distanceMiles === null) {
              return 0;
            }

            if (left.distanceMiles === null) {
              return 1;
            }

            if (right.distanceMiles === null) {
              return -1;
            }

            return left.distanceMiles - right.distanceMiles;
          });

        setSortedLocations(nextLocations);
      },
      () => {
        setSortedLocations(
          clickData.locations.map((location) => ({
            ...location,
            distanceMiles: null,
          })),
        );
      },
      {
        enableHighAccuracy: false,
        maximumAge: 300000,
        timeout: 4000,
      },
    );
  }, [clickData]);

  const remainingDays = useMemo(
    () => daysRemaining(clickData?.hero_offer?.valid_until ?? null),
    [clickData?.hero_offer?.valid_until],
  );

  const creatorName = clickData?.creator?.name ?? "Push Creator";
  const creatorHandle = clickData?.creator?.handle ?? "push";
  const creatorImage = clickData?.creator?.avatar_url ?? null;
  const offerLabel = formatOffer(clickData?.hero_offer ?? null);
  const heroSubtitle = clickData?.campaign.description ?? clickData?.campaign.title ?? "";

  async function handleClaim() {
    if (!clickData || claimStatus === "submitting") {
      return;
    }

    setClaimStatus("submitting");
    setError(null);

    try {
      const response = await fetch("/api/attribution/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          short_code: shortCode,
          click_id: clickData.click_id,
          phone: phone.trim() || undefined,
        }),
      });

      const payload = await parseJson<ClaimPayload>(response);
      setClaimData(payload);
    } catch (claimError) {
      setError(claimError instanceof Error ? claimError.message : "Claim failed");
    } finally {
      setClaimStatus("idle");
    }
  }

  return (
    <div className="scan-page">
      <MarketingNav activeHref={`/scan/${shortCode}`} activeLabel="Now Scanning" />

      {status === "loading" ? (
        <main className="scan-page__content">
          <section className="scan-hero scan-hero--loading">
            <div className="scan-hero__overlay" />
            <div className="scan-hero__inner scan-hero__inner--loading">
              <div className="scan-skeleton scan-skeleton--eyebrow" />
              <div className="scan-skeleton scan-skeleton--title" />
              <div className="scan-skeleton scan-skeleton--body" />
            </div>
          </section>

          <section className="scan-section">
            <div className="candy-panel candy-panel--sky scan-offer-panel scan-skeleton-panel" />
          </section>

          <div className="signature-divider">Posted · Scanned · Verified ·</div>

          <section className="scan-section scan-locations">
            <div className="scan-locations__grid">
              {Array.from({ length: 3 }, (_, index) => (
                <div className="photo-card scan-photo-card scan-skeleton-panel" key={index} />
              ))}
            </div>
          </section>
        </main>
      ) : null}

      {status === "error" || !clickData ? (
        <main className="scan-page__content">
          <section className="scan-error-panel">
            <p className="eyebrow eyebrow--marketing">(SCAN ERROR)</p>
            <h1>Code unavailable.</h1>
            <p>{error ?? "Please try again later."}</p>
          </section>
        </main>
      ) : null}

      {status === "ready" && clickData ? (
        <main className="scan-page__content">
          <section
            className="scan-hero"
            style={
              creatorImage
                ? { backgroundImage: `url("${creatorImage}")` }
                : { backgroundColor: "var(--surface-3)" }
            }
          >
            <div className="scan-hero__overlay" />
            <div className="scan-hero__inner">
              <div className="scan-hero__peek lg-surface--dark">
                <p className="scan-hero__peek-label">(CREATOR)</p>
                <p className="scan-hero__peek-name">{creatorName}</p>
                <p className="scan-hero__peek-meta">
                  @{creatorHandle} for {clickData.merchant.name}
                </p>
              </div>

              <div className="scan-hero__copy">
                <p className="eyebrow eyebrow--marketing scan-hero__eyebrow">(SCANNED)</p>
                <h1 className="scan-hero__title">{offerLabel}</h1>
                <p className="scan-hero__subtitle">{heroSubtitle}</p>
                <div className="scan-hero__actions">
                  <button
                    className="btn-primary"
                    onClick={() =>
                      document
                        .getElementById("claim-panel")
                        ?.scrollIntoView({ behavior: "smooth", block: "start" })
                    }
                    type="button"
                  >
                    Claim offer
                  </button>
                  <button
                    className="btn-ghost"
                    onClick={() =>
                      document
                        .getElementById("scan-locations")
                        ?.scrollIntoView({ behavior: "smooth", block: "start" })
                    }
                    type="button"
                  >
                    View locations
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="scan-section">
            <div className="candy-panel candy-panel--sky scan-offer-panel">
              <p className="eyebrow eyebrow--marketing scan-offer-panel__eyebrow">(THE OFFER)</p>
              <p className="scan-offer-panel__intro">A verified local reward.</p>
              <h2 className="scan-offer-panel__headline">{offerLabel}</h2>
              <p className="scan-offer-panel__terms">
                {formatValidity(clickData.hero_offer?.valid_until ?? null)}
                {remainingDays !== null ? ` ${remainingDays} day${remainingDays === 1 ? "" : "s"} left to redeem.` : ""}
              </p>
            </div>
          </section>

          <div className="signature-divider">Posted · Scanned · Verified ·</div>

          <section className="scan-section scan-locations" id="scan-locations">
            <div className="scan-locations__header">
              <p className="eyebrow eyebrow--marketing">(WHERE TO USE IT)</p>
              <h2>
                Visit {clickData.merchant.name}
                <span> where the story lands.</span>
              </h2>
            </div>

            <div className="scan-locations__grid">
              {sortedLocations.map((location) => (
                <a
                  className="photo-card scan-photo-card"
                  href={buildDirectionsHref(location)}
                  key={location.id}
                  rel="noreferrer"
                  target="_blank"
                >
                  {creatorImage ? (
                    <img alt={location.name} src={creatorImage} />
                  ) : (
                    <div className="scan-photo-card__fallback" aria-hidden="true" />
                  )}
                  <div className="photo-card__overlay">
                    <div className="photo-card__title">{location.name}</div>
                    <div className="photo-card__meta">
                      {formatDistance(location.distanceMiles)} · {location.address}
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </section>

          <section className="scan-section">
            <div className="ticket-panel scan-claim-panel" id="claim-panel">
              <span className="ticket-panel__grommet ticket-panel__grommet--tl" />
              <span className="ticket-panel__grommet ticket-panel__grommet--tr" />
              <span className="ticket-panel__grommet ticket-panel__grommet--bl" />
              <span className="ticket-panel__grommet ticket-panel__grommet--br" />

              {!claimData ? (
                <>
                  <p className="eyebrow eyebrow--marketing scan-claim-panel__eyebrow">(CLAIM YOUR VISIT)</p>
                  <h2 className="ticket-panel__title">Claim your scan.</h2>
                  <p className="ticket-panel__body">
                    Save this reward with an optional phone number, then show the code in store.
                  </p>

                  <div className="scan-claim-panel__form">
                    <label className="scan-claim-panel__label" htmlFor="phone">
                      Optional phone number
                    </label>
                    <input
                      autoComplete="tel"
                      className="scan-claim-panel__input"
                      id="phone"
                      inputMode="tel"
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="e.g. 9175550123"
                      type="tel"
                      value={phone}
                    />
                    <div className="ticket-panel__cta">
                      <button
                        className="btn-ink"
                        disabled={claimStatus === "submitting"}
                        onClick={handleClaim}
                        type="button"
                      >
                        {claimStatus === "submitting" ? "Claiming" : "Claim offer"}
                      </button>
                    </div>
                  </div>

                  {error ? <p className="scan-claim-panel__error">{error}</p> : null}
                </>
              ) : (
                <div className="scan-claim-result">
                  <p className="eyebrow eyebrow--marketing scan-claim-panel__eyebrow">(CLAIMED)</p>
                  <h2 className="ticket-panel__title">Your reward is live.</h2>
                  <p className="scan-claim-result__code">{formatClaimCode(claimData.claim_code)}</p>
                  <p className="ticket-panel__body">
                    {claimData.phone_last_4
                      ? `Tell staff your phone ending in ${claimData.phone_last_4}.`
                      : "Show staff this code at the register."}
                  </p>
                  <p className="scan-claim-result__expiry">
                    Valid until {formatDateTime(claimData.expires_at)}.
                  </p>
                </div>
              )}
            </div>
          </section>
        </main>
      ) : null}

      <MarketingFooter />
    </div>
  );
}
