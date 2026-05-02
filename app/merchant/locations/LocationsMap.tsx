"use client";

import { useEffect, useRef } from "react";

type LeafletLib = typeof import("leaflet");
type LeafletMap = import("leaflet").Map;
type LeafletCircleMarker = import("leaflet").CircleMarker;
type CircleMarkerOptions = import("leaflet").CircleMarkerOptions;

type LocationRecord = {
  id: string;
  name: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  status: "open" | "closed";
};

type Props = {
  locations: LocationRecord[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
};

function getPinOptions(status: LocationRecord["status"], isSelected: boolean): CircleMarkerOptions {
  const markerColor = status === "open" ? "#c1121f" : "#6a6a6a";

  return {
    color: markerColor,
    fillColor: markerColor,
    fillOpacity: status === "open" ? 0.92 : 0.72,
    opacity: 1,
    radius: isSelected ? 11 : 9,
    weight: isSelected ? 4 : 2,
  };
}

export default function LocationsMap({ locations, selectedId = null, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const leafletRef = useRef<LeafletLib | null>(null);
  const markerMapRef = useRef<Map<string, LeafletCircleMarker>>(new Map());
  const onSelectRef = useRef(onSelect);
  const selectedIdRef = useRef(selectedId);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    if (!containerRef.current || locations.length === 0 || mapRef.current) return;

    let mounted = true;

    const mount = async () => {
      // Leaflet CSS is imported via app/globals.css (`@import 'leaflet/dist/leaflet.css'`),
      // so no runtime <link> injection is needed here.
      const L = await import("leaflet");
      if (!mounted || mapRef.current || !containerRef.current) return;

      leafletRef.current = L;

      const avgLat = locations.reduce((sum, location) => sum + location.lat, 0) / locations.length;
      const avgLng = locations.reduce((sum, location) => sum + location.lng, 0) / locations.length;

      const map = L.map(containerRef.current, {
        center: [avgLat, avgLng],
        zoom: locations.length === 1 ? 14 : 12,
        zoomControl: true,
      });
      mapRef.current = map;

      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 19,
      }).addTo(map);

      locations.forEach((location) => {
        const marker = L.circleMarker(
          [location.lat, location.lng],
          getPinOptions(location.status, location.id === selectedIdRef.current),
        )
          .addTo(map)
          .bindPopup(
            `<div class="loc-map-popup"><p class="loc-map-popup__name">${location.name}</p><p class="loc-map-popup__address">${location.address}, ${location.city}</p><a class="loc-map-popup__link" href="/merchant/locations/${location.id}">View location</a></div>`,
          )
          .on("click", () => onSelectRef.current?.(location.id));

        markerMapRef.current.set(location.id, marker);
      });

      const group = L.featureGroup(Array.from(markerMapRef.current.values()));
      if (locations.length > 1) {
        map.fitBounds(group.getBounds().pad(0.18));
      }
    };

    void mount();

    return () => {
      mounted = false;
      markerMapRef.current.clear();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      leafletRef.current = null;
    };
  }, [locations]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markerMapRef.current.forEach((marker, id) => {
      const location = locations.find((item) => item.id === id);
      if (!location) return;

      const isSelected = id === selectedId;
      marker.setStyle(getPinOptions(location.status, isSelected));

      if (isSelected) {
        marker.bringToFront();
        marker.openPopup();
      }
    });

    if (!selectedId) return;
    const selected = locations.find((location) => location.id === selectedId);
    if (selected) {
      map.flyTo([selected.lat, selected.lng], Math.max(map.getZoom(), 14));
    }
  }, [locations, selectedId]);

  return <div ref={containerRef} className="loc-map-canvas" aria-label="Locations map" />;
}
