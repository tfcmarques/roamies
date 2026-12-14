import type { ComponentProps, ReactNode } from "react";
import { chipStyles } from "../content/Content";

// Every control is 48px tall (compact: 44px) with the same border, radius and yellow focus ring.
const control =
  "rounded-2xl border-2 border-ink/40 bg-white text-ink transition-colors hover:border-ink/70 focus:border-ink focus:outline-4 focus:outline-sunshine disabled:opacity-60";
const full = `${control} w-full px-4 text-lg`;

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input {...props} className={`${full} min-h-12 ${className ?? ""}`} />;
}

/** compact: as wide as its options, for a setting inside a line of text. */
export function Select({ compact, ...props }: ComponentProps<"select"> & { compact?: boolean }) {
  return <select {...props} className={compact ? `${control} min-h-11 px-2 text-base` : `${full} min-h-12`} />;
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
    <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
      <input type="checkbox" {...props} className="size-6 accent-coral-dark" />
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
    <p role="alert" className="rounded-2xl bg-coral/10 px-4 py-2 font-medium empty:hidden">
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
      <div className="flex flex-wrap gap-2 pt-2">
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
