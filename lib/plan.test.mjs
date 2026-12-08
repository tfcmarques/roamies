import assert from "node:assert/strict";
import { test } from "node:test";
import { mealLabels, positionBetween } from "./plan.ts";

test("positionBetween sorts where the stop was dropped", () => {
  assert.equal(positionBetween(1, 2), 1.5);
  assert.equal(positionBetween(undefined, 1), 0); // start of the day
  assert.equal(positionBetween(0, undefined), 1); // end, where the last position is 0
  assert.equal(positionBetween(), 1); // empty day
  const first = positionBetween(undefined, positionBetween(undefined, 1));
  assert.ok(first < 0); // still in front
});

test("mealLabels names the first two meals only", () => {
  const day = ["see", "eat", "see", "eat", "eat"].map((category) => ({ category }));
  assert.deepEqual(mealLabels(day), [undefined, "Lunch", undefined, "Dinner", undefined]);
});
