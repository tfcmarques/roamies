"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { Archie, ArchieIcon } from "@/components/brand/Archie";
import { avatars } from "@/components/brand/Avatar";
import { CheckIcon } from "@/components/ui/icons/icons";
import { ProfileFields } from "@/components/ProfileFields";
import { Button, Card, Choice, ErrorText, Field, Heading, Input, Select, Stop } from "@/components/ui";
import { showDate } from "@/lib/dates";
import { ensureSession, supabase } from "@/lib/supabase";

export function CreateTripForm({
  countries,
  currencies,
}: {
  countries: { code: string; name: string }[];
  currencies: string[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // what's typed so far, for the ticket
  const [draft, setDraft] = useState<Record<string, string>>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (name: string) => String(form.get(name));
    if (get("starts") && get("ends") && get("ends") < get("starts")) {
      setError("The trip can't end before it starts.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await ensureSession();
      const { data, error } = await supabase.rpc("create_trip", {
        trip_name: get("tripName"),
        country: get("country"),
        trip_currency: get("currency"),
        member_name: get("memberName"),
        member_avatar: get("avatar"),
        pin: get("pin"),
        starts: get("starts") || undefined,
        ends: get("ends") || undefined,
        budgets: get("budgets") === "yes",
      });
      if (error) throw error;
      router.push(`/trip/${data}`);
    } catch (error) {
      console.error(error);
      setError(
        (error as { message?: string }).message === "limit_reached"
          ? "You're in 20 trips already, which is the most one browser can have."
          : "That didn't work. Check the form and your connection, then try again.",
      );
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto grid max-w-5xl items-start gap-10 px-4 py-6 lg:grid-cols-[1fr_22rem] lg:gap-12 lg:py-10">
      <div className="flex flex-col gap-6">
        <header className="flex items-center gap-4">
          <Link href="/" aria-label="Roamies home">
            <ArchieIcon className="size-12" />
          </Link>
          <Heading as="h1" size="title">Start a trip</Heading>
        </header>
        <form
          onSubmit={submit}
          onInput={(e) => setDraft(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>)}
          className="flex flex-col gap-6"
        >
          <Card>
            <StepTitle number={1}>The trip</StepTitle>
            <Field label="Trip name">
              <Input name="tripName" required maxLength={80} autoComplete="off" />
            </Field>
            <div className="grid items-end gap-4 sm:grid-cols-[2fr_1fr]">
              <Field label="Country">
                <Select name="country" required defaultValue="">
                  <option value="" disabled>
                    Pick a country
                  </option>
                  {countries.map(({ code, name }) => (
                    <option key={code} value={code}>
                      {name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Currency" hint="Can't change later">
                <Select name="currency" defaultValue="EUR">
                  {currencies.map((code) => (
                    <option key={code}>{code}</option>
                  ))}
                </Select>
              </Field>
            </div>
            <div className="grid items-end gap-4 sm:grid-cols-2">
              <Field label="Starts" hint="Optional, dates can wait">
                <Input type="date" name="starts" />
              </Field>
              <Field label="Ends" hint="Optional">
                <Input type="date" name="ends" />
              </Field>
            </div>
            <Choice
              name="budgets"
              legend="Keep an eye on spending budgets?"
              hint="Sights, food and tickets, not flights or hotels. You can change this later"
              options={{ yes: "Yes", no: "No" }}
              required
            />
          </Card>
          <Card>
            <StepTitle number={2}>You</StepTitle>
            <ProfileFields />
          </Card>
          <ErrorText>{error}</ErrorText>
          <div className="self-start">
            <Button disabled={busy}>Create trip</Button>
          </div>
        </form>
      </div>
      <aside className="hidden lg:sticky lg:top-10 lg:block">
        <Ticket draft={draft} country={countries.find((c) => c.code === draft.country)?.name} />
      </aside>
    </main>
  );
}

function StepTitle({ number, children }: { number: number; children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 text-2xl font-semibold">
      <Stop size="lg">{number}</Stop>
      {children}
    </h2>
  );
}

/** The trip as it takes shape, with what's left to fill in. Decorative: the form says it all. */
function Ticket({ draft, country }: { draft: Record<string, string>; country?: string }) {
  const checks = [
    ["Trip name", !!draft.tripName?.trim()],
    ["Country", !!country],
    ["Budgets", !!draft.budgets],
    ["Your name", !!draft.memberName?.trim()],
    ["PIN", /^\d{4}$/.test(draft.pin ?? "")],
  ] as const;
  const ready = checks.filter(([, done]) => done).length;
  const dates =
    draft.starts && draft.ends ? `${showDate(draft.starts)} to ${showDate(draft.ends)}` : "Dates can wait";

  return (
    <div aria-hidden className="relative overflow-hidden rounded-3xl border-[3px] border-ink bg-sunshine">
      <div className="flex flex-col gap-1 p-6 pb-5">
        <p className="text-sm font-medium">Roamies trip</p>
        <p className={`text-3xl font-semibold break-words ${draft.tripName?.trim() ? "" : "text-ink/40"}`}>
          {draft.tripName?.trim() || "Your trip"}
        </p>
        <p className={`text-lg ${country ? "" : "text-ink/40"}`}>{country ?? "Somewhere"}</p>
        <p className="text-ink/80">{dates}</p>
      </div>
      {/* the tear line, with a notch on each side */}
      <div className="relative border-t-[3px] border-dashed border-ink/40">
        <span className="absolute -top-3.5 -left-3.5 size-6 rounded-full border-[3px] border-ink bg-cream" />
        <span className="absolute -top-3.5 -right-3.5 size-6 rounded-full border-[3px] border-ink bg-cream" />
      </div>
      <div className="flex items-center gap-3 p-6 pt-5">
        <span className="flex size-12 items-center justify-center rounded-full border-[3px] border-ink bg-white text-2xl">
          {avatars[draft.avatar ?? "fox"]}
        </span>
        <div>
          <p className="font-semibold">{draft.memberName?.trim() || "You"}</p>
          <p className="text-sm">Roaming organizer</p>
        </div>
      </div>
      <div className="flex flex-col gap-2 border-t-[3px] border-ink bg-white p-6">
        <p className="font-semibold">
          {ready === checks.length ? "Ready to go" : `${ready} of ${checks.length} ready`}
        </p>
        <ul className="flex flex-col gap-1">
          {checks.map(([label, done]) => (
            <li key={label} className={`flex items-center gap-2 ${done ? "" : "text-ink/60"}`}>
              <Stop size="sm" color={done ? "var(--color-teal)" : "#fff"}>
                {done && <CheckIcon className="size-3.5" />}
              </Stop>
              {label}
            </li>
          ))}
        </ul>
        {ready === checks.length && <Archie mood="wiggle" className="absolute right-4 bottom-4 w-20" />}
      </div>
    </div>
  );
}
