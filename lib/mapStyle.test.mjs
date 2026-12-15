import assert from "node:assert/strict";
import { test } from "node:test";
import { roamiesStyle, toMapPlace } from "./mapStyle.ts";

test("the map takes the app's colors and font, and drops the font server", () => {
  const style = roamiesStyle(
    {
      version: 8,
      glyphs: "https://fonts.test/{fontstack}/{range}.pbf",
      sources: {},
      layers: [
        { id: "background", type: "background" },
        { id: "landuse-school", type: "fill", source: "x", "source-layer": "landuse" },
        { id: "water", type: "fill", source: "x", "source-layer": "water" },
        { id: "poi_r1", type: "symbol", source: "x", "source-layer": "poi", minzoom: 15, filter: ["has", "name"], layout: { "text-field": "a", "text-size": 12 } },
      ],
    },
    (name) => (name === "--font-rounded" ? '"Fredoka", "Fredoka Fallback"' : name),
  );
  assert.equal("glyphs" in style, false);
  assert.deepEqual(style.layers.map((l) => l.id), ["background", "water", "poi_r1"]);
  assert.equal(style.layers[1].paint["fill-color"], "--map-water");
  assert.deepEqual(style.layers[2].layout["text-font"], ["Roamies Medium", '"Fredoka"', '"Fredoka Fallback"']);
  assert.equal(style.layers[2].layout["text-size"], 12);
  assert.equal(style.layers[2].minzoom, 14);
  assert.deepEqual(style.layers[2].filter.slice(0, 2), ["all", ["has", "name"]]);
});

test("a tapped place knows its name and whether you see, eat or shop there", () => {
  assert.deepEqual(toMapPlace({ name: "寿司", name_en: "Sushi", class: "restaurant" }), { name: "Sushi", category: "eat" });
  assert.deepEqual(toMapPlace({ name: "Prado", class: "museum" }), { name: "Prado", category: "see" });
  assert.deepEqual(toMapPlace({ name: "Zara", class: "clothing_store" }), { name: "Zara", category: "shop" });
  assert.equal(toMapPlace({ class: "parking" }), null);
  assert.equal(toMapPlace({ name: "x".repeat(200), class: "bar" }).name.length, 120);
});
