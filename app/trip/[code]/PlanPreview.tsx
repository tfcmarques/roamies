import { Archie } from "@/components/Archie";
import { Button, Card, ErrorText, SmallButton } from "@/components/ui";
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
          <Archie mood="lead" className="w-20 shrink-0" />
          <div>
            <h2 className="text-2xl font-semibold">A suggested plan</h2>
            <p>
              Grouped by area, most voted first.
              {left > 0 && ` ${left} ${left === 1 ? "pin doesn't" : "pins don't"} fit.`}
            </p>
          </div>
        </div>
        {days.length > 0 && <p>Using it replaces the current plan.</p>}
        <ErrorText>{message}</ErrorText>
        <Button disabled={busy} onClick={onAccept}>
          Use this plan
        </Button>
        <SmallButton onClick={onCancel}>Not now</SmallButton>
      </Card>
      {preview.map((ids, i) => (
        <Card key={i}>
          <h3 className="text-xl font-semibold">{dayLabel(i, trip.start_date, trip.end_date)}</h3>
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
