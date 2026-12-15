import type { ComponentProps, ReactNode } from "react";
import { chipStyles } from "../content/Content";
import { ChevronIcon } from "../icons/icons";

// Every control is 40px tall, like a medium button, with the same border, radius and yellow focus ring.
const control =
  "rounded-2xl border-2 border-ink/40 bg-white text-ink transition-colors hover:border-ink/70 focus:border-ink focus:outline-4 focus:outline-sunshine disabled:opacity-60";
// never under 16px: iOS zooms the page into smaller inputs
const full = `${control} w-full px-3 text-base`;

export function Input({ className, ...props }: ComponentProps<"input">) {
  // iOS gives date inputs a fixed width that spills out of narrow columns unless appearance is off
  return <input {...props} className={`${full} min-w-0 [&[type=date]]:appearance-none min-h-10 ${className ?? ""}`} />;
}

export function Select(props: ComponentProps<"select">) {
  return (
    <span className="relative flex">
      {/* our own arrow: the browser's sits against the edge, out of line with the text */}
      <select {...props} className={`${full} min-h-10 cursor-pointer appearance-none truncate pr-9`} />
      <ChevronIcon className="pointer-events-none absolute inset-y-0 right-3 my-auto size-4" />
    </span>
  );
}

/** As small as a small button, for a setting inside a line of text. `shown` is the picked option's text. */
export function CompactSelect({ shown, ...props }: ComponentProps<"select"> & { shown: string }) {
  return (
    <span className="relative inline-flex min-h-8 items-center gap-1 rounded-full border-2 border-ink/40 bg-white pr-2 pl-3 text-sm font-medium text-ink has-focus-visible:outline-4 has-focus-visible:outline-sunshine has-disabled:opacity-60">
      <span aria-hidden>{shown}</span>
      <ChevronIcon className="size-4" />
      {/* the real select lies on top, see-through: at 16px iOS doesn't zoom in on it, and it reaches 44px */}
      <select {...props} className="absolute inset-x-0 -inset-y-1.5 cursor-pointer text-base opacity-0" />
    </span>
  );
}

export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea {...props} className={`${full} py-2`} />;
}

/** A label above its control, with an optional hint for what's worth knowing. */
export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 font-medium">
      {label}
      {hint && <span className="text-sm font-normal text-ink/70">{hint}</span>}
      {children}
    </label>
  );
}

export function Checkbox({ label, ...props }: Omit<ComponentProps<"input">, "type"> & { label: string }) {
  return (
    <label className="flex min-h-8 cursor-pointer items-center gap-2 font-medium">
      <input type="checkbox" {...props} className="size-5 accent-coral-dark" />
      {label}
    </label>
  );
}

export function PinInput(props: ComponentProps<"input">) {
  return (
    <Input
      type="password"
      inputMode="numeric"
      pattern="[0-9]{4}"
      title="4 digits"
      maxLength={4}
      autoComplete="off"
      required
      {...props}
      className="tracking-[0.5em]"
    />
  );
}

/** Says what went wrong and what to do. Hidden while empty, so it can always be rendered. */
export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-2xl bg-coral/10 px-3 py-2 font-medium empty:hidden">
      {children}
    </p>
  );
}

/** Pick one of a few options, shown as chips. More than five: use Select. */
export function Choice({
  name,
  legend,
  hint,
  options,
  selected,
  required,
  onChange,
}: {
  name: string;
  legend: string;
  hint?: string;
  options: Record<string, string>;
  selected?: string;
  required?: boolean;
  onChange?: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="font-medium">{legend}</legend>
      {hint && <p className="text-sm text-ink/70">{hint}</p>}
      <div className="flex flex-wrap gap-2 pt-1.5">
        {Object.entries(options).map(([value, label]) => (
          <label key={value} className={chipStyles}>
            <input
              type="radio"
              name={name}
              value={value}
              required={required}
              defaultChecked={value === selected}
              onChange={() => onChange?.(value)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
