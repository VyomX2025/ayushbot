const fallbackPhcs = [
  { id: "m1", name: "Community Health Center", lat: 28.6139, lon: 77.209, amenity: "hospital" },
  { id: "m2", name: "Primary Health Centre Block A", lat: 28.6079, lon: 77.205, amenity: "clinic" },
  { id: "m3", name: "Rural Clinic Seva Kendra", lat: 28.619, lon: 77.216, amenity: "clinic" },
];

export function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function fetchNearbyPHCs(lat, lon) {
  const overpassQuery = `
[out:json];
(
  node(around:8000,${lat},${lon})["amenity"~"hospital|clinic"];
  way(around:8000,${lat},${lon})["amenity"~"hospital|clinic"];
  node(around:8000,${lat},${lon})["healthcare"~"hospital|clinic|centre"];
  way(around:8000,${lat},${lon})["healthcare"~"hospital|clinic|centre"];
);
out center 15;
`;

  try {
    const response = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: overpassQuery,
    });
    if (!response.ok) throw new Error("Overpass unavailable");
    const data = await response.json();
    const rows = (data.elements || [])
      .map((item) => {
        const itemLat = item.lat || item.center?.lat;
        const itemLon = item.lon || item.center?.lon;
        if (!itemLat || !itemLon) return null;
        const distanceKm = haversineDistanceKm(lat, lon, itemLat, itemLon);
        return {
          id: String(item.id),
          name: item.tags?.name || "Nearby Health Center",
          lat: itemLat,
          lon: itemLon,
          amenity: item.tags?.amenity || item.tags?.healthcare || "clinic",
          open: item.tags?.opening_hours ? "Open hours listed" : "Status unknown",
          distanceKm,
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 5);
    if (!rows.length) throw new Error("No data");
    return rows;
  } catch {
    return fallbackPhcs.map((item) => ({
      ...item,
      open: "Status unknown",
      distanceKm: haversineDistanceKm(lat, lon, item.lat, item.lon),
    }));
  }
}
