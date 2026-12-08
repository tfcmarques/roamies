import { Card, SmallButton } from "@/components/ui";
import { supabase } from "@/lib/supabase";
import type { TripData } from "./TripScreen";

type Run = (
  action: () => PromiseLike<{ data: unknown; error: { message: string } | null }>,
) => Promise<boolean>;

export function Proposals({
  me,
  trip,
  members,
  pins,
  days,
  proposals,
  isOrganizer,
  busy,
  run,
}: Pick<TripData, "me" | "trip" | "members" | "pins" | "days" | "proposals"> & {
  isOrganizer: boolean;
  busy: boolean;
  run: Run;
}) {
  return (
    <Card>
      <h2 className="text-2xl font-semibold">Proposed changes</h2>
      <ul className="flex flex-col gap-4">
        {proposals.map((p) => {
          const day = days.findIndex((d) => d.id === p.day_id) + 1;
          const pin = pins.find((candidate) => candidate.id === p.pin_id)?.name ?? "a pin";
          const who = p.member_id === me ? "You" : members.find((m) => m.id === p.member_id)?.name;
          const what = {
            add: `add ${pin} to Day ${day}`,
            move: `move ${pin} to Day ${day}`,
            remove: `take ${pin} out of the plan`,
          }[p.kind];
          return (
            <li key={p.id} className="flex flex-col gap-2">
              <p>
                {who} {who === "You" ? "propose" : "proposes"} to {what}.
              </p>
              {!trip.dates_locked && (
                <div className="flex flex-wrap gap-2">
                  {isOrganizer &&
                    ([true, false] as const).map((approve) => (
                      <SmallButton
                        key={String(approve)}
                        disabled={busy}
                        aria-label={`${approve ? "Approve" : "Decline"}: ${what}`}
                        onClick={() => run(() => supabase.rpc("decide_proposal", { proposal: p.id, approve }))}
                      >
                        {approve ? "Approve" : "Decline"}
                      </SmallButton>
                    ))}
                  {p.member_id === me && (
                    <SmallButton
                      disabled={busy}
                      onClick={() => run(() => supabase.from("plan_proposals").delete().eq("id", p.id).select("id"))}
                    >
                      Withdraw
                    </SmallButton>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
