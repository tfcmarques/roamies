// Routes along real streets by FOSSGIS's OpenStreetMap router (routing.openstreetmap.de): free, no
// key, at most one request a second. It has no public transport, so those stretches stay straight.
import type { Enums } from "./database.types";

export type Travel = Enums<"travel_mode">;
export const travelModes: Record<Travel, string> = {
  car: "By car",
  foot: "On foot",
  bike: "By bike",
  transit: "Transit",
};

type Spot = { lat: number; lng: number };
export type LegFound = { km: number; minutes: number };
export type RouteFound = { line: Spot[]; legs: LegFound[] };

/** Stops in a row reached the same way, so one request covers them all. */
export type Run<T> = { travel: Travel; stops: T[] };

/** A stop's travel says how to get from it to the next one. */
export function runsOf<T extends { travel: Travel }>(stops: T[]): Run<T>[] {
  const runs: Run<T>[] = [];
  stops.slice(0, -1).forEach((stop, i) => {
    const last = runs.at(-1);
    if (last?.travel === stop.travel) last.stops.push(stops[i + 1]);
    else runs.push({ travel: stop.travel, stops: [stop, stops[i + 1]] });
  });
  return runs;
}

/** null when there's nothing to ask: the router doesn't know public transport. */
export function routeUrl({ travel, stops }: Run<Spot>): string | null {
  if (travel === "transit") return null;
  const spots = stops.map((s) => `${s.lng},${s.lat}`).join(";");
  return `https://routing.openstreetmap.de/routed-${travel}/route/v1/driving/${spots}?overview=full&geometries=geojson`;
}

async function ask(url: string): Promise<RouteFound | null> {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (response.status === 400) return null; // no way there, such as an island
  if (!response.ok) throw new Error(`The router answered ${response.status}`);
  const [route] = (await response.json()).routes;
  return {
    line: route.geometry.coordinates.map(([lng, lat]: [number, number]) => ({ lat, lng })),
    legs: route.legs.map((leg: { distance: number; duration: number }) => ({
      km: leg.distance / 1000,
      minutes: leg.duration / 60,
    })),
  };
}

const cache = new Map<string, Promise<RouteFound | null>>();
let queue: Promise<unknown> = Promise.resolve();

/** Remembers answers until the page closes. A failed request can be tried again. */
export function findRoute(url: string): Promise<RouteFound | null> {
  const known = cache.get(url);
  if (known) return known;
  const found = queue.then(() => ask(url));
  cache.set(url, found);
  queue = found
    .catch(() => cache.delete(url))
    .then(() => new Promise((resolve) => setTimeout(resolve, 1000)));
  return found;
}

export const legKey = (fromPin: string, toPin: string, travel: Travel) => `${fromPin} ${toPin} ${travel}`;
