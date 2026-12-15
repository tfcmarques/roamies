"use client";

import { useState, type FormEvent } from "react";
import type { Place } from "@/lib/places";
import { Button, ErrorText, Field, Input } from "./ui";

export function PlaceSearch({
  label,
  search,
  onPick,
}: {
  label: string;
  search: (query: string) => Promise<Place[]>;
  onPick: (place: Place) => void;
}) {
  const [results, setResults] = useState<Place[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get("q")).trim();
    if (!query) return;
    setBusy(true);
    setMessage("");
    try {
      const found = await search(query);
      setResults(found);
      if (!found.length) setMessage("Nothing found. Try another spelling.");
    } catch {
      setResults([]);
      setMessage("Search isn't answering right now. Try again in a bit.");
    }
    setBusy(false);
  }

  return (
    <div className="flex flex-col gap-2">
      <form onSubmit={submit} className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <Field label={label}>
            <Input name="q" type="search" required maxLength={100} autoComplete="off" />
          </Field>
        </div>
        <Button variant="secondary" disabled={busy}>{busy ? "Searching…" : "Search"}</Button>
      </form>
      <ErrorText>{message}</ErrorText>
      <ul className="flex flex-col gap-1">
        {results.map((place, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => {
                setResults([]);
                onPick(place);
              }}
              className="min-h-11 w-full rounded-2xl bg-cream px-3 py-1.5 text-left"
            >
              <span className="font-medium">{place.name}</span>
              {place.detail && <span className="block text-ink/70">{place.detail}</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
