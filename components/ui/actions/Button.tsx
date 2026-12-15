import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "quiet";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "relative inline-flex w-fit items-center justify-center gap-2 rounded-full transition-colors disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** Stretches a 32px control's touch target to 44px without changing how it looks. Needs `relative`. */
export const touchTarget = "after:absolute after:inset-x-0 after:-inset-y-1.5";

// Every variant of one size shares the height, so buttons side by side line up.
const heights: Record<ButtonSize, string> = {
  sm: `min-h-8 text-sm [&_svg]:size-4 ${touchTarget}`,
  md: "min-h-10 text-base",
  lg: "min-h-12 text-xl",
};
const padding: Record<ButtonSize, string> = { sm: "px-3", md: "px-5", lg: "px-6" };

const variants: Record<ButtonVariant, (size: ButtonSize) => string> = {
  // White on the bright coral only reads as large, bold text (3.6:1), so smaller sizes use the deeper coral (4.9:1).
  primary: (size) =>
    size === "lg"
      ? "bg-coral font-bold text-white hover:bg-coral-dark"
      : "bg-coral-dark font-semibold text-white hover:bg-coral-deep",
  secondary: () => "border-2 border-ink bg-white font-semibold text-ink hover:bg-cream",
  quiet: () => "px-1! font-medium text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink",
};

/** Class names for anything that should look like a button: a link, a summary, a file label. */
export function buttonStyles({ variant = "primary", size = "md" }: { variant?: ButtonVariant; size?: ButtonSize } = {}) {
  return `${base} ${heights[size]} ${padding[size]} ${variants[variant](size)}`;
}

type Options = { variant?: ButtonVariant; size?: ButtonSize };

export function Button({ variant, size, className, ...props }: ComponentProps<"button"> & Options) {
  return <button {...props} className={`${buttonStyles({ variant, size })} ${className ?? ""}`} />;
}

/** A link styled as a button, for navigation like "Start a trip". */
export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & Options) {
  return <Link {...props} className={`${buttonStyles({ variant, size })} ${className ?? ""}`} />;
}

/** A round button holding only an icon. The label is what screen readers say. */
export function IconButton({
  label,
  icon,
  size = "md",
  ...props
}: Omit<ComponentProps<"button">, "children"> & { label: string; icon: ReactNode; size?: "sm" | "md" }) {
  return (
    <button
      {...props}
      aria-label={label}
      title={label}
      className={`${size === "sm" ? "size-8 after:absolute after:-inset-1.5 [&_svg]:size-4" : "size-10"} relative flex shrink-0 items-center justify-center rounded-full border-2 border-ink bg-white text-ink transition-colors hover:bg-cream disabled:opacity-60 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ink`}
    >
      {icon}
    </button>
  );
}
