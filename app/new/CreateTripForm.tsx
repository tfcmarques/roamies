"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Archie } from "@/components/Archie";
import { ProfileFields } from "@/components/ProfileFields";
import { Button, Card, Choice, ErrorText, Field, inputClass } from "@/components/ui";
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
    <main className="mx-auto flex max-w-lg flex-col items-center gap-6 px-4 py-10">
      <Archie mood="wave" className="w-28" />
      <h1 className="text-4xl font-bold text-coral">Start a trip</h1>
      <form onSubmit={submit} className="flex w-full flex-col gap-6">
        <Card>
          <h2 className="text-2xl font-semibold">The trip</h2>
          <Field label="Trip name">
            <input name="tripName" required maxLength={80} autoComplete="off" className={inputClass} />
          </Field>
          <Field label="Country">
            <select name="country" required defaultValue="" className={inputClass}>
              <option value="" disabled>
                Pick a country
              </option>
              {countries.map(({ code, name }) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Currency for prices and budgets (can't change later)">
            <select name="currency" defaultValue="EUR" className={inputClass}>
              {currencies.map((code) => (
                <option key={code}>{code}</option>
              ))}
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Starts (optional)">
              <input type="date" name="starts" className={inputClass} />
            </Field>
            <Field label="Ends (optional)">
              <input type="date" name="ends" className={inputClass} />
            </Field>
          </div>
          <Choice
            name="budgets"
            legend="Keep an eye on everyone's spending budget, without flights and hotels? (you can change this later)"
            options={{ yes: "Yes", no: "No" }}
            required
          />
        </Card>
        <Card>
          <h2 className="text-2xl font-semibold">You</h2>
          <ProfileFields />
        </Card>
        <ErrorText>{error}</ErrorText>
        <Button disabled={busy}>Create trip</Button>
      </form>
    </main>
  );
}
