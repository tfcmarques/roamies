import { directionsUrl, legText } from "@/lib/places";
import { ArrowOutIcon } from "./ui/icons/icons";

type Stop = { name: string; lat: number; lng: number };

/** How far the next stop is, and a way to look up how to get there. Sits between two stops. */
export function Leg({ from, to }: { from: Stop; to: Stop }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 pl-4 text-sm text-ink/80">
      <span aria-hidden className="h-8 border-l-[3px] border-dashed border-ink/30" />
      {legText(from, to)}
      <a
        href={directionsUrl(from, to)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Directions from ${from.name} to ${to.name}`}
        className="inline-flex min-h-11 items-center gap-1 font-medium underline decoration-ink/40 underline-offset-4 hover:decoration-ink"
      >
        Directions
        <ArrowOutIcon className="size-4" />
      </a>
    </p>
  );
}
