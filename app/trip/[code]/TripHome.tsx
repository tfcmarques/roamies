"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { ArchieIcon } from "@/components/Archie";
import { LazyMap } from "@/components/LazyMap";
import type { Target } from "@/components/MapView";
import { SmallButton } from "@/components/ui";
import { localToday, tripDay } from "@/lib/dates";
import { boundsOf, buildRoadmap } from "@/lib/roadmap";
import { BudgetScreen } from "./BudgetScreen";
import { MapScreen, type Panel, type RoadmapView } from "./MapScreen";
import { MemberHome } from "./MemberHome";
import { Onboarding, wasOnboarded } from "./Onboarding";
import { PlanScreen } from "./PlanScreen";
import { Roadmap } from "./Roadmap";
import type { TripData } from "./TripScreen";

export type Tab = "map" | "plan" | "budget" | "friends";

// Wide enough for the map to sit next to everything else. Matches Tailwind's lg.
const wideQuery = "(min-width: 64rem)";
const subscribeWide = (onChange: () => void) => {
  const query = window.matchMedia(wideQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export function TripHome(props: TripData & { onChange: () => Promise<void> }) {
  const { trip, days, stops, pins } = props;
  const wide = useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(wideQuery).matches,
    () => false,
  );
  const isOrganizer = props.members.some((m) => m.id === props.me && m.role === "organizer");
  const locked = trip.dates_locked && !!trip.start_date && !!trip.end_date;
  const home: Tab = locked ? "plan" : "map";
  const [picked, setTab] = useState<Tab>(home);
  const [panel, setPanel] = useState<Panel>(null);
  // organizers can still edit the days of a locked plan
  const [editing, setEditing] = useState(false);
  const roadmap = locked && !(isOrganizer && editing);
  const [openDay, setOpenDay] = useState<string | null>(() => {
    if (!locked) return null;
    const today = tripDay(trip.start_date!, trip.end_date!, localToday());
    return typeof today === "number" ? (days[today]?.id ?? null) : null;
  });
  const [touring, setTouring] = useState(() => !wasOnboarded());

  const tabs: Tab[] = ["plan", "friends"];
  if (trip.budgets_on) tabs.splice(1, 0, "budget");
  if (!wide) tabs.unshift("map");
  // what's picked can go away: budgets switched off, window widened
  const tab = tabs.includes(picked) ? picked : wide ? "plan" : "map";

  function showPin(id: string) {
    setPanel({ kind: "pin", id });
    setTab(wide ? tab : "map");
  }

  const road = useMemo(() => buildRoadmap(days, stops, pins), [days, stops, pins]);
  const [west, south, east, north] =
    boundsOf(road.find((d) => d.id === openDay)?.stops ?? []) ??
    boundsOf(road.flatMap((d) => d.stops)) ??
    [];
  // plain numbers, so a live update elsewhere doesn't move the map
  const target = useMemo<Target | null>(
    () =>
      west === undefined || south === undefined || east === undefined || north === undefined
        ? null
        : { bounds: [west, south, east, north] },
    [west, south, east, north],
  );
  const view = useMemo<RoadmapView>(() => {
    const shown = road.find((d) => d.id === openDay && d.stops.length);
    const dim = (id: string) => !!shown && shown.id !== id;
    return {
      pins: [...road.flatMap((d) => d.stops), ...pins.filter((p) => p.type === "personal")],
      routes: road.map((d) => ({ color: d.color, points: d.stops, dim: dim(d.id) })),
      labels: new Map(
        road.flatMap((d, i) =>
          d.stops.map((pin, n) => [
            pin.id,
            { text: String(n + 1), spoken: `Day ${i + 1}, stop ${n + 1}`, color: d.color, dim: dim(d.id) },
          ]),
        ),
      ),
      target,
    };
  }, [road, pins, openDay, target]);

  const onRoad = roadmap && tab === "plan";
  const map = (
    <MapScreen {...props} roadmap={onRoad ? view : undefined} openPanel={panel} onPanel={setPanel} />
  );
  const side = (
    <div className="min-h-0 grow overflow-y-auto">
      <div className="mx-auto flex max-w-lg flex-col gap-6 px-4 py-6">
        {onRoad && (
          <Roadmap
            {...props}
            road={road}
            openDay={openDay}
            onOpenDay={(id) => {
              setOpenDay(id);
              setPanel(null);
            }}
            onShowPin={showPin}
            onEdit={isOrganizer ? () => setEditing(true) : undefined}
          />
        )}
        {tab === "plan" && !onRoad && (
          <>
            {locked && <SmallButton onClick={() => setEditing(false)}>Back to the roadmap</SmallButton>}
            <PlanScreen {...props} onShowPin={showPin} />
          </>
        )}
        {tab === "budget" && <BudgetScreen {...props} />}
        {tab === "friends" && <MemberHome {...props} />}
      </div>
    </div>
  );

  return (
    <main className="flex h-dvh flex-col">
      <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <ArchieIcon className="size-11 shrink-0" />
        <h1 className="min-w-0 flex-1 truncate text-xl font-bold text-coral sm:text-2xl">{trip.name}</h1>
        <button
          onClick={() => setTouring(true)}
          aria-label="How it works"
          className="size-11 shrink-0 rounded-full bg-sunshine text-xl font-bold"
        >
          ?
        </button>
        <nav aria-label="Trip" className="flex w-full justify-between rounded-full bg-white p-1 sm:w-auto">
          {tabs.map((t) => (
            <button
              key={t}
              aria-pressed={tab === t}
              onClick={() => {
                setTab(t);
                if (t === "budget") props.onChange();
              }}
              className="min-h-11 rounded-full px-2.5 font-medium capitalize sm:px-4 aria-pressed:bg-sunshine"
            >
              {t === "plan" && roadmap ? "roadmap" : t}
            </button>
          ))}
        </nav>
      </header>
      {wide ? (
        <div className="flex min-h-0 grow">
          <div className="flex w-[26rem] shrink-0 flex-col">{side}</div>
          <div className="flex min-w-0 grow flex-col">{map}</div>
        </div>
      ) : tab === "map" ? (
        map
      ) : (
        <>
          {onRoad && (
            <div className="relative h-[34dvh] shrink-0">
              <LazyMap {...view} covered={false} draft={null} selectedId={null} onTap={() => {}} onPin={showPin} />
            </div>
          )}
          {side}
        </>
      )}
      {touring && (
        <Onboarding
          isOrganizer={isOrganizer}
          budgets={trip.budgets_on}
          onTab={setTab}
          onDone={() => {
            setTouring(false);
            setTab(home);
          }}
        />
      )}
    </main>
  );
}
