import assert from "node:assert/strict";
import { test } from "node:test";
import { voteCount, voters } from "./pins.ts";

test("voters counts each person once across pins", () => {
  const pins = [
    { votes: [{ member_id: "ana" }, { member_id: "ben" }] },
    { votes: [{ member_id: "ana" }] },
    { votes: [] },
  ];
  assert.deepEqual([...voters(pins)].sort(), ["ana", "ben"]);
  assert.equal(voters([]).size, 0);
});

test("voteCount is singular for one", () => {
  assert.deepEqual([0, 1, 2].map(voteCount), ["0 votes", "1 vote", "2 votes"]);
});
