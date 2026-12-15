import assert from "node:assert/strict";
import { test } from "node:test";
import { byPriority, sideTrips, suggestDays } from "./suggest.ts";

const tokyo = { id: "tokyo", lat: 35.68, lng: 139.69 };
const osaka = { id: "osaka", lat: 34.69, lng: 135.5 };
const kyoto = { id: "kyoto", lat: 35.01, lng: 135.77 };
let n = 0;
const pin = (city, over = {}) => ({
  id: `p${++n}`,
  city_id: city.id,
  category: "see",
  type: "want",
  lat: city.lat,
  lng: city.lng,
  created_at: "2027-01-01",
  ...over,
  votes: Array.from({ length: over.votes ?? 0 }, (_, i) => ({ member_id: `m${i}` })),
});
const many = (count, city, over) => Array.from({ length: count }, () => pin(city, over));

test("priority is votes, then Want, then oldest", () => {
  const voted = pin(tokyo, { votes: 1, type: "wouldnt_mind" });
  const want = pin(tokyo);
  const meh = pin(tokyo, { type: "wouldnt_mind" });
  const old = pin(tokyo, { created_at: "2026-01-01" });
  assert.deepEqual([meh, want, old, voted].sort(byPriority), [voted, old, want, meh]);
});

test("nothing pinned suggests nothing, or empty days for set dates", () => {
  assert.deepEqual(suggestDays([], [tokyo]), []);
  assert.deepEqual(suggestDays([], [tokyo], 2), [[], []]);
});

test("at most 5 stops and 2 meals a day, every pin planned once, personal pins never", () => {
  const pins = [...many(11, tokyo), ...many(7, tokyo, { category: "eat" }), pin(tokyo, { type: "personal" })];
  const days = suggestDays(pins, [tokyo]);
  const eat = new Set(pins.filter((p) => p.category === "eat").map((p) => p.id));
  for (const day of days) {
    assert.ok(day.length <= 5);
    assert.ok(day.filter((id) => eat.has(id)).length <= 2);
  }
  assert.equal(days.flat().length, 18);
  assert.equal(new Set(days.flat()).size, 18);
});

test("meals land in the lunch and dinner slots", () => {
  const sights = many(3, tokyo);
  const meals = many(2, tokyo, { category: "eat" });
  const [day] = suggestDays([...meals, ...sights], [tokyo]);
  assert.deepEqual(day, [sights[0].id, sights[1].id, meals[0].id, sights[2].id, meals[1].id]);
});

test("shops are planned like sights, between the meals", () => {
  const sights = many(2, tokyo);
  const shop = pin(tokyo, { category: "shop" });
  const meals = many(2, tokyo, { category: "eat" });
  const [day] = suggestDays([...meals, ...sights, shop], [tokyo]);
  assert.deepEqual(day, [sights[0].id, sights[1].id, meals[0].id, shop.id, meals[1].id]);
});

test("too few days leaves out the least wanted", () => {
  const top = many(5, tokyo, { votes: 2 });
  const rest = many(5, tokyo);
  const days = suggestDays([...rest, ...top], [tokyo], 1);
  assert.deepEqual(new Set(days[0]), new Set(top.map((p) => p.id)));
});

test("spare days stay empty at the end", () => {
  const days = suggestDays(many(2, tokyo), [tokyo], 3);
  assert.deepEqual(days.map((d) => d.length), [2, 0, 0]);
});

test("each day stays in one city and cities are visited nearest first", () => {
  const t = pin(tokyo, { votes: 3 });
  const o = pin(osaka, { votes: 2 });
  const k = pin(kyoto, { votes: 1 });
  assert.deepEqual(suggestDays([o, k, t], [osaka, kyoto, tokyo]), [[t.id], [k.id], [o.id]]);
});

test("with fewer days than cities, the most voted cities win", () => {
  const t = pin(tokyo, { votes: 1 });
  const o = pin(osaka, { votes: 5 });
  assert.deepEqual(suggestDays([t, o], [tokyo, osaka], 1), [[o.id]]);
});

test("neighborhoods stay together", () => {
  const east = many(4, tokyo, { lng: 139.9 });
  const west = many(4, tokyo, { lng: 139.5 });
  const days = suggestDays([east[0], west[0], east[1], west[1], east[2], west[2], east[3], west[3]], [tokyo]);
  assert.deepEqual(
    days.map((d) => new Set(d)),
    [new Set(east.map((p) => p.id)), new Set(west.map((p) => p.id))],
  );
});

test("pins on the same spot still split into days", () => {
  assert.equal(suggestDays(many(12, tokyo), [tokyo]).flat().length, 12);
});

test("side trips go to the closest day", () => {
  const solo = pin(kyoto, { type: "personal" });
  const inTokyo = pin(tokyo);
  const inKyoto = pin(kyoto);
  const stops = [
    { day_id: "d1", pin_id: inTokyo.id },
    { day_id: "d2", pin_id: inKyoto.id },
    { day_id: "d1", pin_id: "deleted" },
  ];
  assert.deepEqual([...sideTrips([solo, inTokyo, inKyoto], stops)], [["d2", [solo]]]);
  assert.equal(sideTrips([solo], []).size, 0);
});

test("a day's stops follow the shortest walk, not the votes, with meals in their slots", () => {
  const at = (step, over) => pin(tokyo, { lng: 139.69 + step / 100, ...over });
  const far = at(4, { votes: 3 });
  const start = at(0);
  const middle = at(1, { votes: 2 });
  const lunch = at(2, { category: "eat" });
  const dinner = at(5, { category: "eat", votes: 1 });
  const [day] = suggestDays([far, start, middle, lunch, dinner], [tokyo]);
  assert.deepEqual(day, [start, middle, lunch, far, dinner].map((p) => p.id));
});
