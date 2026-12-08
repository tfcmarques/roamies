/** A stretch of road between two milestones, in percent of the width. Fills its positioned parent. */
export function RoadPiece({ from, to, className }: { from: number; to: number; className: string }) {
  const path = `M ${from} 0 C ${from} 60, ${to} 40, ${to} 100`;
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={`absolute left-0 h-full w-full overflow-visible ${className}`}
      fill="none"
    >
      <path d={path} stroke="var(--color-ink)" strokeWidth="22" vectorEffect="non-scaling-stroke" />
      <path
        d={path}
        stroke="var(--color-sunshine)"
        strokeWidth="3"
        strokeDasharray="10 10"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
