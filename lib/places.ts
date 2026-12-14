// Place search by Photon (photon.komoot.io): free, no key, fair use. Only search when asked to,
// never on every keystroke.
import type { LegFound, Travel } from "./route";

export type Place = { name: string; detail: string; lat: number; lng: number };
/** west, south, east, north */
export type Bounds = [number, number, number, number];

type Feature = {
  properties: {
    name?: string;
    street?: string;
    city?: string;
    state?: string;
    extent?: [number, number, number, number];
  };
  geometry: { coordinates: [number, number] };
};

async function photon(params: Record<string, string>): Promise<Feature[]> {
  const query = new URLSearchParams({ lang: "en", ...params });
  const response = await fetch(`https://photon.komoot.io/api/?${query}`);
  if (!response.ok) throw new Error(`Photon answered ${response.status}`);
  return (await response.json()).features;
}

export function toPlace({ properties: p, geometry }: Feature): Place[] {
  const [lng, lat] = geometry.coordinates;
  if (!p.name) return [];
  const detail = [p.street, p.city, p.state].filter((part) => part && part !== p.name).join(", ");
  return [{ name: p.name, detail, lat, lng }];
}

export async function searchCities(q: string, country: string): Promise<Place[]> {
  const found = await photon({ q, countrycode: country, layer: "city", limit: "6" });
  return found.flatMap(toPlace);
}

export async function searchPlaces(
  q: string,
  country: string,
  near?: { lat: number; lng: number },
): Promise<Place[]> {
  const found = await photon({
    q,
    countrycode: country,
    limit: "6",
    ...(near && { lat: String(near.lat), lon: String(near.lng) }),
  });
  return found.flatMap(toPlace);
}

export async function countryBounds(country: string): Promise<Bounds | null> {
  const name = new Intl.DisplayNames("en", { type: "region" }).of(country) ?? country;
  const [found] = await photon({ q: name, countrycode: country, layer: "country", limit: "1" });
  const extent = found?.properties.extent;
  if (!extent) return null;
  // Photon's order is west, north, east, south
  const [west, north, east, south] = extent;
  return [west, south, east, north];
}

type Spot = { lat: number; lng: number };

/** Rough distance, good enough to compare places. */
export function distance(a: Spot, b: Spot): number {
  const lng = Math.abs(a.lng - b.lng);
  const squash = Math.cos((((a.lat + b.lat) / 2) * Math.PI) / 180);
  return Math.hypot(a.lat - b.lat, Math.min(lng, 360 - lng) * squash);
}

export function nearest<T extends Spot>(to: Spot, items: T[]): T | undefined {
  return items.toSorted((a, b) => distance(to, a) - distance(to, b))[0];
}

/** "8.3 km, 11 min" along a found route. Otherwise "About 1.2 km" in a straight line, with a
    walking time that allows 30% for real streets. */
export function legText(a: Spot, b: Spot, travel: Travel, found?: LegFound): string {
  const km = found?.km ?? distance(a, b) * 111.2;
  if (km < 0.05) return "Right next door";
  const far = `${found ? "" : "About "}${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
  const minutes = found?.minutes ?? (travel === "foot" ? ((km * 1.3) / 4.8) * 60 : null);
  return minutes === null ? far : `${far}, ${duration(minutes)}`;
}

function duration(minutes: number): string {
  const total = Math.max(1, Math.round(minutes));
  if (total < 60) return `${total} min`;
  return total % 60 ? `${Math.floor(total / 60)} h ${total % 60} min` : `${total / 60} h`;
}

const googleModes: Record<Travel, string> = { car: "driving", foot: "walking", bike: "bicycling", transit: "transit" };

/** Opens Google Maps in its own tab, for turn-by-turn directions and timetables. */
export const directionsUrl = (a: Spot, b: Spot, travel: Travel) =>
  `https://www.google.com/maps/dir/?api=1&origin=${a.lat},${a.lng}&destination=${b.lat},${b.lng}&travelmode=${googleModes[travel]}`;
