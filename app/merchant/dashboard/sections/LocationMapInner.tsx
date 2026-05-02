"use client";

import { CircleMarker, MapContainer, TileLayer, Tooltip } from "react-leaflet";
import type { MerchantLocationPreview } from "../types";

type LocationMapInnerProps = {
  locations: MerchantLocationPreview[];
};

export default function LocationMapInner({
  locations,
}: LocationMapInnerProps) {
  return (
    <MapContainer
      className="lc-map"
      center={[40.72, -73.97]}
      zoom={11}
      dragging={false}
      zoomControl={false}
      scrollWheelZoom={false}
      doubleClickZoom={false}
      boxZoom={false}
      touchZoom={false}
      keyboard={false}
    >
      <TileLayer
        attribution="&copy; OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {locations.map((location) => {
        const markerColor = location.status === "open" ? "#c1121f" : "#6a6a6a";

        return (
          <CircleMarker
            key={location.id}
            center={[location.lat, location.lng]}
            pathOptions={{
              color: markerColor,
              fillColor: markerColor,
              fillOpacity: 0.9,
              weight: 2,
            }}
            radius={8}
          >
            <Tooltip permanent={false}>
              <span>{location.name}</span>
              <br />
              <span>{location.neighborhood}</span>
            </Tooltip>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
