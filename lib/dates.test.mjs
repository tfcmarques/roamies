import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, dayLabel, localToday, tripDay, tripLength } from "./dates.ts";

test("tripDay before, during and after", () => {
  assert.equal(tripDay("2027-04-10", "2027-04-20", "2027-04-07"), -3);
  assert.equal(tripDay("2027-04-10", "2027-04-20", "2027-04-10"), 0);
  assert.equal(tripDay("2027-04-10", "2027-04-20", "2027-04-20"), 10);
  assert.equal(tripDay("2027-04-10", "2027-04-20", "2027-04-21"), "after");
  assert.equal(tripDay("2027-03-27", "2027-03-30", "2027-03-29"), 2); // clocks change in between
});

test("localToday uses the local calendar day", () => {
  assert.equal(localToday(new Date(2027, 0, 5, 0, 1)), "2027-01-05");
  assert.equal(localToday(new Date(2027, 11, 31, 23, 59)), "2027-12-31");
});

test("addDays crosses months and years", () => {
  assert.equal(addDays("2027-12-20", 14), "2028-01-03");
});

test("dayLabel drops the date past the end or without dates", () => {
  assert.match(dayLabel(0, "2027-04-10", "2027-04-11"), /^Day 1 · .*10/);
  assert.equal(dayLabel(2, "2027-04-10", "2027-04-11"), "Day 3");
  assert.equal(dayLabel(2, null, null), "Day 3");
});

test("trip length counts both ends", () => {
  assert.equal(tripLength("2027-04-10", "2027-04-20"), 11);
  assert.equal(tripLength("2027-03-27", "2027-03-29"), 3); // clocks change in between
  assert.equal(tripLength(null, "2027-04-20"), undefined);
  assert.equal(tripLength("2027-01-01", "2037-01-01"), 60);
});
