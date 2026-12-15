import { Archie } from "@/components/brand/Archie";
import { Button, Card, ErrorText, Heading } from "@/components/ui";
import { dayLabel } from "@/lib/dates";
import { pinIcons } from "@/lib/pins";
import type { TripData } from "./TripScreen";

export function PlanPreview({
  preview,
  trip,
  pins,
  days,
  busy,
  message,
  onAccept,
  onCancel,
}: Pick<TripData, "trip" | "pins" | "days"> & {
  /** Suggested pin ids by day. */
  preview: string[][];
  busy: boolean;
  message: string;
  onAccept: () => void;
  onCancel: () => void;
}) {
  const pinById = new Map(pins.map((p) => [p.id, p]));
  const left = pins.filter((p) => p.type !== "personal").length - preview.flat().length;

  return (
    <>
      <Card>
        <div className="flex items-center gap-4">
          <Archie mood="lead" className="w-14 shrink-0 sm:w-20" />
          <div>
            <Heading>A suggested plan</Heading>
            <p>
              Grouped by area, most voted first.
              {left > 0 && ` ${left} ${left === 1 ? "pin doesn't" : "pins don't"} fit.`}
            </p>
          </div>
        </div>
        {days.length > 0 && <p>Using it replaces the current plan.</p>}
        <ErrorText>{message}</ErrorText>
        <div className="flex items-center gap-3">
          <Button disabled={busy} onClick={onAccept}>
            Use this plan
          </Button>
          <Button variant="quiet" onClick={onCancel}>Not now</Button>
        </div>
      </Card>
      {preview.map((ids, i) => (
        <Card key={i}>
          <Heading as="h3" size="item">{dayLabel(i, trip.start_date, trip.end_date)}</Heading>
          <ol className="flex flex-col gap-2">
            {ids.map((id) => {
              const pin = pinById.get(id);
              return (
                pin && (
                  <li key={id}>
                    {pinIcons[pin.category]} {pin.name}
                  </li>
                )
              );
            })}
          </ol>
          {!ids.length && <p>A free day.</p>}
        </Card>
      ))}
    </>
  );
}
