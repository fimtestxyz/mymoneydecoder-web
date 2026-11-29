"use client";

import { useEffect, useRef, useState } from "react";

// requestAnimationFrame with a setTimeout fallback: browsers have rAF,
// but the component must never throw in a runtime that does not.
function raf(cb: () => void): number {
  if (typeof window.requestAnimationFrame === "function") {
    return window.requestAnimationFrame(cb);
  }
  return window.setTimeout(cb, 16);
}

function cancelRaf(id: number): void {
  if (typeof window.cancelAnimationFrame === "function") {
    window.cancelAnimationFrame(id);
  } else {
    window.clearTimeout(id);
  }
}

/**
 * Scroll-linked reading progress — a thin gold bar pinned to the top of
 * the viewport. Passive: it only moves when the user scrolls (no
 * autonomous motion), and it is driven by transform: scaleX(), so it
 * never triggers layout. No transition on the bar itself, so reduced-
 * motion users get the same functional indicator without animation.
 * Rendered on article and pillar pages only.
 */
export default function ReadingProgress() {
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const update = () => {
      rafRef.current = null;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      if (rafRef.current === null) {
        rafRef.current = raf(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafRef.current !== null) {
        cancelRaf(rafRef.current);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="reading-progress"
      style={{ transform: `scaleX(${progress})` }}
    />
  );
}
