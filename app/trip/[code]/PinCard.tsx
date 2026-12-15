"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Avatar } from "@/components/brand/Avatar";
import { ArrowOutIcon, CloseIcon } from "@/components/ui/icons/icons";
import { Badge, Button, buttonStyles, ErrorText, IconButton } from "@/components/ui";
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
        <h2 className="min-w-0 text-lg font-semibold sm:text-xl break-words">{pin.name}</h2>
        <IconButton size="sm" label="Close" icon={<CloseIcon />} onClick={onClose} />
      </div>
      <p className="flex flex-wrap gap-2 font-medium">
        <Badge tone="highlight">{pinTypes[pin.type]}</Badge>
        <Badge>{pinCategories[pin.category]}</Badge>
        {pin.price !== null && <Badge>{money(pin.price, trip.currency)}</Badge>}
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
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="min-w-0 grow basis-32">
            {pin.votes.length
              ? `${voteCount(pin.votes.length)}: ${members
                  .filter((m) => pin.votes.some((v) => v.member_id === m.id))
                  .map((m) => (m.id === me ? "you" : m.name))
                  .join(", ")}`
              : "No votes yet"}
          </p>
          {open && (
            <Button size="sm" variant={voted ? "secondary" : "primary"} disabled={busy} onClick={toggleVote}>
              {voted ? "Take back my vote" : "Vote for this"}
            </Button>
          )}
        </div>
      )}
      <ErrorText>{error}</ErrorText>
      <PinPhotos pin={pin} mine={mine} open={open} onChange={onChange} />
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
        className={`${buttonStyles({ variant: "secondary", size: "sm" })} self-start`}
      >
        Look up reviews
        <ArrowOutIcon />
      </a>
      <PinComments pin={pin} me={me} members={members} onChange={onChange} />
      {open && mine && (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={onEdit}>Edit</Button>
          <Button variant="secondary" size="sm" onClick={remove}>Remove</Button>
          {(pin.wiki_title || pin.wiki_file) && (
            <Button variant="quiet" size="sm" disabled={busy} onClick={forgetWiki}>
              Wrong place? Hide its Wikipedia info
            </Button>
          )}
        </div>
      )}
    </>
  );
}
