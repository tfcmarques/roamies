"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { Button, ErrorText, SmallButton } from "@/components/ui";
import { confirmAction } from "@/lib/confirm";
import { money } from "@/lib/money";
import { pinCategories, pinTypes, voteCount, type Pin } from "@/lib/pins";
import { supabase } from "@/lib/supabase";
import { articleUrl, lookUp, nothingFound, reviewsUrl } from "@/lib/wiki";
import { PinComments } from "./PinComments";
import { PinPhotos } from "./PinPhotos";
import type { TripData } from "./TripScreen";

const planningClosed = "That didn't save. Planning may have just closed, or your connection dropped.";

export function PinCard({
  pin,
  me,
  trip,
  members,
  cities,
  status,
  onEdit,
  onClose,
  onChange,
}: Pick<TripData, "me" | "trip" | "members" | "cities" | "status"> & {
  pin: Pin;
  onEdit: () => void;
  onClose: () => void;
  onChange: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const open = !trip.dates_locked;
  const mine = pin.member_id === me;
  const owner = members.find((m) => m.id === pin.member_id);
  const city = cities.find((c) => c.id === pin.city_id);
  const voted = pin.votes.some((v) => v.member_id === me);
  const changed = useEffectEvent(onChange);

  // The owner's browser looks the place up once; everyone else reads what it found.
  const needsLookup = mine && open && !pin.wiki_checked;
  const { id, name, lat, lng } = pin;
  useEffect(() => {
    if (!needsLookup) return;
    let current = true;
    lookUp({ name, lat, lng })
      .then(async (found) => {
        if (!current) return;
        await supabase.from("pins").update({ ...found, wiki_checked: true }).eq("id", id);
        await changed();
      })
      .catch((error) => console.error(error)); // tried again the next time the card opens
    return () => {
      current = false;
    };
  }, [needsLookup, id, name, lat, lng]);

  async function toggleVote() {
    setBusy(true);
    setError("");
    const { data, error } = voted
      ? await supabase.from("votes").delete().eq("pin_id", pin.id).eq("member_id", me).select("pin_id")
      : await supabase
          .from("votes")
          .insert({ trip_id: trip.id, pin_id: pin.id, member_id: me })
          .select("pin_id");
    // 23505: this vote already landed from another tab or device
    if (error ? error.code !== "23505" : !data.length) setError(planningClosed);
    await onChange();
    setBusy(false);
  }

  async function remove() {
    if (!(await confirmAction(`Remove ${pin.name}? Its votes, photos and comments go too.`))) return;
    const { data, error } = await supabase.from("pins").delete().eq("id", pin.id).select("id");
    if (error || !data.length) return setError(planningClosed);
    onClose();
    await onChange();
  }

  async function forgetWiki() {
    setBusy(true);
    setError("");
    const { data, error } = await supabase.from("pins").update(nothingFound).eq("id", pin.id).select("id");
    if (error || !data.length) setError(planningClosed);
    await onChange();
    setBusy(false);
  }

  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <h2 className="min-w-0 text-2xl font-semibold break-words">{pin.name}</h2>
        <SmallButton onClick={onClose}>Close</SmallButton>
      </div>
      <PinPhotos pin={pin} mine={mine} open={open} onChange={onChange} />
      <p className="flex flex-wrap gap-2 font-medium">
        <span className="rounded-full bg-sunshine px-3 py-1">{pinTypes[pin.type]}</span>
        <span className="rounded-full bg-cream px-3 py-1">{pinCategories[pin.category]}</span>
        {pin.price !== null && (
          <span className="rounded-full bg-cream px-3 py-1">{money(pin.price, trip.currency)}</span>
        )}
      </p>
      {trip.budgets_on && trip.budget_mode === "core_plus_extras" && pin.splurge && (
        <p className="font-medium">Optional splurge, outside the core budget.</p>
      )}
      {status.over_pins.includes(pin.id) && (
        <p className="rounded-2xl bg-sunshine px-4 py-2 font-medium">
          Adding this would go over someone&apos;s budget.
        </p>
      )}
      {pin.type !== "personal" && (
        <p>
          {pin.votes.length
            ? `${voteCount(pin.votes.length)}: ${members
                .filter((m) => pin.votes.some((v) => v.member_id === m.id))
                .map((m) => (m.id === me ? "you" : m.name))
                .join(", ")}`
            : "No votes yet"}
        </p>
      )}
      <ErrorText>{error}</ErrorText>
      {open && pin.type !== "personal" && (
        <Button disabled={busy} onClick={toggleVote}>
          {voted ? "Take back my vote" : "Vote for this"}
        </Button>
      )}
      {pin.type === "personal" && <p>A side trip: anyone can come along.</p>}
      {owner && (
        <p className="flex items-center gap-2">
          <Avatar id={owner.avatar} /> Added by {mine ? "you" : owner.name}
        </p>
      )}
      {pin.note && <p className="break-words whitespace-pre-wrap">{pin.note}</p>}
      {pin.wiki_about && pin.wiki_title && (
        <p>
          {pin.wiki_about}{" "}
          <a
            href={articleUrl(pin.wiki_title)}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Wikipedia
          </a>
        </p>
      )}
      <a
        href={reviewsUrl(pin.name, city?.name ?? "")}
        target="_blank"
        rel="noopener noreferrer"
        className="min-h-11 content-center self-start rounded-full bg-cream px-4 font-medium"
      >
        Look up reviews
      </a>
      <PinComments pin={pin} me={me} members={members} onChange={onChange} />
      {open && mine && (
        <div className="flex flex-wrap gap-2">
          <SmallButton onClick={onEdit}>Edit</SmallButton>
          <SmallButton onClick={remove}>Remove</SmallButton>
          {(pin.wiki_title || pin.wiki_file) && (
            <SmallButton disabled={busy} onClick={forgetWiki}>
              Wrong place? Hide its Wikipedia info
            </SmallButton>
          )}
        </div>
      )}
    </>
  );
}
