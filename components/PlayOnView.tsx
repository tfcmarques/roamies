"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Holds its CSS animations (theme/story.css) until it is mostly on screen, so phones see them too. */
export function PlayOnView({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.classList.add("story-play");
        observer.disconnect();
      },
      { threshold: 0.5 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={`story ${className}`}>
      {children}
    </div>
  );
}
