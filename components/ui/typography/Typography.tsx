import type { ElementType, ReactNode } from "react";

// One family (Fredoka, theme/fonts.ts), two weights for headings and text: 600 and 400, with 500 for labels.
export const headingSizes = {
  /** The one big line of a marketing page. */
  display: "text-4xl leading-[1.05] sm:text-5xl md:text-6xl lg:text-7xl",
  /** Page titles and landing section titles. */
  title: "text-2xl leading-tight sm:text-3xl lg:text-5xl",
  /** Card and panel titles. */
  section: "text-lg leading-snug sm:text-xl",
  /** Groups inside a card: a day, a list. */
  item: "text-base leading-snug sm:text-lg",
};

export const textSizes = {
  /** The paragraph right under a display or title heading. */
  lead: "text-lg sm:text-xl",
  /** Longer reading, like answers and descriptions. */
  body: "text-base sm:text-lg",
  /** Interface copy: most paragraphs in the app. */
  base: "text-base",
  /** Hints, meta and captions. */
  small: "text-sm",
};

export const textTones = {
  default: "text-ink",
  /** Secondary information. Still 4.5:1 on cream and white. */
  muted: "text-ink/70",
};

export function Heading({
  as: Tag = "h2",
  size = "section",
  id,
  className,
  children,
}: {
  as?: "h1" | "h2" | "h3" | "p";
  size?: keyof typeof headingSizes;
  id?: string;
  /** Layout only, like padding. Never font size, weight or color. */
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag id={id} className={`font-semibold text-balance text-ink ${headingSizes[size]} ${className ?? ""}`}>
      {children}
    </Tag>
  );
}

export function Text({
  as: Tag = "p",
  size = "base",
  tone = "default",
  className,
  children,
}: {
  as?: ElementType;
  size?: keyof typeof textSizes;
  tone?: keyof typeof textTones;
  /** Layout only, like padding or max width. */
  className?: string;
  children: ReactNode;
}) {
  return <Tag className={`${textSizes[size]} ${textTones[tone]} ${className ?? ""}`}>{children}</Tag>;
}
