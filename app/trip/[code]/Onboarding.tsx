"use client";

import { useEffect, useRef, useState } from "react";
import { Archie, type ArchieMood } from "@/components/brand/Archie";
import { Button } from "@/components/ui";
import type { Tab } from "./TripHome";

type Step = { title: string; text: string; mood: ArchieMood; tab: Tab };

const seenKey = "roamies-onboarded";

export function wasOnboarded() {
  try {
    return localStorage.getItem(seenKey) !== null;
  } catch {
    return false;
  }
}

const budgetStep: Step = {
  title: "Your budget is yours",
  text: "Your number and answers stay private unless you choose to show your number. The group sees one status: whether the trip fits everyone.",
  mood: "sniff",
  tab: "budget",
};

const steps = (isOrganizer: boolean, budgets: boolean): Step[] => [
  {
    title: "Welcome, roamie",
    text: "This is your group's trip. Everyone adds what they'd love to do, votes, and ends up with a plan that fits. Archie will show you around.",
    mood: "wave",
    tab: "map",
  },
  {
    title: "Pin what you want",
    text: "On the map, add a pin for places to see or eat. Want: you really want to go. Wouldn't mind: happy if it fits. Personal: you're going anyway, and anyone can join.",
    mood: "sniff",
    tab: "map",
  },
  {
    title: "Vote",
    text: "Tap a pin for photos, what friends say, and to vote for it. The most voted pins come first in the plan.",
    mood: "wiggle",
    tab: "map",
  },
  ...(budgets ? [budgetStep] : []),
  isOrganizer
    ? {
        title: "Build the plan",
        text: "Get a suggestion from everyone's pins and votes, then move things around. Friends propose changes and you decide. Lock the dates once everyone has confirmed, and the plan becomes a roadmap.",
        mood: "lead",
        tab: "plan",
      }
    : {
        title: "Shape the plan",
        text: "An organizer builds the days from your pins and votes. Want something changed? Propose it on the Plan tab. Once the dates are locked, it becomes a roadmap for every day.",
        mood: "lead",
        tab: "plan",
      },
  isOrganizer
    ? {
        title: "Bring your friends",
        text: "Share the invite link from the Friends tab. You can also reset a forgotten PIN there, or make someone else an organizer.",
        mood: "wiggle",
        tab: "friends",
      }
    : {
        title: "Remember your PIN",
        text: "It gets you back in on another phone or laptop. Forgot it? Ask an organizer to reset it.",
        mood: "wiggle",
        tab: "friends",
      },
];

/** A short tour; each step shows its tab behind the dialog. */
export function Onboarding({
  isOrganizer,
  budgets,
  onTab,
  onDone,
}: {
  isOrganizer: boolean;
  budgets: boolean;
  onTab: (tab: Tab) => void;
  onDone: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [at, setAt] = useState(0);
  const all = steps(isOrganizer, budgets);
  const step = all[at];

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    // otherwise Skip gets focus, and Enter would end the tour
    title.current?.focus();
  }, []);

  function go(to: number) {
    setAt(to);
    onTab(all[to].tab);
  }

  // also runs on Escape
  function close() {
    try {
      localStorage.setItem(seenKey, "1");
    } catch {} // private windows: the tour shows again next time
    onDone();
  }

  return (
    <dialog
      ref={dialog}
      onClose={close}
      aria-labelledby="onboarding-title"
      className="mx-auto mt-auto mb-4 w-[calc(100%-2rem)] max-w-md rounded-3xl border-2 border-ink bg-white p-6 text-ink backdrop:bg-ink/50 sm:my-auto"
    >
      <div className="flex flex-col gap-4">
        <div aria-live="polite" className="flex items-start gap-4">
          <Archie mood={step.mood} className="w-20 shrink-0" />
          <div className="flex min-w-0 flex-col gap-2">
            <p className="flex gap-1.5">
              <span className="sr-only">
                Step {at + 1} of {all.length}
              </span>
              {all.map((s, i) => (
                <span
                  key={s.title}
                  aria-hidden
                  className={`h-2 rounded-full ${i === at ? "w-6 bg-coral" : i < at ? "w-2 bg-ink" : "w-2 bg-ink/20"}`}
                />
              ))}
            </p>
            <h2 ref={title} id="onboarding-title" tabIndex={-1} className="text-2xl font-semibold outline-none">
              {step.title}
            </h2>
            <p className="text-lg">{step.text}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          {at === 0 ? (
            <Button variant="quiet" onClick={() => dialog.current?.close()}>Skip</Button>
          ) : (
            <Button variant="quiet" onClick={() => go(at - 1)}>Back</Button>
          )}
          {at < all.length - 1 ? (
            <Button onClick={() => go(at + 1)}>Next</Button>
          ) : (
            <Button onClick={() => dialog.current?.close()}>Let&apos;s go</Button>
          )}
        </div>
      </div>
    </dialog>
  );
}
