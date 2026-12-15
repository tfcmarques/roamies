"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

/** How much of the area the map takes at each resting height, as map apps snap their panels. */
export const sheetStops = [0.16, 0.34, 0.62];
const names = ["small", "medium", "large"];

/**
 * A map on top and a panel over its lower edge that can be dragged up or down, or tapped,
 * to show more of either. stop indexes sheetStops.
 */
export function DragSheet({
  stop,
  onStop,
  map,
  children,
}: {
  stop: number;
  onStop: (stop: number) => void;
  map: ReactNode;
  children: ReactNode;
}) {
  const area = useRef<HTMLDivElement>(null);
  const start = useRef<{ y: number; height: number; moved: boolean } | null>(null);
  const wasDrag = useRef(false);
  // the map's height in px while a finger is on the handle. Heights change without animating, so the
  // map frames the day at its final size
  const [dragged, setDragged] = useState<number | null>(null);
  const height = dragged === null ? `${sheetStops[stop] * 100}%` : `${dragged}px`;

  function down(event: PointerEvent<HTMLButtonElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = { y: event.clientY, height: sheetStops[stop] * area.current!.clientHeight, moved: false };
  }

  function move(event: PointerEvent) {
    const from = start.current;
    if (!from) return;
    const dy = event.clientY - from.y;
    if (Math.abs(dy) > 4) from.moved = true;
    const total = area.current!.clientHeight;
    if (from.moved) setDragged(Math.min(Math.max(from.height + dy, total * 0.08), total * 0.8));
  }

  function up(event: PointerEvent) {
    const from = start.current;
    start.current = null;
    if (!from) return;
    if (from.moved) {
      const share = (from.height + event.clientY - from.y) / area.current!.clientHeight;
      onStop(nearest(share));
      wasDrag.current = true; // the click that follows a drag isn't a tap
    }
    setDragged(null);
  }

  // a tap, Enter or Space steps through the heights
  function click() {
    if (wasDrag.current) wasDrag.current = false;
    else onStop((stop + 1) % sheetStops.length);
  }

  function key(event: KeyboardEvent) {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    onStop(Math.min(Math.max(stop + step, 0), sheetStops.length - 1));
  }

  return (
    <div ref={area} className="relative min-h-0 grow">
      <div className="map-strip absolute inset-x-0 top-0 [&_.maplibregl-ctrl-bottom-right]:bottom-6!" style={{ height }}>
        {map}
      </div>
      <div
        className="absolute inset-x-0 bottom-0 flex flex-col rounded-t-3xl border-t-2 border-ink/10 bg-cream shadow-[0_-6px_20px_rgb(43_35_32/0.15)]"
        style={{ top: `calc(${height} - 1.5rem)` }}
      >
        <button
          type="button"
          aria-label={`Map size: ${names[stop]}. Drag, tap, or use the arrow keys to change it`}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onKeyDown={key}
          onClick={click}
          className="flex h-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-t-3xl focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-ink active:cursor-grabbing"
        >
          <span aria-hidden className="h-1.5 w-10 rounded-full bg-ink/25" />
        </button>
        {children}
      </div>
    </div>
  );
}

function nearest(share: number) {
  return sheetStops.reduce((best, at, i) => (Math.abs(at - share) < Math.abs(sheetStops[best] - share) ? i : best), 0);
}
