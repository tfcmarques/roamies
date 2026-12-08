import assert from "node:assert/strict";
import { test } from "node:test";
import { boundsOf, buildRoadmap, roadX, routeColor } from "./roadmap.ts";

test("buildRoadmap keeps day and stop order and skips missing pins", () => {
  const pins = ["a", "b", "c"].map((id) => ({ id }));
  const road = buildRoadmap(
    [{ id: "d1" }, { id: "d2" }],
    [
      { day_id: "d2", pin_id: "c" },
      { day_id: "d1", pin_id: "b" },
      { day_id: "d1", pin_id: "gone" },
      { day_id: "d1", pin_id: "a" },
    ],
    pins,
  );
  assert.deepEqual(
    road.map((d) => [d.id, d.stops.map((p) => p.id)]),
    [["d1", ["b", "a"]], ["d2", ["c"]]],
  );
  assert.notEqual(road[0].color, road[1].color);
});

test("colors repeat after the last one and neighbors always differ", () => {
  assert.equal(routeColor(6), routeColor(0));
  for (let i = 0; i < 20; i++) assert.notEqual(routeColor(i), routeColor(i + 1));
});

test("the road moves at every day", () => {
  for (let i = 0; i < 12; i++) assert.notEqual(roadX(i), roadX(i + 1));
});

test("boundsOf", () => {
  assert.equal(boundsOf([]), null);
  assert.deepEqual(boundsOf([{ lat: 1, lng: 5 }, { lat: -2, lng: 3 }]), [3, -2, 5, 1]);
});
