'use client';

import { useState } from 'react';
import type { HeroOffer } from '@/lib/offers/types';
import type { Location } from '@/lib/merchant/mock-locations';

type ScanClientProps = {
  data: {
    shortCode: string;
    creatorHandle: string;
    creatorName: string;
    creatorId: string;
    posterType: string;
    campaignTitle: string;
    heroOffer: HeroOffer;
    locations: Location[];
  };
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function formatOffer(offer: HeroOffer) {
  if (offer.description) {
    return offer.description;
  }

  switch (offer.type) {
    case 'percent_off':
      return `${offer.value}% off your visit`;
    case 'fixed_amount':
      return `$${Number(offer.value) / 100} off your visit`;
    case 'free_item':
      return `Free ${String(offer.value)}`;
    case 'bogo':
      return `Buy one get one ${String(offer.value)}`;
    default:
      return 'Exclusive in-store offer';
  }
}

function getDirectionsHref(location: Location) {
  const query = encodeURIComponent(
    `${location.address}, ${location.city}, ${location.state} ${location.zip}`,
  );
  return `https://maps.google.com/?q=${query}`;
}

export default function ScanClient({ data }: ScanClientProps) {
  const [showAllLocations, setShowAllLocations] = useState(false);
  const hasMoreLocations = data.locations.length > 3;
  const visibleLocations =
    showAllLocations || !hasMoreLocations ? data.locations : data.locations.slice(0, 3);

  return (
    <main className="scan-page">
      <div className="scan-shell">
        <header className="scan-header">
          <div className="scan-brand" aria-label="Push">
            <span className="scan-brand__word">Push</span>
            <span className="scan-brand__dot" aria-hidden="true" />
          </div>
          <p className="scan-header__tagline">You&apos;ve been referred!</p>
        </header>

        <section className="scan-panel scan-attribution" aria-labelledby="scan-creator-heading">
          <p className="scan-eyebrow">RECOMMENDED BY</p>
          <div className="scan-attribution__row">
            <div className="scan-avatar" aria-hidden="true">
              {getInitials(data.creatorName)}
            </div>
            <div className="scan-attribution__copy">
              <p className="scan-handle">@{data.creatorHandle}</p>
              <h3 id="scan-creator-heading">{data.creatorName}</h3>
              <p className="scan-meta">
                Creator referral verified for scan code <span>{data.shortCode}</span>
              </p>
            </div>
          </div>
        </section>

        <section className="scan-panel scan-offer-card" aria-labelledby="scan-offer-heading">
          <p className="scan-eyebrow">YOUR OFFER</p>
          <h1 id="scan-offer-heading">{formatOffer(data.heroOffer)}</h1>
          <p className="scan-offer-card__campaign">{data.campaignTitle}</p>
          <p className="scan-offer-card__validity">Valid for 30 days after this scan</p>
        </section>

        <section className="scan-panel scan-locations" aria-labelledby="scan-locations-heading">
          <p className="scan-eyebrow">REDEEM AT</p>
          <div className="scan-locations__header">
            <h2 id="scan-locations-heading">Where you can use this offer</h2>
            <p className="scan-locations__count">
              {data.locations.length} location{data.locations.length === 1 ? '' : 's'}
            </p>
          </div>

          <div className="scan-location-list">
            {visibleLocations.map((location) => (
              <article className="scan-location-card" key={location.id}>
                <div>
                  <h4>{location.business_name}</h4>
                  <p className="scan-location-card__address">
                    {location.address}, {location.city}, {location.state} {location.zip}
                  </p>
                </div>
                <a
                  className="scan-location-card__link"
                  href={getDirectionsHref(location)}
                  target="_blank"
                  rel="noreferrer"
                >
                  GET DIRECTIONS
                </a>
              </article>
            ))}
          </div>

          {hasMoreLocations ? (
            <button
              className="scan-locations__toggle"
              type="button"
              onClick={() => setShowAllLocations((value) => !value)}
            >
              {showAllLocations
                ? 'Show fewer locations'
                : `View all ${data.locations.length} locations`}
            </button>
          ) : null}
        </section>

        <section className="scan-panel scan-cta" aria-labelledby="scan-cta-heading">
          <button
            className="scan-cta__button"
            type="button"
            onClick={() => {
              console.log('[scan] upload receipt clicked - backend pending');
            }}
          >
            <span className="scan-cta__button-label" id="scan-cta-heading">
              UPLOAD RECEIPT TO CLAIM
            </span>
            <span className="scan-cta__button-copy">
              After your visit, upload your receipt to redeem this offer
            </span>
          </button>
          <p className="scan-cta__helper">(Upload UI — backend pending)</p>
        </section>

        <footer className="scan-footer">
          Powered by Push · Attribution verified with Claude Vision (preview)
        </footer>
      </div>
    </main>
  );
}
