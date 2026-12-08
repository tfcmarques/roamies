import type { Pin } from "./pins";

/** A position that sorts between two stops; leave one out at the start or end of a day. */
export function positionBetween(before?: number, after?: number): number {
  // shortcut: halving runs out after ~50 moves into the same gap, renumber the day if that happens
  if (before !== undefined && after !== undefined) return (before + after) / 2;
  if (before !== undefined) return before + 1;
  return after !== undefined ? after - 1 : 1;
}

/** "Lunch" and "Dinner" for a day's first two food stops. */
export function mealLabels(day: Pick<Pin, "category">[]): (string | undefined)[] {
  const names = ["Lunch", "Dinner"];
  return day.map((pin) => (pin.category === "eat" ? names.shift() : undefined));
}
