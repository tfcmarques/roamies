import assert from "node:assert/strict";
import { test } from "node:test";
import { directionsUrl, legText, nearest, toPlace } from "./places.ts";

const tokyo = { name: "Tokyo", lat: 35.68, lng: 139.69 };
const osaka = { name: "Osaka", lat: 34.69, lng: 135.5 };

test("nearest picks the closest city", () => {
  assert.equal(nearest({ lat: 35.01, lng: 135.77 }, [tokyo, osaka]), osaka);
  assert.equal(nearest({ lat: 35, lng: 139 }, []), undefined);
});

test("nearest works across the date line", () => {
  const suva = { name: "Suva", lat: -18.1, lng: 178.4 };
  const apia = { name: "Apia", lat: -13.8, lng: -171.8 };
  assert.equal(nearest({ lat: -17, lng: -179.9 }, [apia, suva]), suva);
});

test("nearest accounts for degrees of longitude shrinking up north", () => {
  const east = { name: "east", lat: 65, lng: 22 };
  const north = { name: "north", lat: 66.5, lng: 20 };
  assert.equal(nearest({ lat: 65, lng: 20 }, [north, east]), east);
});

test("toPlace skips unnamed results and doesn't repeat the name", () => {
  const geometry = { coordinates: [135.7, 35] };
  assert.deepEqual(toPlace({ properties: { street: "X" }, geometry }), []);
  assert.deepEqual(toPlace({ properties: { name: "Kyoto", city: "Kyoto", state: "Kansai" }, geometry }), [
    { name: "Kyoto", detail: "Kansai", lat: 35, lng: 135.7 },
  ]);
});

test("legText gives distance, and walking time only when it's walkable", () => {
  const a = { lat: 0, lng: 0 };
  assert.equal(legText(a, a), "Right next door");
  assert.equal(legText(a, { lat: 1 / 111.2, lng: 0 }), "About 1.0 km, 16 min on foot");
  assert.equal(legText(a, { lat: 5 / 111.2, lng: 0 }), "About 5.0 km");
  assert.equal(legText(a, { lat: 1, lng: 0 }), "About 111 km");
});

test("directions go from one stop to the next", () => {
  const url = new URL(directionsUrl({ lat: 1.5, lng: -2 }, { lat: 3, lng: 4 }));
  assert.equal(url.host, "www.google.com");
  assert.deepEqual([url.searchParams.get("origin"), url.searchParams.get("destination")], ["1.5,-2", "3,4"]);
});
