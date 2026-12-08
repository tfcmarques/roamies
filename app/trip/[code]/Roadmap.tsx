"use client";

import { useEffect, useRef } from "react";
import { Archie } from "@/components/Archie";
import { Leg } from "@/components/Leg";
import { RoadPiece } from "@/components/RoadPiece";
import { SideTrip } from "@/components/SideTrip";
import { Card, SmallButton } from "@/components/ui";
import { addDays, dayLabel, localToday, showDate, tripDay } from "@/lib/dates";
import { pinIcons } from "@/lib/pins";
import { mealLabels } from "@/lib/plan";
import { roadX, type RoadDay } from "@/lib/roadmap";
import { sideTrips } from "@/lib/suggest";
import type { TripData } from "./TripScreen";

/** The locked plan as a winding road. Wayfinding only: no prices here. */
export function Roadmap({
  me,
  trip,
  members,
  pins,
  stops,
  cities,
  road,
  openDay,
  onOpenDay,
  onShowPin,
  onEdit,
}: TripData & {
  road: RoadDay[];
  openDay: string | null;
  onOpenDay: (id: string | null) => void;
  onShowPin: (id: string) => void;
  /** Organizers only. */
  onEdit?: () => void;
}) {
  const today = tripDay(trip.start_date!, trip.end_date!, localToday());
  const trips = sideTrips(pins, stops);
  const cityName = new Map(cities.map((c) => [c.id, c.name]));

  // start at today
  const here = useRef<HTMLLIElement>(null);
  useEffect(() => {
    here.current?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <>
      <Card>
        <div className="flex items-center gap-4">
          <Archie mood={today === "after" ? "wiggle" : "lead"} className="w-20 shrink-0" />
          <div>
            <h2 className="text-2xl font-semibold">{headline(today, road.length)}</h2>
            <p>
              {showDate(trip.start_date!)} to {showDate(trip.end_date!)}. The trip is deleted after{" "}
              {showDate(addDays(trip.end_date!, 14))}.
            </p>
          </div>
        </div>
        {onEdit && <SmallButton onClick={onEdit}>Edit days</SmallButton>}
      </Card>

      {!road.length && <p className="text-lg">No days were planned.</p>}
      <ol>
        {road.map((day, i) => {
          const x = roadX(i);
          const open = openDay === day.id;
          const isToday = today === i;
          const places = [...new Set(day.stops.map((p) => cityName.get(p.city_id)))].filter(Boolean);
          const meals = mealLabels(day.stops);
          return (
            <li key={day.id} ref={isToday ? here : undefined} className="relative scroll-mt-6 pb-10 last:pb-0">
              {/* spans the whole item, so an open day sits on it */}
              {i < road.length - 1 && <RoadPiece from={x} to={roadX(i + 1)} className="top-8" />}
              <button
                aria-expanded={open}
                onClick={() => onOpenDay(open ? null : day.id)}
                className={`relative flex w-full items-center gap-3 ${x > 50 ? "flex-row-reverse text-right" : "text-left"}`}
                // centers the 4rem milestone on the road
                style={x > 50 ? { paddingRight: `calc(${100 - x}% - 2rem)` } : { paddingLeft: `calc(${x}% - 2rem)` }}
              >
                <span
                  className={`flex size-16 shrink-0 items-center justify-center rounded-full border-4 border-ink text-2xl font-bold ${isToday ? "outline-4 outline-offset-2 outline-coral" : ""}`}
                  style={{ background: `var(${day.color})` }}
                >
                  {i + 1}
                </span>
                {isToday && (
                  <Archie
                    mood="lead"
                    // in the middle there's room on the other side; next to the label it would be squeezed
                    className={`w-14 shrink-0 ${x === 50 ? "absolute right-[calc(50%+2.75rem)]" : ""}`}
                  />
                )}
                <span className="min-w-0 rounded-2xl bg-cream px-2 py-1 font-medium">
                  {isToday && <span className="block font-bold">Today</span>}
                  {dayLabel(i, trip.start_date, trip.end_date)}
                  <span className="block text-sm">{places.join(", ") || "Free day"}</span>
                </span>
              </button>
              {open && (
                <div
                  className="relative mt-3 flex flex-col gap-3 rounded-card border-4 bg-white p-4"
                  style={{ borderColor: `var(${day.color})` }}
                >
                  {!day.stops.length && <p>Nothing planned. Follow your nose, like Archie.</p>}
                  <ol className="flex flex-col gap-2">
                    {day.stops.map((pin, n) => (
                      <li key={pin.id}>
                        <button
                          onClick={() => onShowPin(pin.id)}
                          className="flex min-h-11 w-full items-center gap-3 rounded-2xl text-left"
                        >
                          <span
                            className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-ink font-semibold"
                            style={{ background: `var(${day.color})` }}
                          >
                            {n + 1}
                          </span>
                          <span className="min-w-0 break-words">
                            {pinIcons[pin.category]} <span className="font-medium underline">{pin.name}</span>
                            {meals[n] && <span className="block text-sm">{meals[n]}</span>}
                            {pin.note && <span className="block text-sm whitespace-pre-wrap">{pin.note}</span>}
                          </span>
                        </button>
                        {day.stops[n + 1] && <Leg from={pin} to={day.stops[n + 1]} />}
                      </li>
                    ))}
                  </ol>
                  {trips.get(day.id)?.map((pin) => (
                    <SideTrip key={pin.id} pin={pin} me={me} members={members} />
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}

function headline(today: number | "after", planned: number) {
  if (today === "after") return "What a trip!";
  if (today >= 0) return today < planned ? `Today is Day ${today + 1}` : "Nothing planned today";
  return today === -1 ? "One more sleep!" : `${-today} days to go`;
}
