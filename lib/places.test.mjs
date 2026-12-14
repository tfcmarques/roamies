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

test("legText uses the found route, or a straight line with only a walking time", () => {
  const a = { lat: 0, lng: 0 };
  const kmAway = (km) => ({ lat: km / 111.2, lng: 0 });
  assert.equal(legText(a, a, "car"), "Right next door");
  assert.equal(legText(a, kmAway(1), "foot"), "About 1.0 km, 16 min");
  assert.equal(legText(a, kmAway(1), "car"), "About 1.0 km");
  assert.equal(legText(a, kmAway(5), "transit"), "About 5.0 km");
  assert.equal(legText(a, kmAway(1), "car", { km: 8.34, minutes: 11.4 }), "8.3 km, 11 min");
  assert.equal(legText(a, kmAway(1), "car", { km: 111, minutes: 119.7 }), "111 km, 2 h");
  assert.equal(legText(a, kmAway(1), "car", { km: 111, minutes: 65 }), "111 km, 1 h 5 min");
});

test("directions go from one stop to the next, the way the group travels", () => {
  const url = new URL(directionsUrl({ lat: 1.5, lng: -2 }, { lat: 3, lng: 4 }, "transit"));
  assert.equal(url.host, "www.google.com");
  assert.deepEqual(
    ["origin", "destination", "travelmode"].map((key) => url.searchParams.get(key)),
    ["1.5,-2", "3,4", "transit"],
  );
});
