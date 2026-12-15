import { CheckIcon, ChevronIcon } from "@/components/ui/icons/icons";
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
export function TripProgress({
  trip,
  members,
  pins,
  status,
  compact,
}: Pick<TripData, "trip" | "members" | "pins" | "status"> & {
  /** For phones: one line that opens the road on tap. */
  compact?: boolean;
}) {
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

  const road = (
    <div className="flex flex-col gap-1">
      <ol aria-label="Trip progress" className="relative flex">
        <span
          aria-hidden
          className="absolute top-3 -translate-y-1/2 border-t-[3px] border-dashed border-ink/30"
          style={{ left: edge, right: edge }}
        />
        {stages.map((s, i) => (
          <li
            key={s.label}
            aria-current={i === at ? "step" : undefined}
            className="relative flex flex-1 flex-col items-center gap-1 text-xs font-medium"
          >
            <Stop
              color={s.done ? "var(--color-teal)" : i === at ? "var(--color-sunshine)" : "#fff"}
              current={i === at}
            >
              {s.done ? <CheckIcon className="size-3.5" /> : i + 1}
            </Stop>
            {s.label}
            <span className="sr-only">{s.done ? ", done" : i === at ? ", now" : ", later"}</span>
          </li>
        ))}
      </ol>
      <p className={`text-center text-xs text-ink/80 ${compact ? "text-balance" : "truncate"}`}>
        <span className="font-semibold">{current.label}</span> · {current.note}
      </p>
    </div>
  );
  if (!compact) return road;

  return (
    <details className="group">
      {/* the line is short, so ::after stretches its touch target over the title to 44px */}
      <summary className="relative flex w-fit cursor-pointer list-none items-center gap-1 text-xs text-ink/80 after:absolute after:inset-x-0 after:-top-7 after:bottom-0 focus-visible:outline-4 focus-visible:outline-ink [&::-webkit-details-marker]:hidden">
        <span>
          {at + 1} of {stages.length} · <span className="font-semibold">{current.label}</span>
        </span>
        <ChevronIcon className="size-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="pt-3 pb-1">{road}</div>
    </details>
  );
}
