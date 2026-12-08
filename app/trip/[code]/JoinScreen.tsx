"use client";

import { useState, type FormEvent } from "react";
import { Archie } from "@/components/Archie";
import { Avatar } from "@/components/Avatar";
import { ProfileFields } from "@/components/ProfileFields";
import { Button, Card, ErrorText, Field, inputClass, PinInput, SmallButton } from "@/components/ui";
import { supabase } from "@/lib/supabase";
import type { Preview } from "./TripScreen";

type Rejoin = { status: "ok" | "wrong" | "wait" | "new_pin_required"; until?: string };

export function JoinScreen({
  code,
  preview,
  onJoined,
}: {
  code: string;
  preview: Preview;
  onJoined: () => Promise<void>;
}) {
  const [member, setMember] = useState<Preview["members"][number] | null>(null);
  const [hasCode, setHasCode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function pick(next: typeof member) {
    setMember(next);
    setHasCode(false);
    setError("");
  }

  async function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    const { error } = await supabase.rpc("join_trip", {
      trip_code: code,
      member_name: String(form.get("memberName")),
      member_avatar: String(form.get("avatar")),
      pin: String(form.get("pin")),
    });
    if (!error) return onJoined();
    setBusy(false);
    if (error.code === "23505") setError("Someone here already has that name. Pick another.");
    else if (error.message === "joining_locked") setError("An organizer just locked this trip.");
    else if (error.message === "limit_reached") setError("This trip is full.");
    else setError("That didn't work. Check your connection and try again.");
  }

  async function rejoin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!member) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    const { data, error } = await supabase.rpc("rejoin_trip", {
      trip_code: code,
      member: member.id,
      secret: String(form.get("secret")).trim().toLowerCase(),
      new_pin: hasCode ? String(form.get("newPin")) : undefined,
    });
    const result = data as Rejoin | null;
    if (result?.status === "ok") return onJoined();
    setBusy(false);
    if (error || !result) setError("That didn't work. Check your connection and try again.");
    else if (result.status === "wait" && result.until)
      setError(
        `Too many tries. You can try again after ${new Date(result.until).toLocaleString([], {
          weekday: "short",
          hour: "2-digit",
          minute: "2-digit",
        })}.`,
      );
    else setError(hasCode ? "That code isn't right." : "That PIN isn't right.");
  }

  return (
    <>
      <Archie mood="wave" className="w-36" />
      <h1 className="text-center text-4xl font-bold text-coral">{preview.name}</h1>
      <p className="text-center text-lg text-balance">
        Plan this trip together on Roamies: pin places, vote, and get a plan that fits everyone. No
        account needed.
      </p>

      {member ? (
        <Card>
          <div className="flex items-center gap-3">
            <Avatar id={member.avatar} />
            <h2 className="text-2xl font-semibold">Welcome back, {member.name}</h2>
          </div>
          <form onSubmit={rejoin} className="flex flex-col gap-4">
            {hasCode ? (
              <>
                <Field label="Reset code from an organizer">
                  <input
                    key="code"
                    name="secret"
                    required
                    maxLength={20}
                    autoComplete="off"
                    autoCapitalize="none"
                    className={inputClass}
                  />
                </Field>
                <Field label="Your new 4-digit PIN">
                  <PinInput name="newPin" />
                </Field>
              </>
            ) : (
              <Field label="Your PIN">
                <PinInput key="pin" name="secret" autoFocus />
              </Field>
            )}
            <ErrorText>{error}</ErrorText>
            <Button disabled={busy}>That&apos;s me</Button>
          </form>
          <div className="flex flex-wrap gap-2">
            <SmallButton onClick={() => setHasCode(!hasCode)}>
              {hasCode ? "Use my PIN" : "I have a reset code"}
            </SmallButton>
            <SmallButton onClick={() => pick(null)}>Not {member.name}</SmallButton>
          </div>
          {!hasCode && <p>Forgot it? Ask an organizer to reset your PIN.</p>}
        </Card>
      ) : (
        <>
          <Card>
            <h2 className="text-2xl font-semibold">Already in? Tap yourself</h2>
            <ul className="flex flex-wrap gap-3">
              {preview.members.map((m) => (
                <li key={m.id}>
                  <button
                    onClick={() => pick(m)}
                    className="flex items-center gap-2 rounded-full bg-cream py-1 pr-5 pl-1 font-medium"
                  >
                    <Avatar id={m.avatar} />
                    {m.name}
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <h2 className="text-2xl font-semibold">New here?</h2>
            {preview.joining_locked ? (
              <p>This trip is locked. Ask an organizer to unlock it so you can join.</p>
            ) : (
              <form onSubmit={join} className="flex flex-col gap-4">
                <ProfileFields />
                <ErrorText>{error}</ErrorText>
                <Button disabled={busy}>Join the trip</Button>
              </form>
            )}
          </Card>
        </>
      )}
    </>
  );
}
