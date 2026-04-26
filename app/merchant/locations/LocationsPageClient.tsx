"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EmptyState, FilterTabs, KPICard, PageHeader, StatusBadge } from "@/components/merchant/shared";
import LocationsMap from "./LocationsMap";
import "./locations.css";

type StatusFilter = "all" | "active" | "closed";
type LocationRecord = {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  status: "open" | "closed";
  scans_7d: number;
  conversions_30d: number;
  campaign_history: Array<{ scans: number }>;
  lat: number;
  lng: number;
};

function formatRoi(location: LocationRecord): string {
  const roi = (location.conversions_30d / Math.max(location.scans_7d, 1)) * 6;
  return `${roi.toFixed(1)}x`;
}

function toStatusFilter(location: LocationRecord): Exclude<StatusFilter, "all"> {
  return location.status === "open" ? "active" : "closed";
}

export default function LocationsPageClient({ locations }: { locations: LocationRecord[] }) {
  const [cityFilter, setCityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(locations[0]?.id ?? null);

  const cities = useMemo(() => {
    return ["all", ...Array.from(new Set(locations.map((location) => location.city)))];
  }, [locations]);

  const filteredLocations = useMemo(() => {
    return locations.filter((location) => {
      const cityMatches = cityFilter === "all" || location.city === cityFilter;
      const statusMatches = statusFilter === "all" || toStatusFilter(location) === statusFilter;
      return cityMatches && statusMatches;
    });
  }, [cityFilter, locations, statusFilter]);

  const activeLocations = locations.filter((location) => location.status === "open").length;
  const scansThisMonth = locations.reduce(
    (sum, location) => sum + (location.campaign_history[0]?.scans ?? location.scans_7d * 4),
    0,
  );
  const topVenueByRoi = locations.length
    ? locations.reduce((top, location) => {
        const topRoi = Number.parseFloat(formatRoi(top));
        const currentRoi = Number.parseFloat(formatRoi(location));
        return currentRoi > topRoi ? location : top;
      }, locations[0])
    : null;

  const cityTabs = cities.map((city) => ({
    value: city,
    label: city === "all" ? "All Cities" : city,
    count: city === "all" ? locations.length : locations.filter((location) => location.city === city).length,
  }));

  const statusTabs = [
    { value: "all", label: "All Status", count: locations.length },
    {
      value: "active",
      label: "Active",
      count: locations.filter((location) => toStatusFilter(location) === "active").length,
    },
    {
      value: "closed",
      label: "Closed",
      count: locations.filter((location) => toStatusFilter(location) === "closed").length,
    },
  ];

  return (
    <section className="locations-page">
      <PageHeader
        eyebrow="PHYSICAL PRESENCE"
        title="Locations"
        subtitle="Attribution-enabled venues where Push QR codes are live."
        action={
          <Link href="../locations/new" className="locations-add-link">
            + Add Location
          </Link>
        }
      />

      <div className="locations-kpi-row">
        <KPICard label="Active Locations" value={activeLocations} delta={`${Math.round((activeLocations / Math.max(locations.length, 1)) * 100)}% online`} delay={40} />
        <KPICard label="Scans This Month" value={scansThisMonth.toLocaleString()} delta="Across all venues" delay={100} />
        <KPICard
          label="Top Venue by ROI"
          value={topVenueByRoi ? formatRoi(topVenueByRoi) : "0.0x"}
          delta={topVenueByRoi?.name ?? "No locations"}
          variant="accent"
          delay={160}
        />
      </div>

      <div className="locations-filter-row">
        <FilterTabs tabs={cityTabs} value={cityFilter} onChange={setCityFilter} />
        <FilterTabs
          tabs={statusTabs}
          value={statusFilter}
          onChange={(value) => setStatusFilter(value as StatusFilter)}
        />
      </div>

      {filteredLocations.length === 0 ? (
        <div className="locations-empty-wrap">
          <EmptyState
            title="No matching locations"
            description="Try a different city or status filter to inspect live venues."
            ctaLabel="Reset filters"
            ctaOnClick={() => {
              setCityFilter("all");
              setStatusFilter("all");
            }}
          />
        </div>
      ) : (
        <div className="locations-main-grid">
          <div className="locations-map-panel">
            <LocationsMap locations={filteredLocations} selectedId={selectedId} onSelect={setSelectedId} />
          </div>

          <aside className="locations-list-panel" aria-label="Location cards">
            {filteredLocations.map((location) => (
              <div
                key={location.id}
                role="button"
                tabIndex={0}
                className="location-card"
                onClick={() => setSelectedId(location.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedId(location.id);
                  }
                }}
              >
                <div className="location-card__top">
                  <div>
                    <p className="location-card__name">{location.name}</p>
                    <p className="location-card__address">
                      {location.address}, {location.city}, {location.state}
                    </p>
                  </div>
                  <StatusBadge status={location.status === "open" ? "active" : "closed"} />
                </div>

                <div className="location-card__meta">
                  <span>Scans: {location.scans_7d}</span>
                  <span>ROI: {formatRoi(location)}</span>
                  <Link href={`/merchant/locations/${location.id}`} className="location-card__link" onClick={(event) => event.stopPropagation()}>
                    View →
                  </Link>
                </div>
              </div>
            ))}
          </aside>
        </div>
      )}
    </section>
  );
}
