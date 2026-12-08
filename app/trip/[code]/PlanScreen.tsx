"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useState } from "react";
import { Archie } from "@/components/Archie";
import { Leg } from "@/components/Leg";
import { SideTrip } from "@/components/SideTrip";
import { Card, SmallButton } from "@/components/ui";
import type { Enums, Tables } from "@/lib/database.types";
import { confirmAction } from "@/lib/confirm";
import { dayLabel, tripLength } from "@/lib/dates";
import { pinIcons, voteCount, type Pin } from "@/lib/pins";
import { mealLabels, positionBetween } from "@/lib/plan";
import { byPriority, sideTrips, suggestDays } from "@/lib/suggest";
import { supabase } from "@/lib/supabase";
import { DatesCard } from "./DatesCard";
import { PlanPreview } from "./PlanPreview";
import { Proposals } from "./Proposals";
import type { TripData } from "./TripScreen";

type Stop = Tables<"day_stops">;
/** Stop ids by day id, while a drag is in flight or being saved. */
type Layout = Record<string, string[]>;

const failed = "That didn't save. Check your connection and try again.";

export function PlanScreen(
  props: TripData & { onShowPin: (id: string) => void; onChange: () => Promise<void> },
) {
  const { me, trip, members, cities, pins, days, stops, proposals, onShowPin, onChange } = props;
  const [preview, setPreview] = useState<string[][] | null>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const isOrganizer = members.some((m) => m.id === me && m.role === "organizer");
  const open = !trip.dates_locked;
  const pinById = new Map(pins.map((p) => [p.id, p]));
  const stopById = new Map(stops.map((s) => [s.id, s]));
  const planned = new Set(stops.map((s) => s.pin_id));
  const groupPins = pins.filter((p) => p.type !== "personal");
  const unplanned = groupPins.filter((p) => !planned.has(p.id)).sort(byPriority);

  const saved: Layout = Object.fromEntries(
    days.map((d) => [d.id, stops.filter((s) => s.day_id === d.id).map((s) => s.id)]),
  );
  // live updates can add or drop stops mid-drag, so only trust ids that still exist
  const shown: Layout = layout
    ? Object.fromEntries(days.map((d) => [d.id, (layout[d.id] ?? []).filter((id) => stopById.has(id))]))
    : saved;

  const trips = sideTrips(pins, stops);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  /** Runs a change; RLS-filtered writes succeed with no rows, which counts as failed. */
  async function run(
    action: () => PromiseLike<{ data: unknown; error: { message: string } | null }>,
    done = "",
  ) {
    setBusy(true);
    setMessage("");
    const { data, error } = await action();
    await onChange();
    if (error?.message === "stale") setMessage("The plan has changed since, so this no longer applies.");
    else if (error || (Array.isArray(data) && !data.length)) setMessage(failed);
    else setMessage(done);
    setBusy(false);
    return !error;
  }

  const endOf = (dayId: string) =>
    Math.max(0, ...stops.filter((s) => s.day_id === dayId).map((s) => s.position)) + 1;

  function edit(pin: Pin, stop: Stop | undefined, dayId: string | null) {
    const position = dayId ? endOf(dayId) : 0;
    return run(() => {
      if (!stop)
        return supabase
          .from("day_stops")
          .insert({ trip_id: trip.id, day_id: dayId!, pin_id: pin.id, position })
          .select("id");
      return dayId
        ? supabase.from("day_stops").update({ day_id: dayId, position }).eq("id", stop.id).select("id")
        : supabase.from("day_stops").delete().eq("id", stop.id).select("id");
    });
  }

  function propose(pin: Pin, stop: Stop | undefined, dayId: string | null) {
    const kind: Enums<"proposal_kind"> = !stop ? "add" : dayId ? "move" : "remove";
    return run(
      () =>
        supabase
          .from("plan_proposals")
          .insert({
            trip_id: trip.id,
            member_id: me,
            kind,
            pin_id: pin.id,
            day_id: dayId,
            position: dayId ? endOf(dayId) : null,
          })
          .select("id"),
      "Proposed. An organizer will decide.",
    );
  }

  const dayOf = (id: string, in_: Layout) =>
    id in in_ ? id : Object.keys(in_).find((day) => in_[day].includes(id));

  function dragOver({ active, over }: DragOverEvent) {
    if (!over) return;
    const id = String(active.id);
    const now = layout ?? saved;
    const from = dayOf(id, now);
    const to = dayOf(String(over.id), now);
    if (!from || !to || from === to) return;
    const at = now[to].indexOf(String(over.id));
    setLayout({
      ...now,
      [from]: now[from].filter((s) => s !== id),
      [to]: at < 0 ? [...now[to], id] : now[to].toSpliced(at, 0, id),
    });
  }

  async function dragEnd({ active, over }: DragEndEvent) {
    const id = String(active.id);
    const now = layout ?? saved;
    const day = dayOf(id, now);
    if (!over || !day) return setLayout(null);
    const target = now[day].indexOf(String(over.id));
    const order = target < 0 ? now[day] : arrayMove(now[day], now[day].indexOf(id), target);
    if (day === stopById.get(id)?.day_id && order.join() === saved[day].join()) return setLayout(null);
    setLayout({ ...now, [day]: order });
    const i = order.indexOf(id);
    const position = positionBetween(
      stopById.get(order[i - 1])?.position,
      stopById.get(order[i + 1])?.position,
    );
    await run(() => supabase.from("day_stops").update({ day_id: day, position }).eq("id", id).select("id"));
    setLayout(null);
  }

  // what screen readers say during a drag
  const spoken = (id: string | number) => {
    const day = days.findIndex((d) => d.id === id);
    return day >= 0 ? `Day ${day + 1}` : (pinById.get(stopById.get(String(id))?.pin_id ?? "")?.name ?? "stop");
  };
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${spoken(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over && over.id !== active.id ? `${spoken(active.id)} is over ${spoken(over.id)}.` : undefined,
    onDragEnd: ({ active }) => `Dropped ${spoken(active.id)}.`,
    onDragCancel: ({ active }) => `${spoken(active.id)} stays where it was.`,
  };

  async function acceptPreview() {
    if (!preview) return;
    if (days.length && !(await confirmAction("Replace the current plan? Proposals for its days go too."))) return;
    const ok = await run(() => supabase.rpc("replace_plan", { trip: trip.id, plan: preview }));
    if (ok) setPreview(null);
    else setMessage("That didn't save. Someone may have changed a pin: suggest again.");
  }

  const addDay = () =>
    run(() =>
      supabase
        .from("days")
        .insert({ trip_id: trip.id, position: Math.max(0, ...days.map((d) => d.position)) + 1 })
        .select("id"),
    );

  async function removeDay(day: Tables<"days">, label: string) {
    const warnings = [
      saved[day.id].length > 0 && "Its stops go back to the list.",
      // a day's date is its place in the list
      day.id !== days.at(-1)?.id && "Every later day moves one day earlier.",
    ].filter(Boolean);
    if (warnings.length && !(await confirmAction(`Remove ${label}? ${warnings.join(" ")}`))) return;
    run(() => supabase.from("days").delete().eq("id", day.id).select("id"));
  }

  const suggest = () =>
    setPreview(suggestDays(pins, cities, tripLength(trip.start_date, trip.end_date)));

  if (preview)
    return (
      <PlanPreview
        {...props}
        preview={preview}
        busy={busy}
        message={message}
        onAccept={acceptPreview}
        onCancel={() => setPreview(null)}
      />
    );

  const act = isOrganizer ? edit : propose;
  const canAct = isOrganizer || open;
  const menu = (pin: Pin, stop?: Stop) =>
    canAct && days.length > 0 ? (
      <details className="open:w-full">
        <summary className="flex min-h-11 w-fit cursor-pointer items-center rounded-full bg-cream px-4 font-medium">
          {isOrganizer ? (stop ? "Move" : "Add to a day") : "Propose a change"}
        </summary>
        <div className="flex flex-wrap gap-2 pt-2">
          {days.map((day, i) =>
            day.id === stop?.day_id ? null : (
              <SmallButton key={day.id} disabled={busy} onClick={() => act(pin, stop, day.id)}>
                Day {i + 1}
              </SmallButton>
            ),
          )}
          {stop && (
            <SmallButton disabled={busy} onClick={() => act(pin, stop, null)}>
              Remove from plan
            </SmallButton>
          )}
        </div>
      </details>
    ) : null;

  return (
    <>
      <DatesCard {...props} />
      {!days.length && (
        <Card>
          <div className="flex items-center gap-4">
            <Archie mood={groupPins.length ? "lead" : "sniff"} className="w-20 shrink-0" />
            <p className="text-lg">
              {!groupPins.length
                ? "No group pins to plan yet. Drop some on the map first."
                : isOrganizer
                  ? "Ready when you are: get a suggestion from everyone's votes, or build your own days."
                  : "No plan yet. An organizer starts it; your pins and votes shape it."}
            </p>
          </div>
        </Card>
      )}
      {isOrganizer && (
        <div className="flex flex-wrap gap-3">
          {groupPins.length > 0 && (
            <SmallButton disabled={busy} onClick={suggest}>
              {days.length ? "Suggest a new plan" : "Suggest days"}
            </SmallButton>
          )}
          <SmallButton disabled={busy} onClick={addDay}>
            Add a day
          </SmallButton>
        </div>
      )}
      <p role="status" className="font-medium empty:hidden">
        {message}
      </p>

      {proposals.length > 0 && <Proposals {...props} isOrganizer={isOrganizer} busy={busy} run={run} />}

      <DndContext
        accessibility={{ announcements }}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragOver={dragOver}
        onDragEnd={dragEnd}
        onDragCancel={() => setLayout(null)}
      >
        {days.map((day, i) => {
          const label = dayLabel(i, trip.start_date, trip.end_date);
          const meals = mealLabels(shown[day.id].map((id) => pinById.get(stopById.get(id)!.pin_id) ?? { category: "see" }));
          return (
            <Day
              key={day.id}
              id={day.id}
              label={label}
              empty={!shown[day.id].length}
              onRemove={isOrganizer && !busy ? () => removeDay(day, label) : undefined}
            >
              <SortableContext items={shown[day.id]} strategy={verticalListSortingStrategy} disabled={!isOrganizer || busy}>
                <ol className="flex flex-col gap-3">
                  {shown[day.id].map((id, at) => {
                    const stop = stopById.get(id)!;
                    const pin = pinById.get(stop.pin_id);
                    if (!pin) return null;
                    return (
                      <StopItem
                        key={id}
                        id={id}
                        pin={pin}
                        meal={meals[at]}
                        draggable={isOrganizer}
                        onShow={() => onShowPin(pin.id)}
                        next={pinById.get(stopById.get(shown[day.id][at + 1])?.pin_id ?? "")}
                      >
                        {menu(pin, stop)}
                      </StopItem>
                    );
                  })}
                </ol>
              </SortableContext>
              {!shown[day.id].length && <p>Nothing planned.</p>}
              {trips.get(day.id)?.map((pin) => (
                <SideTrip key={pin.id} pin={pin} me={me} members={members} />
              ))}
            </Day>
          );
        })}
      </DndContext>

      {days.length > 0 && unplanned.length > 0 && (
        <Card>
          <h2 className="text-2xl font-semibold">Not in the plan</h2>
          <ul className="flex flex-col gap-4">
            {unplanned.map((pin) => (
              <li key={pin.id} className="flex flex-col gap-2">
                <button onClick={() => onShowPin(pin.id)} className="min-h-11 self-start text-left">
                  {pinIcons[pin.category]} <span className="font-medium underline">{pin.name}</span>
                  {" · "}
                  {voteCount(pin.votes.length)}
                </button>
                {menu(pin)}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

function Day({
  id,
  label,
  empty,
  onRemove,
  children,
}: {
  id: string;
  label: string;
  empty: boolean;
  onRemove?: () => void;
  children: React.ReactNode;
}) {
  // a day with stops takes drops through those stops
  const { setNodeRef } = useDroppable({ id, disabled: !empty });
  return (
    <section ref={setNodeRef} className="flex w-full flex-col gap-4 rounded-card bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">{label}</h2>
        {onRemove && (
          <button onClick={onRemove} aria-label={`Remove ${label}`} className="min-h-11 px-2 underline">
            Remove
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function StopItem({
  id,
  pin,
  meal,
  draggable,
  onShow,
  next,
  children,
}: {
  id: string;
  pin: Pin;
  meal?: string;
  draggable: boolean;
  onShow: () => void;
  next?: Pin;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: transform ? `translate(${transform.x}px, ${transform.y}px)` : undefined, transition }}
      className={`flex flex-wrap items-center gap-3 rounded-2xl border-2 border-ink/20 bg-white p-3 ${isDragging ? "relative z-10 border-ink shadow-lg" : ""}`}
    >
      {draggable && (
        <button
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`Drag ${pin.name}`}
          className="flex size-11 shrink-0 cursor-grab touch-none items-center justify-center rounded-full bg-cream text-xl"
        >
          ⠿
        </button>
      )}
      <button onClick={onShow} className="min-h-11 min-w-0 grow basis-0 text-left break-words">
        {pinIcons[pin.category]} <span className="font-medium underline">{pin.name}</span>
        <span className="block text-sm">
          {meal && `${meal} · `}
          {voteCount(pin.votes.length)}
        </span>
      </button>
      {children}
      {next && (
        <div className="w-full">
          <Leg from={pin} to={next} />
        </div>
      )}
    </li>
  );
}
