"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { Map as MapLibre, Marker, type ExpressionSpecification, type GeoJSONSource, NavigationControl, setWorkerUrl } from "maplibre-gl";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { roamiesStyle, toMapPlace, type MapPlace } from "@/lib/mapStyle";
import type { Bounds } from "@/lib/places";
import { pinColors, pinIcons, pinTypes, voteCount, type Pin } from "@/lib/pins";

setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);

export type Point = { lat: number; lng: number };
/** Part of a day's way from stop to stop. color is a CSS variable name. straight: not along real streets. */
export type Route = { color: string; points: Point[]; dim: boolean; straight: boolean };
export type PinLabel = { text: string; spoken: string; color: string; dim: boolean };
export type Target = { bounds: Bounds } | { point: Point };

export default function MapView({
  pins,
  target,
  draft,
  selectedId,
  labels,
  routes,
  covered = true,
  onTap,
  onPin,
}: {
  pins: Pin[];
  target: Target | null;
  draft: Point | null;
  selectedId: string | null;
  /** Roadmap stops by pin id: a number in the day's color instead of the usual look. */
  labels?: Map<string, PinLabel>;
  routes?: Route[];
  /** A card overlaps the map, so selected pins must move out from under it. */
  covered?: boolean;
  /** place is set when the tap landed on a named spot on the map. */
  onTap: (point: Point, place?: MapPlace) => void;
  onPin: (id: string) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibre>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const tapped = useEffectEvent(onTap);
  const pinned = useEffectEvent(onPin);

  useEffect(() => {
    let created: MapLibre;
    try {
      created = new MapLibre({
        container: container.current!,
        style: "https://tiles.openfreemap.org/styles/bright",
        transformStyle: (_, style) => {
          const theme = getComputedStyle(document.documentElement);
          return roamiesStyle(style, (name) => theme.getPropertyValue(name).trim());
        },
        center: [10, 25],
        zoom: 1,
        attributionControl: { compact: true },
      });
    } catch {
      // no WebGL; reported outside the effect body
      queueMicrotask(() => setFailed(true));
      return;
    }
    // OSM's licence wants the credits visible first, then lets them collapse behind the (i) after
    // five seconds or on any interaction. MapLibre itself already does so on drag.
    const collapseCredits = () =>
      created
        .getContainer()
        .querySelector(".maplibregl-compact-show")
        ?.classList.remove("maplibregl-compact-show");
    let timer: ReturnType<typeof setTimeout>;
    created.once("load", () => {
      setLoaded(true);
      timer = setTimeout(collapseCredits, 5000);
    });
    created.on("click", collapseCredits);
    created.on("zoomstart", (event) => event.originalEvent && collapseCredits());
    created.addControl(new NavigationControl({ showCompass: false }), "top-right");
    created.on("click", (event) => {
      const at = { lat: event.lngLat.lat, lng: event.lngLat.wrap().lng };
      const { x, y } = event.point;
      // a fingertip's margin around the tap; nothing to find until the style is in
      const nearby = created.isStyleLoaded()
        ? created.queryRenderedFeatures([[x - 12, y - 12], [x + 12, y + 12]])
        : [];
      for (const { sourceLayer, geometry, properties } of nearby) {
        const place = sourceLayer === "poi" && geometry.type === "Point" && toMapPlace(properties);
        if (!place) continue;
        const [lng, lat] = geometry.coordinates;
        return tapped({ lat, lng }, place);
      }
      tapped(at);
    });
    map.current = created;
    return () => {
      clearTimeout(timer);
      map.current = null;
      setLoaded(false);
      created.remove();
    };
  }, []);

  useEffect(() => {
    if (!target || !map.current) return;
    // its box may have just changed size (DragSheet), which the map only notices a frame later
    map.current.resize();
    // a short strip has no room for the usual margin
    const padding = Math.min(40, map.current.getContainer().clientHeight / 5);
    if ("bounds" in target) map.current.fitBounds(target.bounds, { padding, maxZoom: 15 });
    else map.current.flyTo({ center: target.point, zoom: 11 });
  }, [target]);

  const selected = pins.find((pin) => pin.id === selectedId);
  const lat = draft?.lat ?? selected?.lat;
  const lng = draft?.lng ?? selected?.lng;
  useEffect(() => {
    if (!map.current || lat === undefined || lng === undefined) return;
    // the open card covers the bottom on phones (45dvh, see Sheet in MapScreen; the cities take 68px on top) and the left on wider screens
    const { clientWidth } = map.current.getContainer();
    map.current.easeTo({
      center: { lat, lng },
      zoom: Math.max(map.current.getZoom(), 11),
      offset: !covered ? [0, 0] : clientWidth < 640 ? [0, 34 - window.innerHeight * 0.225] : [180, 0],
    });
  }, [lat, lng, covered]);

  useEffect(() => {
    if (!map.current) return;
    const markers = pins.map((pin) => {
      const element = document.createElement("button");
      element.type = "button";
      const label = labels?.get(pin.id);
      element.textContent = label ? label.text : pinIcons[pin.category];
      const votes = pin.votes.length;
      element.setAttribute(
        "aria-label",
        label
          ? `${label.spoken}, ${pin.name}`
          : `${pin.name}, ${pinTypes[pin.type]}${votes ? `, ${voteCount(votes)}` : ""}`,
      );
      if (votes && !label) {
        const badge = document.createElement("span");
        badge.className = "pin-votes";
        badge.textContent = String(votes);
        element.append(badge);
      }
      element.className = `pin ${label ? "pin-number" : pinColors[pin.type]} ${pin.id === selectedId ? "pin-selected" : ""}`;
      if (label) {
        element.style.background = `var(${label.color})`;
        if (label.dim) element.style.filter = "opacity(0.45)"; // MapLibre owns the opacity property
      }
      element.addEventListener("click", (event) => {
        event.stopPropagation();
        pinned(pin.id);
      });
      return new Marker({ element }).setLngLat(pin).addTo(map.current!);
    });
    return () => markers.forEach((marker) => marker.remove());
  }, [pins, selectedId, labels]);

  useEffect(() => {
    if (!loaded || !map.current) return;
    const theme = getComputedStyle(document.documentElement);
    const data: GeoJSON.FeatureCollection = {
      type: "FeatureCollection",
      features: (routes ?? [])
        .filter((route) => route.points.length > 1)
        .map((route) => ({
          type: "Feature",
          properties: { color: theme.getPropertyValue(route.color).trim(), dim: route.dim, straight: route.straight },
          geometry: { type: "LineString", coordinates: route.points.map((p) => [p.lng, p.lat]) },
        })),
    };
    const source = map.current.getSource<GeoJSONSource>("routes");
    if (source) {
      source.setData(data);
      return;
    }
    map.current.addSource("routes", {
      type: "geojson",
      data,
      attribution:
        'Routes by <a href="https://routing.openstreetmap.de/about.html" target="_blank">FOSSGIS</a>, <a href="https://www.openstreetmap.org/fixthemap" target="_blank">fix the map</a>',
    });
    const layout = { "line-cap": "round", "line-join": "round" } as const;
    const opacity = ["case", ["get", "dim"], 0.3, 1] as ExpressionSpecification;
    map.current.addLayer({
      id: "routes-edge",
      type: "line",
      source: "routes",
      layout,
      paint: { "line-color": theme.getPropertyValue("--color-ink").trim(), "line-width": 8, "line-opacity": opacity },
    });
    map.current.addLayer({
      id: "routes",
      type: "line",
      source: "routes",
      filter: ["!", ["get", "straight"]],
      layout,
      paint: { "line-color": ["get", "color"], "line-width": 5, "line-opacity": opacity },
    });
    map.current.addLayer({
      id: "routes-straight",
      type: "line",
      source: "routes",
      filter: ["get", "straight"],
      paint: { "line-color": ["get", "color"], "line-width": 5, "line-dasharray": [2, 1], "line-opacity": opacity },
    });
  }, [routes, loaded]);

  useEffect(() => {
    if (!draft || !map.current) return;
    const marker = new Marker({ color: "#2b2320" }).setLngLat(draft).addTo(map.current);
    return () => {
      marker.remove();
    };
  }, [draft]);

  return (
    // isolate: the markers' z-index must not lift them over the cards on top of the map
    <div className="absolute inset-0 isolate">
      <div ref={container} className="h-full w-full" />
      {failed && (
        <p role="alert" className="absolute inset-x-4 top-4 rounded-card bg-white p-4">
          This browser can&apos;t show the map (WebGL is off).
        </p>
      )}
    </div>
  );
}
