"use client";

import { useState, type FormEvent } from "react";
import type { Point } from "@/components/MapView";
import { PlaceSearch } from "@/components/PlaceSearch";
import { Button, Choice, ErrorText, Field, inputClass, SmallButton } from "@/components/ui";
import type { Enums, Tables } from "@/lib/database.types";
import { pinCategories, pinTypes } from "@/lib/pins";
import { nearest, searchPlaces } from "@/lib/places";
import { supabase } from "@/lib/supabase";
import { nothingFound } from "@/lib/wiki";

export function PinForm({
  me,
  trip,
  cities,
  focus,
  pin,
  at,
  onMove,
  onDone,
}: {
  me: string;
  trip: Tables<"trips">;
  cities: Tables<"cities">[];
  focus: Tables<"cities"> | undefined;
  /** Set when editing an existing pin. */
  pin?: Tables<"pins">;
  /** Where the pin goes, once a place was searched or the map was tapped. */
  at: Point | null;
  onMove: (point: Point) => void;
  onDone: (id?: string) => Promise<void>;
}) {
  const [name, setName] = useState(pin?.name ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const asksSplurge = trip.budgets_on && trip.budget_mode === "core_plus_extras";
  const moved = !pin || at?.lat !== pin.lat || at?.lng !== pin.lng;
  const suggestedCity = moved ? at && nearest(at, cities)?.id : pin.city_id;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!at) return;
    const form = new FormData(event.currentTarget);
    const get = (field: string) => String(form.get(field)).trim();
    const values = {
      name: name.trim(),
      city_id: get("city"),
      category: get("category") as Enums<"pin_category">,
      type: get("type") as Enums<"pin_type">,
      price: get("price") ? Number(get("price")) : null,
      note: get("note") || null,
      // the box isn't always shown; then keep what was there
      ...(asksSplurge && { splurge: form.get("splurge") === "on" }),
      lat: at.lat,
      lng: at.lng,
      // a different place needs a fresh lookup
      ...(pin && (moved || name.trim() !== pin.name) && { ...nothingFound, wiki_checked: false }),
    };
    setBusy(true);
    setError("");
    const { data, error } = await (pin
      ? supabase.from("pins").update(values).eq("id", pin.id).select("id")
      : supabase.from("pins").insert({ ...values, trip_id: trip.id, member_id: me }).select("id"));
    // an update that RLS filters out succeeds with no rows
    if (!error && data.length) return onDone(data[0].id);
    setBusy(false);
    setError(
      error?.message === "limit_reached"
        ? "This trip has the most pins it can hold. Remove one first."
        : "That didn't save. Planning may have just closed, or your connection dropped.",
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-2xl font-semibold">{pin ? "Edit pin" : "New pin"}</h2>
      <PlaceSearch
        label={pin ? "Move it: search, or tap the map" : "Search a place, or tap the map"}
        search={(q) => searchPlaces(q, trip.country_code, focus)}
        onPick={(place) => {
          if (!pin) setName(place.name.slice(0, 120));
          onMove(place);
        }}
      />
      {at && (
        <form onSubmit={submit} className="flex flex-col gap-4">
          <Field label="Name">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={120}
              autoComplete="off"
              className={inputClass}
            />
          </Field>
          <Choice name="type" legend="How much do you want it?" options={pinTypes} selected={pin?.type ?? "want"} />
          <Choice name="category" legend="See or eat?" options={pinCategories} selected={pin?.category ?? "see"} />
          <Field label="City">
            {/* keyed so a new location re-suggests the nearest city */}
            <select key={suggestedCity} name="city" defaultValue={suggestedCity ?? undefined} className={inputClass}>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label={`Price per person in ${trip.currency} (optional)`}>
            <input
              name="price"
              type="number"
              inputMode="decimal"
              min="0"
              max="99999999"
              step="0.01"
              defaultValue={pin?.price ?? ""}
              className={inputClass}
            />
          </Field>
          {asksSplurge && (
            <label className="flex min-h-11 items-center gap-3 font-medium">
              <input
                type="checkbox"
                name="splurge"
                defaultChecked={pin?.splurge ?? false}
                className="size-6 accent-coral"
              />
              Optional splurge, outside the core budget
            </label>
          )}
          <Field label="Note (optional)">
            <textarea
              name="note"
              maxLength={280}
              rows={2}
              defaultValue={pin?.note ?? ""}
              className={`${inputClass} py-2`}
            />
          </Field>
          <ErrorText>{error}</ErrorText>
          <Button disabled={busy || !name.trim()}>{pin ? "Save" : "Drop pin"}</Button>
        </form>
      )}
      <SmallButton type="button" onClick={() => onDone()}>
        Cancel
      </SmallButton>
    </div>
  );
}
