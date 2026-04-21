import "server-only";

type GeoLocation = {
  id: string;
  lat: number | null;
  lng: number | null;
};

export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earthRadiusM = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) ** 2;

  return 2 * earthRadiusM * Math.asin(Math.sqrt(a));
}

export function nearestApplicable(
  scanPos: { lat: number; lng: number } | null,
  locations: GeoLocation[],
) {
  if (!scanPos) {
    return [];
  }

  return locations
    .filter(
      (location): location is GeoLocation & { lat: number; lng: number } =>
        typeof location.lat === "number" && typeof location.lng === "number",
    )
    .map((location) => ({
      location_id: location.id,
      distance_m: haversineMeters(
        scanPos.lat,
        scanPos.lng,
        location.lat,
        location.lng,
      ),
    }))
    .sort((a, b) => a.distance_m - b.distance_m);
}
