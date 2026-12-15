"use client";

import { useState } from "react";
import { Avatar } from "@/components/brand/Avatar";
import { RowMenu } from "@/components/RowMenu";
import { CheckIcon, CopyIcon, LockIcon } from "@/components/ui/icons/icons";
import { Badge, Button, Card, ErrorText, Heading, Input } from "@/components/ui";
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
        <Heading>Invite friends</Heading>
        <Input readOnly aria-label="Invite link" value={link} onFocus={(e) => e.target.select()} />
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" onClick={copy}>
            {copied ? <CheckIcon /> : <CopyIcon />}
            {copied ? "Copied" : "Copy link"}
          </Button>
          {isOrganizer && (
            <Button variant="quiet" size="sm"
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
              <LockIcon className="size-4" />
              {trip.joining_locked ? "Unlock joining" : "Lock joining"}
            </Button>
          )}
        </div>
        {trip.joining_locked && <p>Joining is locked. Nobody new can join.</p>}
      </Card>

      {reset && (
        <Card>
          <Heading>Reset code for {reset.name}</Heading>
          <p className="rounded-2xl bg-cream px-4 py-3 text-center text-2xl font-semibold tracking-widest select-all">
            {reset.code}
          </p>
          <p>Send it to {reset.name} now: it works once and won&apos;t be shown again.</p>
          <Button variant="secondary" size="sm" onClick={() => setReset(null)}>Done</Button>
        </Card>
      )}

      <Card>
        <Heading>
          Who&apos;s coming{" "}
          <span className="font-normal text-ink/70">
            · {members.filter((m) => voted.has(m.id)).length} of {members.length} voted
          </span>
        </Heading>
        <ErrorText>{error}</ErrorText>
        <ul className="flex flex-col gap-2">
          {members.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-cream p-2 sm:gap-3 sm:pr-3">
              <Avatar id={m.avatar} />
              <div className="min-w-0 grow basis-0">
                <p className="text-base font-medium">
                  {m.name}
                  {m.id === me && <span className="font-normal text-ink/70"> (you)</span>}
                </p>
                <p className="text-sm text-ink/70">{m.role === "organizer" ? "Roaming organizer" : "Roamer"}</p>
              </div>
              {voted.has(m.id) ? (
                <Badge tone="success">
                  <CheckIcon className="size-3.5" />
                  Voted
                </Badge>
              ) : (
                <Badge tone="pending">No votes yet</Badge>
              )}
              {isOrganizer && m.id !== me && (
                <RowMenu label={`Manage ${m.name}`}>
                  <Button variant="secondary" size="sm" disabled={busy} onClick={() => resetPin(m)}>
                    Reset PIN
                  </Button>
                  {m.role === "roamer" && (
                    <Button variant="secondary" size="sm" disabled={busy} onClick={() => promote(m)}>
                      Make organizer
                    </Button>
                  )}
                </RowMenu>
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

      {isOrganizer && (
        <Card>
          <Heading>Budgets</Heading>
          <p>
            {trip.budgets_on
              ? "On. Turning them off hides the Budget tab; everyone's answers are kept."
              : "Off. Turn them on to see whether the plan fits everyone."}
          </p>
          <Button variant="secondary" size="sm"
            disabled={busy}
            onClick={() =>
              run(() =>
                supabase.from("trips").update({ budgets_on: !trip.budgets_on }).eq("id", trip.id),
              )
            }
          >
            {trip.budgets_on ? "Turn budgets off" : "Turn budgets on"}
          </Button>
        </Card>
      )}
    </>
  );
}
