"use client";

import { useState, type FormEvent } from "react";
import { Archie } from "@/components/Archie";
import { Avatar } from "@/components/Avatar";
import { Button, Card, Choice, ErrorText, Field, inputClass, SmallButton } from "@/components/ui";
import type { Enums } from "@/lib/database.types";
import { money } from "@/lib/money";
import { supabase } from "@/lib/supabase";
import type { BudgetStatus, TripData } from "./TripScreen";

const modes: Record<Enums<"budget_mode">, string> = {
  private_max: "Private max",
  organizer_proposes: "Organizer proposes",
  core_plus_extras: "Shared core + extras",
};

const modeHelp: Record<Enums<"budget_mode">, string> = {
  private_max: "Everyone enters a private maximum. The group only sees whether the plan fits everyone.",
  organizer_proposes: "An organizer suggests a range. Everyone says if it works or privately flags it as too high.",
  core_plus_extras: "The group agrees on a core budget for shared plans. Pricier pins can be optional splurges.",
};

const failed = "That didn't save. Check your connection and try again.";

export function BudgetScreen(props: TripData & { onChange: () => Promise<void> }) {
  const { me, trip, members, status, revealed } = props;
  const isOrganizer = members.some((m) => m.id === me && m.role === "organizer");

  return (
    <>
      <StatusCard status={status} mode={trip.budget_mode} currency={trip.currency} />
      <MyBudget {...props} />

      {revealed.length > 0 && (
        <Card>
          <h2 className="text-2xl font-semibold">Shared by choice</h2>
          <ul className="flex flex-col gap-3">
            {members.flatMap((m) => {
              const shown = revealed.find((r) => r.member_id === m.id);
              return shown ? (
                <li key={m.id} className="flex items-center gap-3">
                  <Avatar id={m.avatar} />
                  <span className="grow font-medium">{m.id === me ? "You" : m.name}</span>
                  {money(shown.private_max, trip.currency)}
                </li>
              ) : (
                []
              );
            })}
          </ul>
        </Card>
      )}

      {isOrganizer && (
        // keyed so another organizer's change replaces the form
        <BudgetSettings
          key={`${trip.budget_mode}-${trip.proposed_min}-${trip.proposed_max}`}
          {...props}
        />
      )}
    </>
  );
}

function StatusCard({
  status,
  mode,
  currency,
}: {
  status: BudgetStatus;
  mode: Enums<"budget_mode">;
  currency: string;
}) {
  const text = {
    off: "Budgets are off",
    fits: "Fits everyone",
    over: "Over someone's budget",
    waiting: `Waiting for ${status.members - status.answered} of ${status.members}`,
    nothing_priced: "Nothing priced in the plan yet",
    no_proposal: "No budget proposed yet",
  }[status.status];
  const color = { fits: "bg-teal", over: "bg-sunshine" }[status.status as string] ?? "bg-white";

  return (
    <section className={`flex w-full items-center gap-4 rounded-card p-6 ${color}`}>
      {status.status === "fits" && (
        <Archie mood="wiggle" className="w-20 shrink-0" />
      )}
      <div>
        <h2 role="status" className="text-2xl font-semibold">
          {text}
        </h2>
        {status.status === "waiting" && <p>The status shows once everyone has answered.</p>}
        {status.plan_total > 0 && (
          <p>
            Priced stops in the plan: {money(status.plan_total, currency)} per person
            {mode === "core_plus_extras" && ", without splurges"}
          </p>
        )}
      </div>
    </section>
  );
}

