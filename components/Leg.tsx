import { directionsUrl, legText } from "@/lib/places";

type Stop = { name: string; lat: number; lng: number };

/** How far the next stop is, and a way to look up how to get there. */
export function Leg({ from, to }: { from: Stop; to: Stop }) {
  return (
    <p className="text-sm">
      {legText(from, to)} to the next stop.{" "}
      <a
        href={directionsUrl(from, to)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Directions from ${from.name} to ${to.name}`}
        className="inline-block min-h-11 content-center underline"
      >
        Directions
      </a>
    </p>
  );
}
