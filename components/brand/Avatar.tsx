/** One per friend in a trip, so this is also how many friends fit. */
export const avatars: Record<string, string> = {
  fox: "🦊",
  panda: "🐼",
  frog: "🐸",
  owl: "🦉",
  cat: "🐱",
  koala: "🐨",
  tiger: "🐯",
  penguin: "🐧",
  dog: "🐶",
  rabbit: "🐰",
  bear: "🐻",
  lion: "🦁",
  monkey: "🐵",
  pig: "🐷",
  chick: "🐥",
  octopus: "🐙",
  turtle: "🐢",
  unicorn: "🦄",
  raccoon: "🦝",
  hedgehog: "🦔",
};

export function Avatar({ id }: { id: string }) {
  return (
    <span
      aria-hidden
      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sunshine text-lg sm:size-10 sm:text-xl"
    >
      {avatars[id] ?? "🙂"}
    </span>
  );
}
