"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Archie } from "@/components/Archie";
import { Button, buttonClass } from "@/components/ui";
import { ensureSession, supabase } from "@/lib/supabase";
import type { Tables } from "@/lib/database.types";
import type { Pin } from "@/lib/pins";
import { JoinScreen } from "./JoinScreen";
import { TripHome } from "./TripHome";

export type Preview = {
  id: string;
  name: string;
  joining_locked: boolean;
  me: string | null;
  members: { id: string; name: string; avatar: string }[];
};

export type TripData = {
  me: string;
  trip: Tables<"trips">;
  members: Tables<"members">[];
  cities: Tables<"cities">[];
  pins: Pin[];
  days: Tables<"days">[];
  stops: Tables<"day_stops">[];
  /** Pending ones only. */
  proposals: Tables<"plan_proposals">[];
  /** Only ever your own row. */
  budget: Tables<"budgets"> | null;
  status: BudgetStatus;
  revealed: { member_id: string; private_max: number }[];
};

export type BudgetStatus = {
  status: "off" | "fits" | "over" | "waiting" | "nothing_priced" | "no_proposal";
  answered: number;
  members: number;
  plan_total: number;
  over_pins: string[];
};

type State =
  | { view: "loading" | "error" | "gone" }
  | { view: "join"; preview: Preview }
  | ({ view: "home" } & TripData);

async function fetchTrip(code: string): Promise<State> {
  try {
    await ensureSession();
    const { data, error } = await supabase.rpc("trip_preview", { trip_code: code });
    if (error) throw error;
    const preview = data as Preview | null;
    if (!preview) return { view: "gone" };
    if (!preview.me) return { view: "join", preview };
    const [trip, members, cities, pins, days, stops, proposals, budget, status, revealed] = await Promise.all([
      supabase.from("trips").select().eq("id", preview.id).single(),
      supabase.from("members").select().eq("trip_id", preview.id).order("created_at"),
      supabase.from("cities").select().eq("trip_id", preview.id).order("name"),
      // votes and comments are nested because flat lists could pass the API's 1000-row limit
      supabase
        .from("pins")
        .select("*, votes(member_id), comments:pin_comments(id, member_id, body)")
        .eq("trip_id", preview.id)
        .order("created_at")
        .order("created_at", { referencedTable: "comments" }),
      supabase.from("days").select().eq("trip_id", preview.id).order("position").order("id"),
      supabase.from("day_stops").select().eq("trip_id", preview.id).order("position").order("id"),
      supabase
        .from("plan_proposals")
        .select()
        .eq("trip_id", preview.id)
        .eq("status", "pending")
        .order("created_at"),
      supabase.from("budgets").select().eq("member_id", preview.me).maybeSingle(),
      supabase.rpc("budget_status", { trip: preview.id }),
      supabase.rpc("revealed_budgets", { trip: preview.id }),
    ]);
    if (trip.error) throw trip.error;
    if (members.error) throw members.error;
    if (cities.error) throw cities.error;
    if (pins.error) throw pins.error;
    if (days.error) throw days.error;
    if (stops.error) throw stops.error;
    if (proposals.error) throw proposals.error;
    if (budget.error) throw budget.error;
    if (status.error) throw status.error;
    if (revealed.error) throw revealed.error;
    return {
      view: "home",
      me: preview.me,
      trip: trip.data,
      members: members.data,
      cities: cities.data,
      pins: pins.data,
      days: days.data,
      stops: stops.data,
      proposals: proposals.data,
      budget: budget.data,
      status: status.data as BudgetStatus,
      revealed: revealed.data,
    };
  } catch (error) {
    console.error(error);
    return { view: "error" };
  }
}

export function TripScreen({ code }: { code: string }) {
  const [state, setState] = useState<State>({ view: "loading" });
  const latest = useRef(0);

  // Only the newest answer counts, and a failed refresh never replaces a trip already on screen.
  const reload = useCallback(async () => {
    const request = ++latest.current;
    const next = await fetchTrip(code);
    if (request !== latest.current) return;
    setState((now) => (next.view === "error" && now.view === "home" ? now : next));
  }, [code]);

  useEffect(() => {
    reload();
  }, [reload]);

  // Every row this page has seen. Delete events come from all trips and carry only ids.
  const known = useRef(new Set<string>());
  useEffect(() => {
    if (state.view !== "home") return;
    const { members, cities, pins, days, stops, proposals } = state;
    for (const row of [...members, ...cities, ...pins, ...days, ...stops, ...proposals])
      known.current.add(row.id);
    for (const pin of pins) for (const comment of pin.comments) known.current.add(comment.id);
  }, [state]);

  // Live updates: any change in this trip refetches it.
  // shortcut: refetches the whole trip, patch single rows if trips grow past a few hundred pins
  const tripId = state.view === "home" ? state.trip.id : null;
  useEffect(() => {
    if (!tripId) return;
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(reload, 200);
    };
    const channel = supabase.channel(`trip-${tripId}-${Math.random()}`);
    for (const table of ["members", "cities", "pins", "votes", "days", "day_stops", "plan_proposals", "pin_comments"]) {
      channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table, filter: `trip_id=eq.${tripId}` },
        (payload) => {
          // a row can be deleted again before the refetch has seen it
          if ("id" in payload.new) known.current.add(payload.new.id);
          refresh();
        },
      );
      channel.on("postgres_changes", { event: "DELETE", schema: "public", table }, ({ old }) => {
        // votes are identified by their pin
        if (known.current.has(old.id ?? old.pin_id)) refresh();
      });
    }
    channel.on(
      "postgres_changes",
      { event: "UPDATE", schema: "public", table: "trips", filter: `id=eq.${tripId}` },
      refresh,
    );
    // Budgets aren't in Realtime, so nobody can tell when someone edits theirs. The status
    // catches up when the page is looked at again.
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);
    // also runs after a reconnect, catching anything missed while offline
    channel.subscribe((status) => status === "SUBSCRIBED" && refresh());
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      supabase.removeChannel(channel);
    };
  }, [tripId, reload]);

  switch (state.view) {
    case "loading":
      return (
        <Narrow>
          <Archie mood="lead" className="w-28" />
          <p role="status">Fetching your trip…</p>
        </Narrow>
      );
    case "error":
      return (
        <Narrow>
          <Archie mood="sniff" className="w-28" />
          <p role="alert">Archie couldn&apos;t reach the trip. Check your connection.</p>
          <Button onClick={reload}>Try again</Button>
        </Narrow>
      );
    case "gone":
      // Cleared and mistyped links look the same on purpose: nothing about a cleared trip is kept.
      return (
        <Narrow>
          <Archie mood="wave" className="w-44" />
          <h1 className="text-center text-3xl font-bold text-coral">This trip was cleared</h1>
          <p className="text-center text-balance">
            Trips are deleted two weeks after they end. If yours is still going, check that the link
            is complete.
          </p>
          <Link href="/new" className={buttonClass}>
            Start a new trip
          </Link>
        </Narrow>
      );
    case "join":
      return (
        <Narrow>
          <JoinScreen code={code} preview={state.preview} onJoined={reload} />
        </Narrow>
      );
    case "home":
      return <TripHome {...state} onChange={reload} />;
  }
}

function Narrow({ children }: { children: ReactNode }) {
  return <main className="mx-auto flex max-w-lg flex-col items-center gap-6 px-4 py-10">{children}</main>;
}
