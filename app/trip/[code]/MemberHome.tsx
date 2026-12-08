"use client";

import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { Card, ErrorText, inputClass, SmallButton } from "@/components/ui";
import type { Tables } from "@/lib/database.types";
import { confirmAction } from "@/lib/confirm";
import { voters } from "@/lib/pins";
import { supabase } from "@/lib/supabase";
import type { TripData } from "./TripScreen";

export function MemberHome({
  me,
  trip,
  members,
  pins,
  onChange,
}: TripData & { onChange: () => Promise<void> }) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reset, setReset] = useState<{ name: string; code: string } | null>(null);

  const organizers = members.filter((m) => m.role === "organizer");
  const voted = voters(pins);
  const isOrganizer = organizers.some((m) => m.id === me);
  const link = `${window.location.origin}/trip/${trip.code}`;

  async function run(action: () => PromiseLike<{ error: unknown }>) {
    setBusy(true);
    setError("");
    const { error } = await action();
    if (error) setError("That didn't work. Check your connection and try again.");
    else await onChange();
    setBusy(false);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setError("Couldn't copy. Select the link above instead.");
    }
  }

  async function resetPin(member: Tables<"members">) {
    if (
      !(await confirmAction(
        `Reset ${member.name}'s PIN? They'll be signed out everywhere and their budget will be erased.`,
      ))
    )
      return;
    run(async () => {
      const { data, error } = await supabase.rpc("reset_pin", { member: member.id });
      if (data) setReset({ name: member.name, code: data });
      return { error };
    });
  }

  async function promote(member: Tables<"members">) {
    if (!(await confirmAction(`Make ${member.name} an organizer? This can't be undone.`))) return;
    run(() => supabase.rpc("promote_member", { member: member.id }));
  }

  return (
    <>
      <Card>
        <h2 className="text-2xl font-semibold">Invite friends</h2>
        <input
          readOnly
          aria-label="Invite link"
          value={link}
          onFocus={(e) => e.target.select()}
          className={inputClass}
        />
        <div className="flex flex-wrap gap-2">
          <SmallButton onClick={copy}>{copied ? "Copied" : "Copy link"}</SmallButton>
          {isOrganizer && (
            <SmallButton
              disabled={busy}
              onClick={() =>
                run(() =>
                  supabase
                    .from("trips")
                    .update({ joining_locked: !trip.joining_locked })
                    .eq("id", trip.id),
                )
              }
            >
              {trip.joining_locked ? "Unlock joining" : "Lock joining"}
            </SmallButton>
          )}
        </div>
        {trip.joining_locked && <p>Joining is locked. Nobody new can join.</p>}
      </Card>

      {isOrganizer && (
        <Card>
          <h2 className="text-2xl font-semibold">Budgets</h2>
          <p>
            {trip.budgets_on
              ? "On. Turning them off hides the Budget tab; everyone's answers are kept."
              : "Off. Turn them on to see whether the plan fits everyone."}
          </p>
          <SmallButton
            disabled={busy}
            onClick={() =>
              run(() =>
                supabase.from("trips").update({ budgets_on: !trip.budgets_on }).eq("id", trip.id),
              )
            }
          >
            {trip.budgets_on ? "Turn budgets off" : "Turn budgets on"}
          </SmallButton>
        </Card>
      )}

      {reset && (
        <Card>
          <h2 className="text-2xl font-semibold">Reset code for {reset.name}</h2>
          <p className="text-3xl font-bold tracking-wider select-all">{reset.code}</p>
          <p>Send it to {reset.name} now: it works once and won&apos;t be shown again.</p>
          <SmallButton onClick={() => setReset(null)}>Done</SmallButton>
        </Card>
      )}

      <Card>
        <h2 className="text-2xl font-semibold">Who&apos;s coming</h2>
        <ErrorText>{error}</ErrorText>
        <ul className="flex flex-col gap-4">
          {members.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-3">
              <Avatar id={m.avatar} />
              <div className="grow">
                <p className="text-lg font-medium">
                  {m.name}
                  {m.id === me && " (you)"}
                </p>
                <p>
                  {m.role === "organizer" ? "Roaming organizer" : "Roamer"}
                  {" · "}
                  {voted.has(m.id) ? "has voted" : "no votes yet"}
                </p>
              </div>
              {isOrganizer && m.id !== me && (
                <div className="flex flex-wrap gap-2">
                  <SmallButton disabled={busy} onClick={() => resetPin(m)}>
                    Reset PIN
                  </SmallButton>
                  {m.role === "roamer" && (
                    <SmallButton disabled={busy} onClick={() => promote(m)}>
                      Make organizer
                    </SmallButton>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
        {isOrganizer && organizers.length === 1 && members.length > 1 && (
          <p>
            You&apos;re the only organizer. Make someone else one too: only another organizer can
            reset your PIN.
          </p>
        )}
      </Card>
    </>
  );
}
