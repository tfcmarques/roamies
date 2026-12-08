import { CheckIcon } from "@/components/ui/icons/icons";
import { Stop } from "@/components/ui";
import { localToday, showDate, tripDay, tripLength } from "@/lib/dates";
import { voters } from "@/lib/pins";
import type { BudgetStatus, TripData } from "./TripScreen";

type Stage = { label: string; done: boolean; note: string };

const budgetNotes = (s: BudgetStatus): Record<BudgetStatus["status"], string> => ({
  off: "Budgets are off",
  fits: "Fits everyone",
  over: "Over someone's budget",
  waiting: `${s.answered} of ${s.members} have answered`,
  nothing_priced: "Nothing priced in the plan yet",
  no_proposal: "No budget proposed yet",
});

/** Where the group is, from pinning to going: a short road with one stop per stage. */
export function TripProgress({ trip, members, pins, status }: Pick<TripData, "trip" | "members" | "pins" | "status">) {
  const { start_date: start, end_date: end } = trip;
  const groupPins = pins.filter((p) => p.type !== "personal").length;
  const voted = voters(pins);
  const votes = members.filter((m) => voted.has(m.id)).length;
  const locked = trip.dates_locked && start && end;
  const today = locked ? tripDay(start, end, localToday()) : null;
  const range = start && end ? `${showDate(start)} to ${showDate(end)}` : null;

  const stages: Stage[] = [
    {
      label: "Pin",
      done: groupPins > 0,
      note: groupPins ? `${groupPins} ${groupPins === 1 ? "place" : "places"} pinned` : "Drop the first pin on the map",
    },
    { label: "Vote", done: groupPins > 0 && votes === members.length, note: `${votes} of ${members.length} have voted` },
    ...(trip.budgets_on
      ? [{ label: "Budget", done: status.status === "fits", note: budgetNotes(status)[status.status] }]
      : []),
    {
      label: "Dates",
      done: !!locked,
      note: locked ? `Locked in, ${range}` : range ? `${range}, not locked yet` : "No dates yet",
    },
    {
      label: "Go",
      done: today === "after",
      note:
        today === null
          ? "The roadmap opens when the dates are locked"
          : today === "after"
            ? "Trip done"
            : today < 0
              ? `${-today} ${today === -1 ? "day" : "days"} to go`
              : `Day ${today + 1} of ${tripLength(start, end)}`,
    },
  ];
  const open = stages.findIndex((s) => !s.done);
  const at = open < 0 ? stages.length - 1 : open;
  const current = stages[at];
  const edge = `calc(100% / ${stages.length * 2})`;

  return (
    <div className="flex flex-col gap-1">
      <ol aria-label="Trip progress" className="relative flex">
        <span
          aria-hidden
          className="absolute top-4 -translate-y-1/2 border-t-[3px] border-dashed border-ink/30"
          style={{ left: edge, right: edge }}
        />
        {stages.map((s, i) => (
          <li
            key={s.label}
            aria-current={i === at ? "step" : undefined}
            className="relative flex flex-1 flex-col items-center gap-1 text-xs font-medium sm:text-sm"
          >
            <Stop
              color={s.done ? "var(--color-teal)" : i === at ? "var(--color-sunshine)" : "#fff"}
              current={i === at}
            >
              {s.done ? <CheckIcon className="size-4" /> : i + 1}
            </Stop>
            {s.label}
            <span className="sr-only">{s.done ? ", done" : i === at ? ", now" : ", later"}</span>
          </li>
        ))}
      </ol>
      <p className="truncate text-center text-sm text-ink/80">
        <span className="font-semibold">{current.label}</span> · {current.note}
      </p>
    </div>
  );
}
