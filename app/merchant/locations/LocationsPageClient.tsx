'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { EmptyState, FilterTabs } from '@/components/merchant/shared';
import LocationsMap from './LocationsMap';
import {
  LocationDetailDialog,
  type LocationDetail,
} from './LocationDetailDialog';
import './locations.css';

type StatusFilter = 'all' | 'open' | 'closed';
type ViewMode = 'list' | 'map';

interface LocationsPageClientProps {
  locations: LocationDetail[];
}

function getRoi(location: LocationDetail): number {
  return location.conversions_30d / Math.max(location.scans_7d, 1);
}

function formatRoi(location: LocationDetail): string {
  return `${getRoi(location).toFixed(1)}x`;
}

export default function LocationsPageClient({
  locations,
}: LocationsPageClientProps) {
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [view, setView] = useState<ViewMode>('list');
  const [selectedId, setSelectedId] = useState<string | null>(
    locations[0]?.id ?? null,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [detailLocationId, setDetailLocationId] = useState<string | null>(null);

  const detailLocation = useMemo(
    () =>
      detailLocationId
        ? locations.find((l) => l.id === detailLocationId) ?? null
        : null,
    [detailLocationId, locations],
  );

  const cities = useMemo(() => {
    return ['all', ...Array.from(new Set(locations.map((l) => l.city)))];
  }, [locations]);

  const cityFilteredLocations = useMemo(() => {
    return locations.filter(
      (l) => cityFilter === 'all' || l.city === cityFilter,
    );
  }, [cityFilter, locations]);

  const searchedLocations = useMemo(() => {
    if (!searchQuery.trim()) return cityFilteredLocations;
    const q = searchQuery.trim().toLowerCase();
    return cityFilteredLocations.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.neighborhood.toLowerCase().includes(q) ||
        l.address.toLowerCase().includes(q),
    );
  }, [cityFilteredLocations, searchQuery]);

  const mapLocations = useMemo(() => {
    return cityFilteredLocations.filter(
      (l) => statusFilter === 'all' || l.status === statusFilter,
    );
  }, [cityFilteredLocations, statusFilter]);

  const stats = useMemo(() => {
    const openLocations = locations.filter((l) => l.status === 'open').length;
    const scansThisMonth = locations.reduce((sum, l) => sum + l.scans_7d, 0);
    const topVenue = locations.length
      ? locations.reduce(
          (top, l) => (getRoi(l) > getRoi(top) ? l : top),
          locations[0],
        )
      : null;

    return {
      count: locations.length,
      onlinePercent: Math.round(
        (openLocations / Math.max(locations.length, 1)) * 100,
      ),
      scansThisMonth,
      topVenue,
    };
  }, [locations]);

  const cityTabs = cities.map((city) => ({
    value: city,
    label: city === 'all' ? 'All Cities' : city,
    count:
      city === 'all'
        ? locations.length
        : locations.filter((l) => l.city === city).length,
  }));

  const statusTabs = [
    { value: 'all', label: 'All', count: cityFilteredLocations.length },
    {
      value: 'open',
      label: 'Open',
      count: cityFilteredLocations.filter((l) => l.status === 'open').length,
    },
    {
      value: 'closed',
      label: 'Closed',
      count: cityFilteredLocations.filter((l) => l.status === 'closed').length,
    },
  ];

  return (
    <div className="loc-page">
      {/* Compact top bar — replaces the verbose old <header>. Only search +
          ADD LOCATION CTA live here. City filter moves to the section
          header where it actually controls the grid below. */}
      <header className="loc-top-bar">
        <div className="loc-top-bar-title">
          <p className="loc-top-bar-eyebrow">Physical Presence</p>
          <h1 className="loc-top-bar-h1">Locations</h1>
          <span className="loc-top-bar-count">
            {stats.count} venues · {stats.onlinePercent}% online
          </span>
        </div>

        <div className="loc-top-bar-controls">
          <label className="loc-search">
            <span className="loc-search-icon" aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="none">
                <circle cx="7" cy="7" r="5" />
                <path d="m11 11 3 3" />
              </svg>
            </span>
            <input
              type="search"
              className="loc-search-input"
              placeholder="Search venues"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </label>

          <Link href="/merchant/locations/new" className="loc-add-cta">
            <span aria-hidden="true">+</span>
            <span>Add location</span>
          </Link>
        </div>
      </header>

      {/* 3 stat tiles */}
      <div className="loc-stat-grid" aria-label="Location performance summary">
        <article className="loc-stat-tile">
          <div className="loc-stat-tile__label-row">
            <span className="loc-stat-pin" aria-hidden="true" />
            <p className="loc-stat-tile__label">Locations</p>
          </div>
          <p className="loc-stat-tile__value">{stats.count}</p>
          <p className="loc-stat-tile__subtitle loc-stat-tile__subtitle--success">
            {stats.onlinePercent}% online
          </p>
        </article>

        <article className="loc-stat-tile">
          <p className="loc-stat-tile__label">Scans this month</p>
          <p className="loc-stat-tile__value">
            {stats.scansThisMonth.toLocaleString()}
          </p>
          <p className="loc-stat-tile__subtitle">Across all venues</p>
        </article>

        <article className="loc-stat-tile">
          <p className="loc-stat-tile__label">Top venue by ROI</p>
          <p className="loc-stat-tile__value loc-stat-tile__value--accent">
            {stats.topVenue ? formatRoi(stats.topVenue) : '0.0x'}
          </p>
          <p className="loc-stat-tile__subtitle">
            {stats.topVenue?.name ?? 'No locations'}
          </p>
        </article>
      </div>

      {/* View toggle */}
      <div className="loc-view-row">
        <div className="loc-view-toggle" role="group" aria-label="Locations view">
          <button
            type="button"
            className={
              view === 'list'
                ? 'loc-view-toggle__button loc-view-toggle__button--active'
                : 'loc-view-toggle__button'
            }
            aria-pressed={view === 'list'}
            onClick={() => setView('list')}
          >
            List
          </button>
          <button
            type="button"
            className={
              view === 'map'
                ? 'loc-view-toggle__button loc-view-toggle__button--active'
                : 'loc-view-toggle__button'
            }
            aria-pressed={view === 'map'}
            onClick={() => setView('map')}
          >
            Map
          </button>
        </div>

        <div className="loc-filter-row">
          <FilterTabs tabs={cityTabs} value={cityFilter} onChange={setCityFilter} />
        </div>
      </div>

      {view === 'list' ? (
        searchedLocations.length === 0 ? (
          <div className="loc-empty-wrap">
            <EmptyState
              title="No matching locations"
              description={
                searchQuery
                  ? 'Try clearing the search or switching cities.'
                  : 'Try a different city filter.'
              }
              ctaLabel="Reset filters"
              ctaOnClick={() => {
                setCityFilter('all');
                setSearchQuery('');
              }}
            />
          </div>
        ) : (
          <div className="loc-card-grid" aria-label="Location cards">
            {searchedLocations.map((location) => (
              <LocationCard
                key={location.id}
                location={location}
                roi={formatRoi(location)}
                onOpen={() => setDetailLocationId(location.id)}
              />
            ))}
          </div>
        )
      ) : (
        <section className="loc-map-panel" aria-label="Locations map panel">
          <div className="loc-map-filter">
            <FilterTabs
              tabs={statusTabs}
              value={statusFilter}
              onChange={(value) => setStatusFilter(value as StatusFilter)}
            />
          </div>

          {mapLocations.length === 0 ? (
            <div className="loc-empty-wrap loc-empty-wrap--map">
              <EmptyState
                title="No matching locations"
                description="Try a different city or status filter to inspect live venues."
                ctaLabel="Reset filters"
                ctaOnClick={() => {
                  setCityFilter('all');
                  setStatusFilter('all');
                }}
              />
            </div>
          ) : (
            <LocationsMap
              locations={mapLocations}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          )}
        </section>
      )}

      <LocationDetailDialog
        location={detailLocation}
        onClose={() => setDetailLocationId(null)}
      />
    </div>
  );
}

