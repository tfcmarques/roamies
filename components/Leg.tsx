"use client";

import { useState } from "react";
import { directionsUrl, legText } from "@/lib/places";
import { travelModes, type LegFound, type Travel } from "@/lib/route";
import { supabase } from "@/lib/supabase";
import { CompactSelect, ErrorText } from "./ui";
import { ArrowOutIcon } from "./ui/icons/icons";

type Stop = { name: string; lat: number; lng: number };

/** How to get to the next stop, how long it takes, and directions. Sits between two stops. */
export function Leg({
  stopId,
  from,
  to,
  travel,
  found,
  onChange,
}: {
  /** The day_stops row of `from`. */
  stopId: string;
  from: Stop;
  to: Stop;
  travel: Travel;
  /** The real route, once it's known. */
  found?: LegFound;
  /** Organizers only: lets them pick another way to travel. */
  onChange?: () => Promise<void>;
}) {
  const [saving, setSaving] = useState<Travel | null>(null);
  const [error, setError] = useState("");

  async function save(travel: Travel) {
    setSaving(travel);
    setError("");
    const { data, error } = await supabase.from("day_stops").update({ travel }).eq("id", stopId).select("id");
    // an update that RLS filters out succeeds with no rows
    if (error || !data.length) setError("That didn't save. Check your connection and try again.");
    await onChange?.();
    setSaving(null);
  }

  return (
    <div className="pl-4">
      <div className="flex flex-wrap items-center gap-x-2 text-sm sm:gap-x-3 text-ink/80">
        <span aria-hidden className="h-9 border-l-[3px] border-dashed border-ink/30" />
        {onChange ? (
          <CompactSelect
            shown={travelModes[saving ?? travel]}
            aria-label={`How to get from ${from.name} to ${to.name}`}
            value={saving ?? travel}
            disabled={!!saving}
            onChange={(event) => save(event.target.value as Travel)}
          >
            {Object.entries(travelModes).map(([mode, label]) => (
              <option key={mode} value={mode}>
                {label}
              </option>
            ))}
          </CompactSelect>
        ) : (
          <span className="font-medium">{travelModes[travel]}</span>
        )}
        {legText(from, to, saving ?? travel, saving ? undefined : found)}
        <a
          href={directionsUrl(from, to, saving ?? travel)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Go: directions from ${from.name} to ${to.name}`}
          className="ml-auto relative inline-flex min-h-8 items-center gap-1 pr-1 font-medium after:absolute after:-inset-1.5 sm:ml-0 underline decoration-ink/40 underline-offset-4 hover:decoration-ink"
        >
          <span className="sm:hidden">Go</span>
          <span className="hidden sm:inline">Directions</span>
          <ArrowOutIcon className="size-4" />
        </a>
      </div>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
