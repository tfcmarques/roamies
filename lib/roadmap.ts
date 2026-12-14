import type { Tables } from "./database.types";
import type { Pin } from "./pins";
import type { Bounds } from "./places";
import type { Travel } from "./route";

type Spot = { lat: number; lng: number };

/** Number of --route-N colors in theme.css. Days take turns. */
const COLORS = 6;
export const routeColor = (day: number) => `--route-${(day % COLORS) + 1}`;

/** A planned pin with its day_stops row: which one, and how to get to the next stop. */
export type RoadStop = Pin & { stopId: string; travel: Travel };
export type RoadDay = { id: string; color: string; stops: RoadStop[] };

export function buildRoadmap(
  days: Pick<Tables<"days">, "id">[],
  stops: Pick<Tables<"day_stops">, "id" | "day_id" | "pin_id" | "travel">[],
  pins: Pin[],
): RoadDay[] {
  const byId = new Map(pins.map((pin) => [pin.id, pin]));
  return days.map((day, i) => ({
    id: day.id,
    color: routeColor(i),
    stops: stops
      .filter((s) => s.day_id === day.id)
      .flatMap((s) => {
        const pin = byId.get(s.pin_id);
        return pin ? { ...pin, stopId: s.id, travel: s.travel } : [];
      }),
  }));
}

/** West, south, east, north around all spots, or null without any. */
export function boundsOf(spots: Spot[]): Bounds | null {
  if (!spots.length) return null;
  const lats = spots.map((s) => s.lat);
  const lngs = spots.map((s) => s.lng);
  return [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)];
}

/** Where a day's milestone sits across the road, in percent. Swings left, middle, right, middle. */
export const roadX = (day: number) => [22, 50, 78, 50][day % 4];
