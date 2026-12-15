"use client";

import { useState, type FormEvent } from "react";
import { Archie } from "@/components/brand/Archie";
import { Avatar, avatars } from "@/components/brand/Avatar";
import { ProfileFields } from "@/components/ProfileFields";
import { Button, Card, ErrorText, Field, Heading, Input, PinInput } from "@/components/ui";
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
    const avatarTaken = error.message.includes("members_avatar_per_trip");
    // fetches who joined in the meantime, so the picker drops their avatars
    if (avatarTaken) await onJoined();
    setBusy(false);
    if (avatarTaken) setError("Someone just took that avatar. Pick another.");
    else if (error.code === "23505") setError("Someone here already has that name. Pick another.");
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
      <Archie mood="wave" className="w-20 sm:w-32" />
      <div className="flex flex-col items-center gap-2 text-center sm:gap-3">
        <p className="font-medium text-ink/70">You&apos;re invited to</p>
        <Heading as="h1" size="title">{preview.name}</Heading>
        {preview.members.length > 0 && (
          <p className="flex items-center gap-3">
            <span aria-hidden className="flex -space-x-2 text-base">
              {preview.members.slice(0, 5).map((m) => (
                <span
                  key={m.id}
                  className="flex size-7 items-center justify-center rounded-full border-2 border-ink bg-sunshine"
                >
                  {avatars[m.avatar] ?? "🙂"}
                </span>
              ))}
            </span>
            {preview.members.length} {preview.members.length === 1 ? "friend is" : "friends are"} planning
          </p>
        )}
        <p className="text-balance">
          Pin places, vote, and get a plan that fits everyone. No account needed.
        </p>
      </div>

      {member ? (
        <Card>
          <div className="flex items-center gap-3">
            <Avatar id={member.avatar} />
            <Heading>Sign in as {member.name}</Heading>
          </div>
          <form onSubmit={rejoin} className="flex flex-col gap-4">
            {hasCode ? (
              <>
                <Field label="Reset code from an organizer">
                  <Input
                    key="code"
                    name="secret"
                    required
                    maxLength={20}
                    autoComplete="off"
                    autoCapitalize="none"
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
          <div className="flex flex-wrap gap-x-4">
            <Button variant="quiet" size="sm" onClick={() => setHasCode(!hasCode)}>
              {hasCode ? "Use my PIN" : "I have a reset code"}
            </Button>
            <Button variant="quiet" size="sm" onClick={() => pick(null)}>Not {member.name}</Button>
          </div>
          {!hasCode && <p className="text-sm text-ink/70">Forgot it? Ask an organizer to reset your PIN</p>}
        </Card>
      ) : (
        <>
          <Card>
            <Heading>Already in? Tap yourself</Heading>
            <ul className="flex flex-wrap gap-2 sm:gap-3">
              {preview.members.map((m) => (
                <li key={m.id}>
                  <button
                    onClick={() => pick(m)}
                    className="flex items-center gap-2 rounded-full border-2 border-ink/10 bg-cream py-1 pr-5 pl-1 font-medium transition-colors hover:border-ink"
                  >
                    <Avatar id={m.avatar} />
                    {m.name}
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <Heading>New here?</Heading>
            {preview.joining_locked ? (
              <p>This trip is locked. Ask an organizer to unlock it so you can join.</p>
            ) : preview.members.length >= Object.keys(avatars).length ? (
              <p>This trip is full.</p>
            ) : (
              <form onSubmit={join} className="flex flex-col gap-4">
                <ProfileFields taken={preview.members.map((m) => m.avatar)} />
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
