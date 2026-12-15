"use client";

import { useState } from "react";
import { Avatar, avatars } from "./brand/Avatar";
import { Field, Input, PinInput } from "./ui";

const firstShown = 5;

/** Form fields: memberName, avatar, pin. Avatars already taken in the trip aren't offered. */
export function ProfileFields({ taken = [] }: { taken?: string[] }) {
  const [showAll, setShowAll] = useState(false);
  const free = Object.keys(avatars).filter((id) => !taken.includes(id));
  const hidden = showAll ? 0 : Math.max(free.length - firstShown, 0);

  return (
    <>
      <Field label="Your name">
        <Input name="memberName" required maxLength={30} autoComplete="off" />
      </Field>
      <fieldset>
        <legend className="font-medium">Your avatar</legend>
        <div className="flex flex-wrap items-center gap-1 pt-2 sm:gap-2">
          {free.slice(0, free.length - hidden).map((id, i) => (
            <label
              key={id}
              className="cursor-pointer rounded-full border-4 border-transparent transition-colors hover:border-ink/30 has-checked:border-ink has-focus-visible:outline-4 has-focus-visible:outline-sunshine"
            >
              <input
                type="radio"
                name="avatar"
                value={id}
                aria-label={id}
                required
                defaultChecked={i === 0}
                // the "more" button is gone once pressed, so keyboard focus moves to the first new one
                autoFocus={showAll && i === firstShown}
                className="sr-only"
              />
              <Avatar id={id} />
            </label>
          ))}
          {hidden > 0 && (
            <button
              type="button"
              aria-label={`Show ${hidden} more avatars`}
              onClick={() => setShowAll(true)}
              className="flex size-10 items-center justify-center rounded-full border-2 border-ink bg-white text-sm font-semibold transition-colors hover:bg-cream focus-visible:outline-4 focus-visible:outline-sunshine sm:size-12"
            >
              +{hidden}
            </button>
          )}
        </div>
      </fieldset>
      <Field label="A 4-digit PIN" hint="Gets you back in on another phone or laptop">
        <PinInput name="pin" />
      </Field>
    </>
  );
}
