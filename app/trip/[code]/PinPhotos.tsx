"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { ErrorText } from "@/components/ui";
import { confirmAction } from "@/lib/confirm";
import { shrinkPhoto } from "@/lib/photo";
import type { Pin } from "@/lib/pins";
import { supabase } from "@/lib/supabase";
import { photoPage, photoUrl } from "@/lib/wiki";

type Photo = { id: string; data: string };

/** Friends' own photos first, then the one from Wikimedia. */
export function PinPhotos({
  pin,
  mine,
  open,
  onChange,
}: {
  pin: Pin;
  mine: boolean;
  open: boolean;
  onChange: () => Promise<void>;
}) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // photos are big, so they load only when a card opens; photo_count changes when one is added
  useEffect(() => {
    if (!pin.photo_count) return;
    let current = true;
    supabase
      .from("pin_photos")
      .select("id, data")
      .eq("pin_id", pin.id)
      .order("created_at")
      .then(({ data }) => {
        if (current && data) setPhotos(data);
      });
    return () => {
      current = false;
    };
  }, [pin.id, pin.photo_count]);

  async function add(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const data = await shrinkPhoto(file);
      const { error } = await supabase
        .from("pin_photos")
        .insert({ trip_id: pin.trip_id, pin_id: pin.id, data });
      if (error)
        setError(
          error.message === "limit_reached"
            ? "That's the most photos there can be."
            : "That didn't upload. Check your connection and try again.",
        );
      await onChange();
    } catch {
      setError("This browser can't read that picture. Try a JPEG or PNG.");
    }
    input.value = "";
    setBusy(false);
  }

  async function remove(id: string) {
    if (!(await confirmAction("Remove this photo?"))) return;
    setBusy(true);
    const { data, error } = await supabase.from("pin_photos").delete().eq("id", id).select("id");
    if (error || !data.length) setError("That didn't work. Check your connection and try again.");
    else setPhotos((now) => now.filter((p) => p.id !== id));
    await onChange();
    setBusy(false);
  }

  const shown = pin.photo_count ? photos : [];

  return (
    <>
      {(shown.length > 0 || pin.wiki_file) && (
        <ul className="flex shrink-0 gap-3 overflow-x-auto">
          {shown.map((photo, i) => (
            <li key={photo.id} className="flex shrink-0 flex-col gap-1">
              {/* eslint-disable-next-line @next/next/no-img-element -- data URL */}
              <img
                src={`data:image/jpeg;base64,${photo.data}`}
                alt={`${pin.name}, photo ${i + 1}`}
                className="h-40 rounded-2xl object-cover"
              />
              {mine && (
                <button disabled={busy} onClick={() => remove(photo.id)} className="min-h-11 self-start underline">
                  Remove photo {i + 1}
                </button>
              )}
            </li>
          ))}
          {pin.wiki_file && (
            <li className="flex w-64 shrink-0 flex-col gap-1">
              {/* eslint-disable-next-line @next/next/no-img-element -- served by Wikimedia */}
              <img
                src={photoUrl(pin.wiki_file)}
                alt={pin.name}
                className="h-40 w-full rounded-2xl bg-cream object-cover"
              />
              <a
                href={photoPage(pin.wiki_file)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs break-words underline"
              >
                Photo: {pin.wiki_credit}, Wikimedia Commons
              </a>
            </li>
          )}
        </ul>
      )}
      {mine && open && pin.photo_count < 3 && (
        <label className="flex min-h-11 cursor-pointer items-center self-start rounded-full border-2 border-ink bg-white px-4 font-medium transition-colors hover:bg-cream has-focus-visible:outline-4 has-focus-visible:outline-ink">
          {busy ? "One moment…" : "Add a photo"}
          <input type="file" accept="image/*" disabled={busy} onChange={add} className="sr-only" />
        </label>
      )}
      <ErrorText>{error}</ErrorText>
    </>
  );
}