interface LocationCardProps {
  location: LocationDetail;
  roi: string;
  onOpen: () => void;
}

function LocationCard({ location, roi, onOpen }: LocationCardProps) {
  const cardClass = `loc-card loc-card--${location.status}`;
  const isOpen = location.status === 'open';

  return (
    <article
      className={cardClass}
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen();
        }
      }}
      aria-label={`Open ${location.name} details`}
    >
      <div className="loc-card-thumb" aria-hidden="true">
        {location.image_url ? (
          <img
            src={location.image_url}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span>{location.name.charAt(0).toUpperCase()}</span>
        )}
      </div>

      <div className="loc-card-body">
        <header className="loc-card-head">
          <div className="loc-card-identity">
            <h2 className="loc-card-name">{location.name}</h2>
            <p className="loc-card-neighborhood">
              {location.neighborhood} · {location.city}
            </p>
          </div>
          <span
            className={`loc-card-pill ${
              isOpen ? 'loc-card-pill--open' : 'loc-card-pill--closed'
            }`}
          >
            {isOpen ? 'Open' : 'Closed'}
          </span>
        </header>

        <div className="loc-card-stats">
          <div className="loc-card-stat">
            <span className="loc-card-stat-eyebrow">Scans 7d</span>
            <span className="loc-card-stat-num">
              {location.scans_7d.toLocaleString()}
            </span>
          </div>
          <div className="loc-card-stat">
            <span className="loc-card-stat-eyebrow">ROI</span>
            <span className="loc-card-stat-num">{roi}</span>
          </div>
          <div className="loc-card-stat">
            <span className="loc-card-stat-eyebrow">Staff</span>
            <span className="loc-card-stat-num">{location.staff_count}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
