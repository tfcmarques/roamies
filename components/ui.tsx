import type { ComponentProps, ReactNode } from "react";

// Large and bold on purpose: white on coral is only readable at this size.
export const buttonClass =
  "rounded-full bg-coral px-7 py-3 text-xl font-bold text-white transition-colors hover:bg-coral-dark disabled:opacity-60";

export function Button(props: ComponentProps<"button">) {
  return <button {...props} className={buttonClass} />;
}

export function SmallButton(props: ComponentProps<"button">) {
  return (
    <button
      {...props}
      className="min-h-11 self-start rounded-full bg-sunshine px-4 font-medium disabled:opacity-60"
    />
  );
}

export function Card({ children }: { children: ReactNode }) {
  return (
    <section className="flex w-full flex-col gap-4 rounded-card bg-white p-6">
      {children}
    </section>
  );
}

export const inputClass =
  "min-h-12 w-full rounded-2xl border-2 border-ink/50 bg-white px-4 text-lg";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 font-medium">
      {label}
      {children}
    </label>
  );
}

export function PinInput(props: ComponentProps<"input">) {
  return (
    <input
      type="password"
      inputMode="numeric"
      pattern="[0-9]{4}"
      title="4 digits"
      maxLength={4}
      autoComplete="off"
      required
      {...props}
      className={inputClass}
    />
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="font-medium empty:hidden">
      {children}
    </p>
  );
}

export function Choice({
  name,
  legend,
  options,
  selected,
  required,
  onChange,
}: {
  name: string;
  legend: string;
  options: Record<string, string>;
  selected?: string;
  required?: boolean;
  onChange?: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1 font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {Object.entries(options).map(([value, label]) => (
          <label
            key={value}
            className="flex min-h-11 cursor-pointer items-center rounded-full border-2 border-ink/50 px-4 font-medium has-checked:border-ink has-checked:bg-sunshine has-focus-visible:outline-2"
          >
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