function MyBudget({ me, trip, members, budget, onChange }: TripData & { onChange: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const isPrivate = trip.budget_mode === "private_max";

  async function save(values: {
    private_max?: number | null;
    revealed?: boolean;
    proposal_response?: Enums<"budget_response">;
  }) {
    setBusy(true);
    setMessage("");
    const { data, error } = budget
      ? await supabase.from("budgets").update(values).eq("member_id", me).select("member_id")
      : await supabase
          .from("budgets")
          .insert({ ...values, member_id: me, trip_id: trip.id })
          .select("member_id");
    await onChange();
    // no rows: signed out meanwhile, for example by a PIN reset
    setMessage(error || !data.length ? failed : "Saved.");
    setBusy(false);
  }

  function saveNumber(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const max = String(form.get("max"));
    save({ private_max: max ? Number(max) : null, revealed: form.get("revealed") === "on" });
  }

  return (
    <Card>
      <h2 className="text-2xl font-semibold">Your budget</h2>
      <p>For spending during the trip: sights, food, tickets. Leave out flights and hotels.</p>
      {!isPrivate && trip.proposed_max !== null && (
        <div className="flex flex-col gap-3">
          <p className="text-lg">
            {trip.budget_mode === "core_plus_extras" ? "Core budget" : "Proposed"}:{" "}
            <strong>
              {trip.budget_mode === "organizer_proposes" && trip.proposed_min !== null
                ? `${money(trip.proposed_min, trip.currency)} to ${money(trip.proposed_max, trip.currency)}`
                : money(trip.proposed_max, trip.currency)}
            </strong>{" "}
            per person
          </p>
          <div className="flex flex-wrap gap-2">
            <Answer
              pressed={budget?.proposal_response === "works_for_me"}
              disabled={busy}
              onClick={() => save({ proposal_response: "works_for_me" })}
            >
              Works for me
            </Answer>
            <Answer
              pressed={budget?.proposal_response === "too_high"}
              disabled={busy}
              onClick={() => save({ proposal_response: "too_high" })}
            >
              Too high
            </Answer>
          </div>
          <p>Only you can see your answer.</p>
        </div>
      )}
      {!isPrivate && trip.proposed_max === null && <p>An organizer hasn&apos;t proposed a budget yet.</p>}

      {/* keyed so a change from another device shows up */}
      <form
        key={`${budget?.private_max}-${budget?.revealed}`}
        onSubmit={saveNumber}
        className="flex flex-col gap-4"
      >
        <Field
          label={
            isPrivate
              ? `Your maximum for the whole trip in ${trip.currency}`
              : `Your own number in ${trip.currency} (optional, doesn't affect the status)`
          }
        >
          <Amount name="max" required={isPrivate} value={budget?.private_max ?? null} />
        </Field>
        <label className="flex min-h-11 items-center gap-3 font-medium">
          <input
            type="checkbox"
            name="revealed"
            defaultChecked={budget?.revealed ?? false}
            className="size-6 accent-coral"
          />
          Show my number to the group
        </label>
        <p>Private unless you tick the box.</p>
        <Button disabled={busy}>Save</Button>
      </form>
      {members.length === 2 && (
        <p>With just two of you, the group status can hint at what you answered.</p>
      )}
      <p role="status" className="empty:hidden">
        {message}
      </p>
    </Card>
  );
}

function BudgetSettings({ trip, onChange }: TripData & { onChange: () => Promise<void> }) {
  const [mode, setMode] = useState(trip.budget_mode);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const number = (name: string) => (form.get(name) ? Number(form.get(name)) : null);
    const proposed_min = mode === "organizer_proposes" ? number("min") : null;
    const proposed_max = mode === "private_max" ? null : number("max");
    if (proposed_min !== null && proposed_max !== null && proposed_min > proposed_max) {
      setError("The range can't start above where it ends.");
      return;
    }
    setBusy(true);
    setError("");
    const { data, error } = await supabase
      .from("trips")
      .update({ budget_mode: mode, proposed_min, proposed_max })
      .eq("id", trip.id)
      .select("id");
    if (error || !data.length) setError(failed);
    else await onChange();
    setBusy(false);
  }

  return (
    <Card>
      <h2 className="text-2xl font-semibold">Budget mode</h2>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Choice
          name="mode"
          legend="How does this group budget?"
          options={modes}
          selected={mode}
          onChange={(value) => setMode(value as typeof mode)}
        />
        <p>{modeHelp[mode]} Budgets cover spending during the trip, not flights or hotels.</p>
        {mode === "organizer_proposes" && (
          <Field label={`From, in ${trip.currency} (optional)`}>
            <Amount name="min" value={trip.proposed_min} />
          </Field>
        )}
        {mode !== "private_max" && (
          <Field label={`${mode === "core_plus_extras" ? "Core budget" : "Up to"}, in ${trip.currency} per person`}>
            <Amount name="max" required value={trip.proposed_max} />
          </Field>
        )}
        <p>Changing the mode or the amounts asks everyone to answer again. Private numbers are kept.</p>
        <ErrorText>{error}</ErrorText>
        <SmallButton disabled={busy}>Save mode</SmallButton>
      </form>
    </Card>
  );
}

function Amount({ name, value, required }: { name: string; value: number | null; required?: boolean }) {
  return (
    <input
      name={name}
      type="number"
      inputMode="decimal"
      min="0"
      max="99999999"
      step="0.01"
      required={required}
      defaultValue={value ?? ""}
      autoComplete="off"
      className={inputClass}
    />
  );
}

function Answer({
  pressed,
  ...props
}: {
  pressed: boolean;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      {...props}
      aria-pressed={pressed}
      className="min-h-11 rounded-full border-2 border-ink px-5 font-medium aria-pressed:bg-sunshine disabled:opacity-60"
    />
  );
}
