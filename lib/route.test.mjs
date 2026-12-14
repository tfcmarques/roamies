import assert from "node:assert/strict";
import { test } from "node:test";
import { findRoute, routeUrl, runsOf } from "./route.ts";

const stop = (id, travel) => ({ id, travel, lat: 1, lng: 2 });
const shape = (stops) => runsOf(stops).map((r) => [r.travel, r.stops.map((s) => s.id).join("")]);

test("stops reached the same way share one route, and runs meet at a stop", () => {
  assert.deepEqual(shape([]), []);
  assert.deepEqual(shape([stop("a", "car")]), []);
  assert.deepEqual(shape([stop("a", "car"), stop("b", "car"), stop("c", "foot"), stop("d", "transit")]), [
    ["car", "abc"],
    ["foot", "cd"],
  ]);
});

test("the router gets longitude first, and is never asked about public transport", () => {
  const stops = [{ lat: 1, lng: 2 }, { lat: 3, lng: 4 }];
  assert.match(routeUrl({ travel: "foot", stops }), /routed-foot\/route\/v1\/driving\/2,1;4,3\?/);
  assert.equal(routeUrl({ travel: "transit", stops }), null);
});

test("requests wait a second, answers are remembered, failures are not", async (t) => {
  const asked = [];
  t.mock.method(globalThis, "fetch", async (url) => {
    asked.push({ url, at: performance.now() });
    if (url === "down" && asked.length === 1) return new Response("", { status: 503 });
    if (url === "island") return new Response("{}", { status: 400 });
    return Response.json({
      routes: [{ geometry: { coordinates: [[2, 1]] }, legs: [{ distance: 1500, duration: 120 }] }],
    });
  });
  await assert.rejects(findRoute("down"));
  const [again, , island] = await Promise.all([findRoute("down"), findRoute("down"), findRoute("island")]);
  assert.deepEqual(again, { line: [{ lat: 1, lng: 2 }], legs: [{ km: 1.5, minutes: 2 }] });
  assert.equal(island, null);
  assert.deepEqual(asked.map((a) => a.url), ["down", "down", "island"]);
  for (const i of [1, 2]) assert.ok(asked[i].at - asked[i - 1].at > 950);
});
