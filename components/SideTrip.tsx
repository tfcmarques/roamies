import type { Tables } from "@/lib/database.types";

export function SideTrip({
  pin,
  me,
  members,
}: {
  pin: Pick<Tables<"pins">, "name" | "member_id">;
  me: string;
  members: Tables<"members">[];
}) {
  return (
    <p className="rounded-2xl border-2 border-dashed border-ink/40 px-4 py-2 text-sm">
      Side trip nearby: {pin.name}
      {", "}
      {pin.member_id === me ? "yours" : `with ${members.find((m) => m.id === pin.member_id)?.name}`}
    </p>
  );
}
