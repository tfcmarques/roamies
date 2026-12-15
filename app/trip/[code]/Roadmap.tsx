"use client";

import { useEffect, useRef } from "react";
import { Archie } from "@/components/brand/Archie";
import { Leg } from "@/components/Leg";
import { RoadPiece } from "@/components/RoadPiece";
import { SideTrip } from "@/components/SideTrip";
import { Button, Card, Heading, Stop } from "@/components/ui";
import { addDays, dayLabel, localToday, showDate, tripDay } from "@/lib/dates";
import { pinIcons } from "@/lib/pins";
import { mealLabels } from "@/lib/plan";
import { roadX, type RoadDay } from "@/lib/roadmap";
import { legKey, type LegFound } from "@/lib/route";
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
  legs,
  onChange,
  openDay,
  onOpenDay,
  onShowPin,
  onEdit,
}: TripData & {
  road: RoadDay[];
  legs: Map<string, LegFound>;
  /** Organizers only. */
  onChange?: () => Promise<void>;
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
          <Archie mood={today === "after" ? "wiggle" : "lead"} className="w-14 shrink-0 sm:w-20" />
          <div>
            <Heading>{headline(today, road.length)}</Heading>
            <p>
              {showDate(trip.start_date!)} to {showDate(trip.end_date!)}. The trip is deleted after{" "}
              {showDate(addDays(trip.end_date!, 14))}.
            </p>
          </div>
        </div>
        {onEdit && <Button variant="secondary" size="sm" onClick={onEdit}>Edit days</Button>}
      </Card>

      {!road.length && <p>No days were planned.</p>}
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
              {i < road.length - 1 && <RoadPiece from={x} to={roadX(i + 1)} className="top-6" />}
              <button
                aria-expanded={open}
                onClick={() => onOpenDay(open ? null : day.id)}
                className={`relative flex w-full items-center gap-3 ${x > 50 ? "flex-row-reverse text-right" : "text-left"}`}
                // centers the 3rem milestone on the road
                style={x > 50 ? { paddingRight: `calc(${100 - x}% - 1.5rem)` } : { paddingLeft: `calc(${x}% - 1.5rem)` }}
              >
                <Stop size="xl" color={`var(${day.color})`} current={isToday}>
                  {i + 1}
                </Stop>
                {isToday && (
                  <Archie
                    mood="lead"
                    // in the middle there's room on the other side; next to the label it would be squeezed
                    className={`w-12 shrink-0 ${x === 50 ? "absolute right-[calc(50%+2.25rem)]" : ""}`}
                  />
                )}
                <span className="min-w-0 rounded-2xl bg-cream px-2 py-1 font-medium">
                  {isToday && <span className="block font-semibold text-coral-dark">Today</span>}
                  {dayLabel(i, trip.start_date, trip.end_date)}
                  <span className="block text-sm">{places.join(", ") || "Free day"}</span>
                </span>
              </button>
              {open && (
                <div
                  className="relative mt-3 flex flex-col gap-1 rounded-3xl border-4 bg-white p-3 sm:p-4"
                  style={{ borderColor: `var(${day.color})` }}
                >
                  {!day.stops.length && <p>Nothing planned. Follow your nose, like Archie.</p>}
                  <ol className="flex flex-col">
                    {day.stops.map((pin, n) => (
                      <li key={pin.id}>
                        <button
                          onClick={() => onShowPin(pin.id)}
                          className="flex min-h-11 w-full items-center gap-2 rounded-2xl bg-cream px-2 py-1 pr-3 text-left transition-colors hover:bg-sunshine/40"
                        >
                          <Stop color={`var(${day.color})`}>
                            {n + 1}
                          </Stop>
                          <span className="min-w-0 break-words">
                            {pinIcons[pin.category]} <span className="font-medium">{pin.name}</span>
                            {meals[n] && <span className="block text-ink/70">{meals[n]}</span>}
                            {pin.note && <span className="block text-sm whitespace-pre-wrap text-ink/70">{pin.note}</span>}
                          </span>
                        </button>
                        {day.stops[n + 1] && (
                          <Leg
                            stopId={pin.stopId}
                            from={pin}
                            to={day.stops[n + 1]}
                            travel={pin.travel}
                            found={legs.get(legKey(pin.id, day.stops[n + 1].id, pin.travel))}
                            onChange={onChange}
                          />
                        )}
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
  if (today === "after") return "What a trip";
  if (today >= 0) return today < planned ? `Today is Day ${today + 1}` : "Nothing planned today";
  return today === -1 ? "One more sleep" : `${-today} days to go`;
}
