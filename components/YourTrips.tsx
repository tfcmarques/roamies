"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

/** Trips this browser is in. Never signs anyone in: a first-time visitor just sees nothing. */
export function YourTrips() {
  const [trips, setTrips] = useState<{ code: string; name: string }[]>([]);

  useEffect(() => {
    let current = true;
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) return;
      // row level security returns only trips this browser is a member of
      const { data: found, error } = await supabase
        .from("trips")
        .select("code, name")
        .order("created_at", { ascending: false });
      if (error) console.error(error);
      else if (current) setTrips(found);
    })().catch((error) => console.error(error));
    return () => {
      current = false;
    };
  }, []);

  if (!trips.length) return null;
  return (
    <nav aria-labelledby="your-trips" className="w-full max-w-[34rem]">
      <h2 id="your-trips" className="pb-2 text-xl font-semibold">
        Your trips
      </h2>
      <ul className="flex flex-col gap-2">
        {trips.map(({ code, name }) => (
          <li key={code}>
            <Link
              href={`/trip/${code}`}
              className="flex min-h-10 items-center rounded-2xl bg-white px-4 py-2 text-base font-medium break-words underline"
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
