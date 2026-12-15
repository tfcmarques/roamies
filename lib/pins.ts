import type { Tables } from "./database.types";

/** A pin with the members who voted for it and what they say. */
export type Pin = Tables<"pins"> & {
  votes: { member_id: string }[];
  comments: Pick<Tables<"pin_comments">, "id" | "member_id" | "body">[];
};

export const pinTypes = { want: "Want", wouldnt_mind: "Wouldn't mind", personal: "Personal" };
export const pinColors = {
  want: "bg-coral",
  wouldnt_mind: "bg-sunshine",
  personal: "bg-white border-dashed",
};
export const pinCategories = { see: "See", eat: "Eat", shop: "Shop" };
export const pinIcons = { see: "📷", eat: "🍜", shop: "🛍️" };

export const voteCount = (n: number) => `${n} ${n === 1 ? "vote" : "votes"}`;

/** Ids of everyone who voted at least once. */
export function voters(pins: Pick<Pin, "votes">[]): Set<string> {
  return new Set(pins.flatMap((pin) => pin.votes.map((vote) => vote.member_id)));
}
