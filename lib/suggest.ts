import type { Tables } from "./database.types";
import type { Pin } from "./pins";
import { distance, nearest } from "./places.ts";

const STOPS_PER_DAY = 5;
const MEALS_PER_DAY = 2;

type City = Pick<Tables<"cities">, "id" | "lat" | "lng">;
type Pinned = Pick<Pin, "id" | "city_id" | "category" | "type" | "lat" | "lng" | "created_at" | "votes">;

/** Most votes first, then Want before Wouldn't mind, then oldest. */
export function byPriority(a: Pinned, b: Pinned) {
  return (
    b.votes.length - a.votes.length ||
    Number(b.type === "want") - Number(a.type === "want") ||
    a.created_at.localeCompare(b.created_at) ||
    a.id.localeCompare(b.id)
  );
}

/**
 * Suggested days as lists of pin ids. With a dayCount, the least wanted pins are left out when
 * they don't fit, and spare days stay empty.
 */
export function suggestDays(pins: Pinned[], cities: City[], dayCount?: number): string[][] {
  const byCity = cities
    .map((city) => {
      const own = pins.filter((p) => p.city_id === city.id && p.type !== "personal").sort(byPriority);
      const meals = own.filter((p) => p.category === "eat").length;
      return {
        ...city,
        pins: own,
        votes: own.reduce((sum, p) => sum + p.votes.length, 0),
        needs: Math.max(Math.ceil(own.length / STOPS_PER_DAY), Math.ceil(meals / MEALS_PER_DAY)),
        days: 0,
      };
    })
    .filter((city) => city.pins.length > 0)
    .sort((a, b) => b.votes - a.votes || b.pins.length - a.pins.length);

  // Every city gets a day while they last, most voted first; the rest go where most is missing.
  let left = dayCount ?? Infinity;
  for (const city of byCity) if (left-- > 0) city.days = 1;
  for (; left > 0; left--) {
    const [neediest] = byCity.toSorted((a, b) => b.needs - b.days - (a.needs - a.days));
    if (!neediest || neediest.needs <= neediest.days) break;
    neediest.days++;
  }

  const days: string[][] = [];
  // Travel from city to nearest city, starting with the most voted.
  let remaining = byCity.filter((city) => city.days > 0);
  let here = remaining[0];
  while (here) {
    days.push(...cityDays(here.pins, here.days));
    remaining = remaining.filter((city) => city !== here);
    here = nearest(here, remaining)!;
  }
  while (dayCount && days.length < dayCount) days.push([]);
  return days;
}

function cityDays(ranked: Pinned[], count: number): string[][] {
  const meals = ranked.filter((p) => p.category === "eat").slice(0, count * MEALS_PER_DAY);
  const sights = ranked
    .filter((p) => p.category !== "eat")
    .slice(0, count * STOPS_PER_DAY - meals.length);
  const chosen = [...meals, ...sights].sort(byPriority);

  // Neighborhoods: start from the top pin, then keep taking the pin farthest from the others.
  const centers = chosen.slice(0, 1);
  while (centers.length < count) {
    const gap = (p: Pinned) => Math.min(...centers.map((c) => distance(p, c)));
    const [farthest] = chosen.filter((p) => !centers.includes(p)).sort((a, b) => gap(b) - gap(a));
    if (!farthest) break;
    centers.push(farthest);
  }

  const days = centers.map((center) => ({ center, meals: [] as Pinned[], sights: [] as Pinned[] }));
  const place = (pin: Pinned, list: "meals" | "sights", hasRoom: (day: (typeof days)[0]) => boolean) =>
    days
      .filter(hasRoom)
      .sort((a, b) => distance(pin, a.center) - distance(pin, b.center))[0]
      ?.[list].push(pin);
  for (const pin of meals) place(pin, "meals", (day) => day.meals.length < MEALS_PER_DAY);
  for (const pin of sights)
    place(pin, "sights", (day) => day.meals.length + day.sights.length < STOPS_PER_DAY);

  return days.map(({ meals, sights }) => walkingOrder(sights, meals).map((pin) => pin.id));
}

function permutations<T>(items: T[]): T[][] {
  if (items.length < 2) return [items];
  return items.flatMap((item, i) =>
    permutations(items.toSpliced(i, 1)).map((rest) => [item, ...rest]),
  );
}

/**
 * The shortest way through a day: morning sights, lunch, afternoon sights, dinner. Tries every
 * order, which is at most 120 × 2 for five stops. Ties keep the most wanted first.
 */
function walkingOrder(sights: Pinned[], meals: Pinned[]): Pinned[] {
  const noon = Math.ceil(sights.length / 2);
  let best: Pinned[] = [];
  let shortest = Infinity;
  for (const [lunch, dinner] of permutations(meals))
    for (const order of permutations(sights)) {
      const day = [...order.slice(0, noon), lunch, ...order.slice(noon), dinner].filter((p) => !!p);
      const length = day.reduce((sum, p, i) => (i ? sum + distance(day[i - 1], p) : 0), 0);
      if (length < shortest) [best, shortest] = [day, length];
    }
  return best;
}

/** Personal pins by the day whose stops they are closest to. */
export function sideTrips<P extends Pick<Pin, "id" | "type" | "lat" | "lng">>(
  pins: P[],
  stops: Pick<Tables<"day_stops">, "day_id" | "pin_id">[],
): Map<string, P[]> {
  const byId = new Map(pins.map((pin) => [pin.id, pin]));
  const planned = stops.flatMap(({ day_id, pin_id }) => {
    const pin = byId.get(pin_id);
    return pin ? [{ day_id, lat: pin.lat, lng: pin.lng }] : [];
  });
  const trips = new Map<string, P[]>();
  for (const pin of pins) {
    const day = pin.type === "personal" && nearest(pin, planned)?.day_id;
    if (day) trips.set(day, [...(trips.get(day) ?? []), pin]);
  }
  return trips;
}
