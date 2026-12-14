"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { ArchieIcon } from "@/components/brand/Archie";
import { FriendsIcon, HelpIcon, MapIcon, RouteIcon, WalletIcon } from "@/components/ui/icons/icons";
import { LazyMap } from "@/components/LazyMap";
import type { Target } from "@/components/MapView";
import { Button, IconButton } from "@/components/ui";
import { localToday, tripDay } from "@/lib/dates";
import { boundsOf, buildRoadmap } from "@/lib/roadmap";
import { useRoutes } from "@/lib/useRoutes";
import { BudgetScreen } from "./BudgetScreen";
import { MapScreen, type Panel, type RoadmapView } from "./MapScreen";
import { MemberHome } from "./MemberHome";
import { Onboarding, wasOnboarded } from "./Onboarding";
import { PlanScreen } from "./PlanScreen";
import { Roadmap } from "./Roadmap";
import { TripProgress } from "./TripProgress";
import type { TripData } from "./TripScreen";

export type Tab = "map" | "plan" | "budget" | "friends";

const tabIcons = { map: MapIcon, plan: RouteIcon, budget: WalletIcon, friends: FriendsIcon };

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
  const { runs, legs } = useRoutes(road);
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
      routes: runs.map(({ dayId, ...run }) => ({ ...run, dim: dim(dayId) })),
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
  }, [road, runs, pins, openDay, target]);

  const onRoad = roadmap && tab === "plan";
  const map = (
    <MapScreen {...props} routes={view.routes} roadmap={onRoad ? view : undefined} openPanel={panel} onPanel={setPanel} />
  );
  const side = (
    <div className="min-h-0 grow overflow-y-auto">
      <div className="mx-auto flex max-w-lg flex-col gap-4 px-4 py-5 lg:px-6">
        {onRoad && (
          <Roadmap
            {...props}
            road={road}
            legs={legs}
            onChange={isOrganizer ? props.onChange : undefined}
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
            {locked && <Button variant="quiet" onClick={() => setEditing(false)}>Back to the roadmap</Button>}
            <PlanScreen {...props} legs={legs} onShowPin={showPin} />
          </>
        )}
        {tab === "budget" && <BudgetScreen {...props} />}
        {tab === "friends" && <MemberHome {...props} />}
      </div>
    </div>
  );

  const label = (t: Tab) => (t === "plan" && roadmap ? "Roadmap" : t[0].toUpperCase() + t.slice(1));
  const pick = (t: Tab) => {
    setTab(t);
    if (t === "budget") props.onChange();
  };
  const progress = <TripProgress {...props} />;

  return (
    <main className="flex h-dvh flex-col">
      <header className="flex flex-col gap-3 border-b-2 border-ink/10 bg-cream px-4 py-3">
        <div className="flex items-center gap-3">
          <ArchieIcon className="size-10 shrink-0" />
          <h1 className="min-w-0 flex-1 truncate text-xl font-semibold sm:text-2xl">{trip.name}</h1>
          {wide && (
            <nav aria-label="Trip" className="flex gap-1 rounded-full border-2 border-ink/10 bg-white p-1">
              {tabs.map((t) => {
                const Icon = tabIcons[t];
                return (
                  <button
                    key={t}
                    aria-pressed={tab === t}
                    onClick={() => pick(t)}
                    className="flex min-h-11 items-center gap-2 rounded-full px-4 font-medium transition-colors hover:bg-cream aria-pressed:bg-sunshine"
                  >
                    <Icon />
                    {label(t)}
                  </button>
                );
              })}
            </nav>
          )}
          <IconButton label="How it works" icon={<HelpIcon />} onClick={() => setTouring(true)} />
        </div>
        {!wide && progress}
      </header>
      {wide ? (
        <div className="flex min-h-0 grow">
          <div className="flex w-md shrink-0 flex-col border-r-2 border-ink/10">
            <div className="border-b-2 border-ink/10 px-6 py-4">{progress}</div>
            {side}
          </div>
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
      {!wide && (
        <nav
          aria-label="Trip"
          className="grid shrink-0 border-t-2 border-ink/10 bg-white pb-[env(safe-area-inset-bottom)]"
          style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}
        >
          {tabs.map((t) => {
            const Icon = tabIcons[t];
            return (
              <button
                key={t}
                aria-pressed={tab === t}
                onClick={() => pick(t)}
                className="group flex min-h-16 flex-col items-center justify-center gap-1 text-sm font-medium"
              >
                <span className="rounded-full px-4 py-1 transition-colors group-aria-pressed:bg-sunshine">
                  <Icon />
                </span>
                {label(t)}
              </button>
            );
          })}
        </nav>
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
