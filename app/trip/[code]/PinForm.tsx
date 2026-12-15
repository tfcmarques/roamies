"use client";

import { useState, type FormEvent } from "react";
import type { Point } from "@/components/MapView";
import { PlaceSearch } from "@/components/PlaceSearch";
import { Button, Checkbox, Choice, ErrorText, Field, Heading, Input, Select, Textarea } from "@/components/ui";
import type { Enums, Tables } from "@/lib/database.types";
import { pinCategories, pinTypes } from "@/lib/pins";
import type { MapPlace } from "@/lib/mapStyle";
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
  place,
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
  /** The last named place tapped on the map; fills in a new pin. */
  place?: MapPlace;
  onMove: (point: Point) => void;
  onDone: (id?: string) => Promise<void>;
}) {
  const [name, setName] = useState(pin?.name ?? place?.name ?? "");
  const [filledFrom, setFilledFrom] = useState(place);
  if (place !== filledFrom) {
    setFilledFrom(place);
    if (place && !pin) setName(place.name);
  }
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
      <Heading>{pin ? "Edit pin" : "New pin"}</Heading>
      <PlaceSearch
        label={pin ? "Move it: search, or tap the map" : "Tap a place on the map, or search"}
        search={(q) => searchPlaces(q, trip.country_code, focus)}
        onPick={(place) => {
          if (!pin) setName(place.name.slice(0, 120));
          onMove(place);
        }}
      />
      {at && (
        <form onSubmit={submit} className="flex flex-col gap-4">
          <Field label="Name">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={120}
              autoComplete="off"
            />
          </Field>
          <Choice name="type" legend="How much do you want it?" options={pinTypes} selected={pin?.type ?? "want"} />
          {/* keyed so a newly tapped place re-suggests its category */}
          <Choice
            key={`${place?.name} ${place?.category}`}
            name="category"
            legend="See, eat or shop?"
            options={pinCategories}
            selected={pin?.category ?? place?.category ?? "see"}
          />
          <Field label="City">
            {/* keyed so a new location re-suggests the nearest city */}
            <Select key={suggestedCity} name="city" defaultValue={suggestedCity ?? undefined}>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={`Price per person in ${trip.currency}`} hint="Optional">
            <Input
              name="price"
              type="number"
              inputMode="decimal"
              min="0"
              max="99999999"
              step="0.01"
              defaultValue={pin?.price ?? ""}
            />
          </Field>
          {asksSplurge && (
            <Checkbox
              name="splurge"
              defaultChecked={pin?.splurge ?? false}
              label="Optional splurge, outside the core budget"
            />
          )}
          <Field label="Note (optional)">
            <Textarea
              name="note"
              maxLength={280}
              rows={2}
              defaultValue={pin?.note ?? ""}
            />
          </Field>
          <ErrorText>{error}</ErrorText>
          <Button disabled={busy || !name.trim()}>{pin ? "Save" : "Drop pin"}</Button>
        </form>
      )}
      <Button variant="secondary" type="button" onClick={() => onDone()}>
        Cancel
      </Button>
    </div>
  );
}
