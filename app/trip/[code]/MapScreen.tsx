"use client";

import { useEffect, useMemo, useState } from "react";
import { Archie } from "@/components/brand/Archie";
import { LazyMap } from "@/components/LazyMap";
import type { PinLabel, Point, Route, Target } from "@/components/MapView";
import { PlaceSearch } from "@/components/PlaceSearch";
import { LockIcon, PlusIcon } from "@/components/ui/icons/icons";
import { Button, Chip, ErrorText } from "@/components/ui";
import { confirmAction } from "@/lib/confirm";
import { voters } from "@/lib/pins";
import type { MapPlace } from "@/lib/mapStyle";
import { countryBounds, searchCities, type Bounds, type Place } from "@/lib/places";
import { boundsOf } from "@/lib/roadmap";
import { supabase } from "@/lib/supabase";
import { PinCard } from "./PinCard";
import { PinForm } from "./PinForm";
import type { TripData } from "./TripScreen";

export type RoadmapView = {
  pins: TripData["pins"];
  labels: Map<string, PinLabel>;
  routes: Route[];
  target: Target | null;
};

export type Panel =
  | { kind: "city" }
  | { kind: "pin"; id: string }
  | { kind: "form"; id?: string; at: Point | null; place?: MapPlace }
  | null;

export function MapScreen({
  me,
  trip,
  members,
  cities,
  pins,
  status,
  routes,
  roadmap,
  openPanel,
  onPanel: setPanel,
  onChange,
}: TripData & {
  /** The plan's connections, drawn under the pins. */
  routes: Route[];
  /** Shows the locked plan's stops instead of every pin. */
  roadmap?: RoadmapView;
  openPanel: Panel;
  onPanel: (panel: Panel) => void;
  onChange: () => Promise<void>;
}) {
  const [cityId, setCityId] = useState<string | null>(null);
  const [country, setCountry] = useState<Bounds | null>(null);
  const [error, setError] = useState("");
  const [celebrated, setCelebrated] = useState(() => wasCelebrated(trip.id));

  // The overview frames the trip's cities. Taken when it's shown, so a live update doesn't move the map.
  const [overview, setOverview] = useState(() => frame(cities));
  const needsCountry = !overview;
  useEffect(() => {
    if (!needsCountry) return;
    let current = true;
    countryBounds(trip.country_code)
      .then((bounds) => current && setCountry(bounds))
      .catch(() => {}); // the world view still works
    return () => {
      current = false;
    };
  }, [trip.country_code, needsCountry]);

  const city = cities.find((c) => c.id === cityId);
  const target = useMemo<Target | null>(() => {
    if (city) return { point: { lat: city.lat, lng: city.lng } };
    return overview ?? (country && { bounds: country });
    // coordinates, not the object: a live update must not move the map
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city?.lat, city?.lng, overview, country]);

  const isOrganizer = members.some((m) => m.id === me && m.role === "organizer");
  const open = !trip.dates_locked;
  const pinId = openPanel && "id" in openPanel ? openPanel.id : undefined;
  const pin = pins.find((p) => p.id === pinId);
  // someone can remove a pin while its card is open
  const panel = pinId && !pin ? null : openPanel;
  const votedPins = voters(pins);
  const everyoneVoted = members.length > 1 && members.every((m) => votedPins.has(m.id));
  const cityIsEmpty = city && !pins.some((p) => p.city_id === city.id);

  async function addCity(place: Place) {
    setError("");
    const name = place.name.slice(0, 80);
    const { data, error } = await supabase
      .from("cities")
      .insert({ trip_id: trip.id, added_by: me, name, lat: place.lat, lng: place.lng })
      .select("id")
      .single();
    if (error) {
      setError(
        error.code === "23505"
          ? `${name} is already on the map.`
          : error.message === "limit_reached"
            ? "This trip has the most cities it can hold."
            : "That didn't save. Check your connection and try again.",
      );
      return;
    }
    await onChange();
    setCityId(data.id);
    setPanel(null);
  }

  async function removeCity() {
    if (!city || !(await confirmAction(`Remove ${city.name} from the trip?`))) return;
    const { data, error } = await supabase.from("cities").delete().eq("id", city.id).select("id");
    if (error || !data.length) setError("Couldn't remove it. Someone may have just pinned something there.");
    else setCityId(null);
    await onChange();
  }

  function dismissCelebration() {
    setCelebrated(true);
    try {
      localStorage.setItem(celebrationKey(trip.id), "1");
    } catch {} // private windows: it shows again next time
  }

  function show(next: Panel) {
    setError("");
    setPanel(next);
  }

  return (
    <div className="map-area relative min-h-0 grow overflow-hidden">
      <LazyMap
        pins={roadmap?.pins ?? pins}
        labels={roadmap?.labels}
        routes={routes}
        target={roadmap ? roadmap.target : target}
        draft={panel?.kind === "form" ? panel.at : null}
        selectedId={panel?.kind === "pin" ? panel.id : null}
        onTap={(at, place) => {
          if (panel?.kind === "form") setPanel({ ...panel, at, place: place ?? panel.place });
          else if (panel?.kind === "pin") show(null);
          else if (place && !panel && !roadmap && open && cities.length) show({ kind: "form", at, place });
        }}
        onPin={(id) => panel?.kind !== "form" && show({ kind: "pin", id })}
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 p-3 pr-14" hidden={!!roadmap}>
        <nav aria-label="Cities" className="pointer-events-auto flex gap-2 overflow-x-auto p-1">
          <Chip
            pressed={!city}
            onClick={() => {
              setCityId(null);
              setOverview(frame(cities));
            }}
          >
            {cities.length ? "All cities" : "Whole country"}
          </Chip>
          {cities.map((c) => (
            <Chip key={c.id} pressed={c.id === cityId} onClick={() => setCityId(c.id)}>
              {c.name}
            </Chip>
          ))}
          {open && <Chip onClick={() => show({ kind: "city" })}>+ City</Chip>}
        </nav>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-start gap-3 p-3 pb-16 sm:pb-10">
        {!panel && !roadmap && everyoneVoted && !celebrated && (
          <section className="pointer-events-auto flex w-full items-center gap-3 rounded-3xl border-2 border-ink bg-teal p-3 pr-4 sm:w-96">
            <Archie mood="wiggle" className="w-14 shrink-0" />
            <p role="status" className="grow font-medium">
              Everyone has voted. Archie is doing the happy wiggle
            </p>
            <Button variant="quiet" size="sm" onClick={dismissCelebration}>Good boy</Button>
          </section>
        )}
        {!panel && !cities.length && open && (
          <Sheet>
            <div className="flex items-center gap-4">
              <Archie mood="sniff" className="w-14 shrink-0 sm:w-20" />
              <p>Nowhere to sniff yet. Add the first city to start pinning.</p>
            </div>
            <Button onClick={() => show({ kind: "city" })}>Add a city</Button>
          </Sheet>
        )}
        {!panel && !roadmap && cityIsEmpty && (
          <Sheet floating>
            <div className="flex items-center gap-4">
              <Archie mood="sniff" className="w-14 shrink-0 sm:w-20" />
              <p>No pins in {city.name} yet. Archie is sniffing around.</p>
            </div>
            {open && (isOrganizer || city.added_by === me) && (
              <Button variant="secondary" size="sm" onClick={removeCity}>Remove {city.name}</Button>
            )}
            <ErrorText>{error}</ErrorText>
          </Sheet>
        )}
        {!panel && cities.length > 0 && open && (
          <div className="pointer-events-auto">
            <Button onClick={() => show({ kind: "form", at: null })}>
              <PlusIcon />
              Add a pin
            </Button>
          </div>
        )}
        {!open && !panel && !roadmap && (
          <p className="pointer-events-auto flex items-center gap-2 rounded-full border-2 border-ink/10 bg-white px-4 py-2 text-sm font-medium">
            <LockIcon className="size-4" />
            Dates are locked, so pins are too
          </p>
        )}

        {panel?.kind === "city" && (
          <Sheet>
            <PlaceSearch
              label="Which city?"
              search={(q) => searchCities(q, trip.country_code)}
              onPick={addCity}
            />
            <ErrorText>{error}</ErrorText>
            <Button variant="quiet" onClick={() => show(null)}>Cancel</Button>
          </Sheet>
        )}

        {panel?.kind === "pin" && pin && (
          <Sheet>
            <PinCard
              key={pin.id}
              pin={pin}
              me={me}
              trip={trip}
              members={members}
              cities={cities}
              status={status}
              onEdit={() => show({ kind: "form", id: pin.id, at: { lat: pin.lat, lng: pin.lng } })}
              onClose={() => show(null)}
              onChange={onChange}
            />
          </Sheet>
        )}

        {panel?.kind === "form" && (
          <Sheet>
            <PinForm
              key={panel.id ?? "new"}
              me={me}
              trip={trip}
              cities={cities}
              focus={city}
              pin={pin}
              at={panel.at}
              place={panel.place}
              onMove={({ lat, lng }) => setPanel({ ...panel, at: { lat, lng } })}
              onDone={async (id) => {
                if (id) await onChange();
                show(id ? { kind: "pin", id } : null);
              }}
            />
          </Sheet>
        )}
      </div>
    </div>
  );
}

