"use client";

import { useState, type FormEvent } from "react";
import { Archie } from "@/components/Archie";
import { Card, ErrorText, Field, inputClass, SmallButton } from "@/components/ui";
import type { TablesUpdate } from "@/lib/database.types";
import { confirmAction } from "@/lib/confirm";
import { addDays, localToday, showDate } from "@/lib/dates";
import { supabase } from "@/lib/supabase";
import type { TripData } from "./TripScreen";

export function DatesCard({ me, trip, members, onChange }: TripData & { onChange: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isOrganizer = members.some((m) => m.id === me && m.role === "organizer");
  const { start_date: start, end_date: end, dates_locked: locked } = trip;
  const range = start && end && `${showDate(start)} to ${showDate(end)}`;

  async function save(values: TablesUpdate<"trips">) {
    setBusy(true);
    setError("");
    const { data, error } = await supabase.from("trips").update(values).eq("id", trip.id).select("id");
    if (error || !data.length) setError("That didn't save. Check the dates and your connection.");
    await onChange();
    setBusy(false);
  }

  function saveDates(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const starts = String(form.get("starts")) || null;
    const ends = String(form.get("ends")) || null;
    if (starts && ends && ends < starts) return setError("The trip can't end before it starts.");
    save({ start_date: starts, end_date: ends });
  }

  async function lock() {
    if (!end) return;
    const ok = (await confirmAction(
      `Lock in ${range}? Check that everyone has confirmed first.\n\n` +
        "Pins, votes and proposals close; organizers can still edit days. " +
        `Everything in this trip is deleted after ${showDate(addDays(end, 14))}, two weeks after it ends.`,
    ));
    if (ok) save({ dates_locked: true });
  }

  async function unlock() {
    if ((await confirmAction("Unlock the dates? Pins, votes and proposals open again."))) save({ dates_locked: false });
  }

  if (locked)
    return (
      <Card>
        <div className="flex items-center gap-4">
          <Archie mood="lead" className="w-20 shrink-0" />
          <div>
            <h2 className="text-2xl font-semibold">{range}</h2>
            <p>Dates are locked in. The trip is deleted after {showDate(addDays(end!, 14))}.</p>
          </div>
        </div>
        <ErrorText>{error}</ErrorText>
        {isOrganizer && end! >= localToday() && (
          <SmallButton disabled={busy} onClick={unlock}>
            Unlock dates
          </SmallButton>
        )}
      </Card>
    );

  if (!isOrganizer)
    return (
      <Card>
        <h2 className="text-2xl font-semibold">{range || "No dates yet"}</h2>
        <p>An organizer locks the dates once everyone has confirmed.</p>
      </Card>
    );

  return (
    <Card>
      <h2 className="text-2xl font-semibold">Trip dates</h2>
      {/* keyed so another organizer's change replaces the form */}
      <form key={`${start}-${end}`} onSubmit={saveDates} className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Starts">
            <input type="date" name="starts" defaultValue={start ?? ""} className={inputClass} />
          </Field>
          <Field label="Ends">
            <input type="date" name="ends" defaultValue={end ?? ""} className={inputClass} />
          </Field>
        </div>
        <ErrorText>{error}</ErrorText>
        <div className="flex flex-wrap gap-2">
          <SmallButton disabled={busy}>Save dates</SmallButton>
          {range && end >= localToday() && (
            <SmallButton type="button" disabled={busy} onClick={lock}>
              Lock in {range}
            </SmallButton>
          )}
        </div>
      </form>
    </Card>
  );
}
