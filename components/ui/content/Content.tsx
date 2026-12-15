import type { ComponentProps, ReactNode } from "react";
import { touchTarget } from "../actions/Button";

const cardTones = {
  /** Most cards: white on cream with a hairline. */
  plain: "border-ink/10 bg-white",
  /** Good news, like "Fits everyone". */
  success: "border-ink bg-teal",
  /** Needs a look, like "Over someone's budget". */
  highlight: "border-ink bg-sunshine",
};

export function Card({
  tone = "plain",
  as: Tag = "section",
  children,
}: {
  tone?: keyof typeof cardTones;
  as?: "section" | "div" | "li";
  children: ReactNode;
}) {
  return (
    <Tag className={`flex w-full flex-col gap-3 rounded-3xl border-2 p-4 sm:gap-4 sm:p-5 ${cardTones[tone]}`}>{children}</Tag>
  );
}

const stopSizes = {
  sm: "size-5 border-2 text-xs",
  md: "size-6 border-2 text-xs",
  lg: "size-8 border-[3px] text-sm",
  xl: "size-12 border-[3px] text-xl",
};

/** The numbered, ink-ringed stop: steps, days and stops on a route. */
export function Stop({
  size = "md",
  color = "var(--color-sunshine)",
  current = false,
  className,
  children,
}: {
  size?: keyof typeof stopSizes;
  /** A CSS color: a route color for days, teal for done, sunshine for now, white for later. */
  color?: string;
  /** Rings it in coral: today, or the step the group is on. */
  current?: boolean;
  /** Layout only. */
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full border-ink font-semibold tabular-nums ${stopSizes[size]} ${current ? "outline-[3px] outline-offset-2 outline-coral" : ""} ${className ?? ""}`}
      style={{ background: color }}
    >
      {children}
    </span>
  );
}

const badgeTones = {
  /** Done or good: "Voted". */
  success: "border-ink bg-teal",
  /** The pin type, or something picked. */
  highlight: "border-transparent bg-sunshine",
  /** Plain facts: a category, a price. */
  neutral: "border-transparent bg-cream",
  /** Not yet: "No votes yet". */
  pending: "border-dashed border-ink/40 bg-transparent",
};

/** A small label for a status or a fact. Not clickable: use Chip for that. */
export function Badge({ tone = "neutral", children }: { tone?: keyof typeof badgeTones; children: ReactNode }) {
  return (
    <span
      className={`inline-flex min-h-6 w-fit items-center gap-1 rounded-full border-2 px-2 text-xs font-medium ${badgeTones[tone]}`}
    >
      {children}
    </span>
  );
}

/** As tall as a small button. */
export const chipStyles =
  "relative inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-2 rounded-full border-2 border-ink bg-white px-3 text-sm font-medium transition-colors hover:bg-cream aria-pressed:bg-sunshine has-checked:bg-sunshine has-focus-visible:outline-4 has-focus-visible:outline-ink focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-60 " +
  touchTarget;

/** A toggle: a filter on the map, an answer to pick. Sunshine when on. */
export function Chip({ pressed, ...props }: ComponentProps<"button"> & { pressed?: boolean }) {
  return <button type="button" {...props} aria-pressed={pressed} className={chipStyles} />;
}
