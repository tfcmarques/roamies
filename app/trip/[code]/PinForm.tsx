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
  // picking the spot needs the map in view; the rest of the form needs the room
  const [placing, setPlacing] = useState(!at);
  const [placedAt, setPlacedAt] = useState(at);
  if (at !== placedAt) {
    setPlacedAt(at);
    setPlacing(false);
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
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="flex items-center justify-between gap-3">
        <Heading>{pin ? "Edit pin" : "New pin"}</Heading>
        {!placing && (
          <Button variant="quiet" size="sm" type="button" onClick={() => setPlacing(true)}>
            Move it
          </Button>
        )}
      </div>
      {placing && (
        <>
          <PlaceSearch
            label={at ? "Tap its new spot, or search" : "Tap a place, or search"}
            search={(q) => searchPlaces(q, trip.country_code, focus)}
            onPick={(place) => {
              if (!pin) setName(place.name.slice(0, 120));
              onMove(place);
            }}
          />
          <Button variant="quiet" type="button" onClick={() => (at ? setPlacing(false) : onDone())}>
            {at ? "Keep it here" : "Cancel"}
          </Button>
        </>
      )}
      {at && (
        // hidden, not removed, while the pin moves: what was typed stays
        <form
          onSubmit={submit}
          hidden={placing}
          data-tall={placing ? undefined : ""}
          className="flex flex-col gap-3 [[hidden]]:hidden sm:gap-4"
        >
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
          <div className="grid grid-cols-2 items-end gap-3">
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
            <Field label={`Price in ${trip.currency}`} hint="Per person, optional">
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
          </div>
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
          {/* stays in view while the fields scroll under it; the margins cancel the sheet's padding */}
          <div className="sticky -bottom-4 -mx-4 -mb-4 flex flex-col gap-2 border-t-2 border-ink/10 bg-white px-4 py-3 sm:-bottom-5 sm:-mx-5 sm:-mb-5 sm:px-5">
            <ErrorText>{error}</ErrorText>
            <div className="flex items-center gap-3">
              <Button disabled={busy || !name.trim()}>{pin ? "Save" : "Drop pin"}</Button>
              <Button variant="quiet" type="button" onClick={() => onDone()}>
                Cancel
              </Button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
