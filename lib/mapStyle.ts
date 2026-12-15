import type { ExpressionSpecification, StyleSpecification } from "maplibre-gl";
import type { Pin } from "./pins";

const notForTrips = ["bus", "hospital", "school", "college", "office", "parking", "post"];

/** Repaints OpenFreeMap's style in the app's own colors and typeface. cssVar reads a theme variable. */
export function roamiesStyle(style: StyleSpecification, cssVar: (name: string) => string): StyleSpecification {
  const ink = cssVar("--color-ink");
  const cream = cssVar("--color-cream");

  const layers = style.layers.flatMap((layer): typeof layer[] => {
    if (layer.type === "background") return [{ ...layer, paint: { "background-color": cream } }];
    const source = "source-layer" in layer ? layer["source-layer"] : undefined;
    // school, hospital and factory tints only add noise
    if (source === "landuse") return [];

    if (layer.type === "fill") {
      const color =
        source === "water" ? cssVar("--map-water")
        : source === "building" ? cssVar("--map-building")
        : source === "park" || /wood|grass/.test(layer.id) ? cssVar("--map-park")
        : layer.id === "landcover-sand" ? cssVar("--map-sand")
        : null;
      if (!color) return [layer];
      return [{ ...layer, paint: { "fill-color": color, "fill-opacity": layer.id === "landcover-wood" ? 0.6 : 1 } }];
    }

    if (layer.type === "line") {
      const color =
        source === "waterway" ? cssVar("--map-water")
        : source !== "transportation" ? null
        : /casing|path|rail|ferry|cablecar/.test(layer.id) ? cssVar("--map-road-edge")
        : /motorway|trunk|primary/.test(layer.id) ? cssVar("--map-road-main")
        : cssVar("--map-road");
      return [color ? { ...layer, paint: { ...layer.paint, "line-color": color } } : layer];
    }

    if (layer.type === "symbol" && layer.layout?.["text-field"]) {
      // shields keep their own text color, to stay readable on the sign
      if (/shield/.test(layer.id)) return [layer];
      const water = source === "waterway" || source === "water_name";
      return [{
        ...layer,
        // places to pin show up a zoom level early, without errands and stops crowding them out
        ...(source === "poi" && {
          minzoom: (layer.minzoom ?? 14) - 1,
          filter: ["all", layer.filter ?? true, ["!", ["in", ["get", "class"], ["literal", notForTrips]]], ["!=", ["get", "subclass"], "tram_stop"]] as ExpressionSpecification,
        }),
        // MapLibre reads the weight from the first name; the theme's font does the drawing
        layout: { ...layer.layout, "text-font": ["Roamies Medium", ...cssVar("--font-rounded").split(/\s*,\s*/)] },
        paint: {
          ...layer.paint,
          "text-color": water ? cssVar("--map-water-text") : ink,
          "text-halo-color": cream,
          "text-halo-width": 1.5,
        },
      }];
    }
    return [layer];
  });

  // without a glyphs URL, MapLibre draws labels with the page's fonts
  const repainted = { ...style, layers };
  delete repainted.glyphs;
  return repainted;
}

/** A place drawn on the map itself, ready to become a pin. */
export type MapPlace = Pick<Pin, "name" | "category">;

const eateries = new Set(["restaurant", "fast_food", "cafe", "bar", "beer", "ice_cream", "bakery"]);
const shops = new Set(["shop", "grocery", "clothing_store", "alcohol_shop", "music"]);

/** Reads a tapped map label; null when it has no name. */
export function toMapPlace(properties: Record<string, unknown>): MapPlace | null {
  const name = properties.name_en || properties["name:latin"] || properties.name;
  if (typeof name !== "string") return null;
  const kind = String(properties.class);
  return { name: name.slice(0, 120), category: eateries.has(kind) ? "eat" : shops.has(kind) ? "shop" : "see" };
}
