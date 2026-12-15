"use client";

import { useState, type ReactNode } from "react";
import { IconButton } from "./ui";
import { MoreIcon } from "./ui/icons/icons";

/** A round button that opens a row's extra actions on their own line. Goes last in a flex-wrap row. */
export function RowMenu({
  label,
  icon = <MoreIcon />,
  title,
  children,
}: {
  label: string;
  icon?: ReactNode;
  title?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <IconButton size="sm" label={label} icon={icon} aria-expanded={open} onClick={() => setOpen(!open)} />
      {open && (
        // picking any answer closes it
        <div role="group" aria-label={label} onClick={() => setOpen(false)} className="flex w-full flex-wrap items-center gap-2 p-1">
          {title && <span className="text-sm font-medium">{title}</span>}
          {children}
        </div>
      )}
    </>
  );
}