function frame(cities: Point[]): Target | null {
  if (cities.length === 1) return { point: { lat: cities[0].lat, lng: cities[0].lng } };
  const bounds = boundsOf(cities);
  return bounds && { bounds };
}

const celebrationKey = (tripId: string) => `roamies-everyone-voted-${tripId}`;

function wasCelebrated(tripId: string) {
  try {
    return localStorage.getItem(celebrationKey(tripId)) !== null;
  } catch {
    return false;
  }
}

/**
 * On phones: a panel along the bottom edge with the map running behind it, as map apps do. It leaves the
 * map in view, unless something inside is marked data-tall. floating: a card, for when a button follows it.
 */
function Sheet({ floating, children }: { floating?: boolean; children: React.ReactNode }) {
  // the map's credits must stay readable, so they ride on top of the panel (globals.css)
  function liftCredits(sheet: HTMLElement | null) {
    const area = sheet?.closest<HTMLElement>(".map-area");
    if (!sheet || !area || floating) return;
    const observer = new ResizeObserver(() => area.style.setProperty("--sheet", `${sheet.offsetHeight}px`));
    observer.observe(sheet);
    return () => {
      observer.disconnect();
      area.style.removeProperty("--sheet");
    };
  }

  return (
    <section
      ref={liftCredits}
      className={`pointer-events-auto flex max-h-[45dvh] flex-col gap-3 overflow-y-auto border-ink/10 bg-white p-4 shadow-lg has-data-tall:max-h-[70dvh] sm:m-0 sm:max-h-[70dvh] sm:w-96 sm:gap-4 sm:rounded-3xl sm:border-2 sm:p-5 ${
        // the margins cancel the padding around it
        floating ? "w-full rounded-3xl border-2" : "-mx-3 -mb-16 w-[calc(100%+1.5rem)] rounded-t-3xl border-t-2"
      }`}
    >
      {children}
    </section>
  );
}

