export const avatars: Record<string, string> = {
  fox: "🦊",
  panda: "🐼",
  frog: "🐸",
  owl: "🦉",
  cat: "🐱",
  koala: "🐨",
  tiger: "🐯",
  penguin: "🐧",
};

export function Avatar({ id }: { id: string }) {
  return (
    <span
      aria-hidden
      className="flex size-14 shrink-0 items-center justify-center rounded-full bg-sunshine text-3xl"
    >
      {avatars[id] ?? "🙂"}
    </span>
  );
}
