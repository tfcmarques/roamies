"use client";

import { useState, type FormEvent } from "react";
import { ErrorText, Field, inputClass, SmallButton } from "@/components/ui";
import type { Tables } from "@/lib/database.types";
import type { Pin } from "@/lib/pins";
import { supabase } from "@/lib/supabase";

export function PinComments({
  pin,
  me,
  members,
  onChange,
}: {
  pin: Pin;
  me: string;
  members: Tables<"members">[];
  onChange: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const failed = "That didn't save. Check your connection and try again.";

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = String(new FormData(form).get("body")).trim();
    if (!body) return;
    setBusy(true);
    setError("");
    const { error } = await supabase
      .from("pin_comments")
      .insert({ trip_id: pin.trip_id, pin_id: pin.id, member_id: me, body });
    if (error) setError(failed);
    else form.reset();
    await onChange();
    setBusy(false);
  }

  async function remove(id: string) {
    setBusy(true);
    setError("");
    const { data, error } = await supabase.from("pin_comments").delete().eq("id", id).select("id");
    if (error || !data.length) setError(failed);
    await onChange();
    setBusy(false);
  }

  const name = (id: string) => (id === me ? "You" : (members.find((m) => m.id === id)?.name ?? "Someone"));

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-lg font-semibold">What friends say</h3>
      {pin.comments.length > 0 && (
        <ul className="flex flex-col gap-2">
          {pin.comments.map((c) => (
            <li key={c.id} className="rounded-2xl bg-cream px-4 py-2">
              <p className="break-words whitespace-pre-wrap">
                <span className="font-medium">{name(c.member_id)}:</span> {c.body}
              </p>
              {c.member_id === me && (
                <button
                  disabled={busy}
                  onClick={() => remove(c.id)}
                  aria-label={`Remove your comment: ${c.body}`}
                  className="min-h-11 text-sm underline"
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={add} className="flex flex-col gap-2">
        <Field label="Add a comment">
          <textarea name="body" required maxLength={280} rows={2} className={`${inputClass} py-2`} />
        </Field>
        <ErrorText>{error}</ErrorText>
        <SmallButton disabled={busy}>Post</SmallButton>
      </form>
    </div>
  );
}
