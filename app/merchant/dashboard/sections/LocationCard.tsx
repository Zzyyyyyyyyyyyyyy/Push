"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import type { JSX } from "react";
import type { MerchantLocationPreview } from "../types";
import "./location-card.css";

interface LocationCardProps {
  locations: MerchantLocationPreview[];
}

const MapImpl = dynamic(() => import("./LocationMapInner"), { ssr: false });

export function LocationCard({ locations }: LocationCardProps): JSX.Element {
  const hasLocations = locations.length > 0;

  return (
    <section className="lc-card" aria-labelledby="location-card-title">
      <div className="lc-head">
        <p className="lc-eyebrow" id="location-card-title">
          LOCATION
        </p>
        <Link className="lc-more" href="/merchant/locations" aria-label="View all locations">
          <span aria-hidden="true">↗</span>
        </Link>
      </div>

      <div className="lc-map-wrap">
        {hasLocations ? (
          <MapImpl locations={locations} />
        ) : (
          <div className="lc-empty">No locations configured.</div>
        )}
      </div>
    </section>
  );
}
