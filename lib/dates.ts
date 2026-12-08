// Trip dates are plain calendar days ("2027-04-10"), so all math stays in UTC.
const DAY = 86_400_000;

/** Today in the viewer's own time zone. */
export function localToday(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const addDays = (date: string, days: number) =>
  new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10);

/** Where today falls: negative before the trip, 0 on the first day, "after" once it's over. */
export function tripDay(start: string, end: string, today: string): number | "after" {
  return today > end ? "after" : Math.round((Date.parse(today) - Date.parse(start)) / DAY);
}

export const showDate = (date: string) =>
  new Date(Date.parse(date)).toLocaleDateString([], {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

/** "Day 3 · Mon 12 Apr", without the date when it's unknown or past the end. */
export function dayLabel(index: number, start: string | null, end: string | null) {
  const name = `Day ${index + 1}`;
  if (!start || !end) return name;
  const date = addDays(start, index);
  return date > end ? name : `${name} · ${showDate(date)}`;
}

/** Number of days from start to end, both included. */
export function tripLength(start: string | null, end: string | null): number | undefined {
  if (!start || !end) return undefined;
  // shortcut: at most 60 days, raise it if someone plans a longer trip
  return Math.min((Date.parse(end) - Date.parse(start)) / DAY + 1, 60);
}
