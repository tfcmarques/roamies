import { useEffect, useMemo, useState } from "react";
import type { RoadDay } from "./roadmap";
import { findRoute, legKey, routeUrl, runsOf, type LegFound, type RouteFound } from "./route";

/** The plan's connections. They start out straight and follow real streets as the router answers. */
export function useRoutes(road: RoadDay[]) {
  const [found, setFound] = useState<Record<string, RouteFound>>({});
  const asked = useMemo(
    () => road.flatMap((day) => runsOf(day.stops).map((run) => ({ day, run, url: routeUrl(run) }))),
    [road],
  );

  // a string, so a live update elsewhere doesn't start over
  const urls = asked.flatMap(({ url }) => url ?? []).join(" ");
  useEffect(() => {
    let current = true;
    for (const url of urls.split(" ").filter(Boolean))
      findRoute(url)
        .then((route) => current && route && setFound((before) => ({ ...before, [url]: route })))
        .catch(() => {}); // the straight line stays
    return () => {
      current = false;
    };
  }, [urls]);

  return useMemo(() => {
    const legs = new Map<string, LegFound>();
    const runs = asked.map(({ day, run, url }) => {
      const route = url ? found[url] : undefined;
      route?.legs.forEach((leg, i) => legs.set(legKey(run.stops[i].id, run.stops[i + 1].id, run.travel), leg));
      return {
        dayId: day.id,
        color: day.color,
        // the router starts at the nearest street, so join it to the pins
        points: route ? [run.stops[0], ...route.line, run.stops[run.stops.length - 1]] : run.stops,
        straight: !route,
      };
    });
    return { runs, legs };
  }, [asked, found]);
}
