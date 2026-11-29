"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

// Isomorphic layout effect: on the client it runs before paint, so the
// count-up can reset to its start value without a visible flash of the
// final figure; on the server it falls back to useEffect.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Standard ease-out cubic — count-ups land, they do not spin. */
export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Cubic-bezier easing solver (bisection on the x curve). Used for the
 * spring curve cubic-bezier(0.34, 1.56, 0.64, 1): y1 > 1 gives the
 * overshoot that reads as a spring. Returns exactly 0 at t=0 and
 * exactly 1 at t=1.
 */
export function cubicBezierEasing(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): (t: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 20; i++) {
      t = (lo + hi) / 2;
      const v = sampleX(t);
      if (Math.abs(v - x) < 1e-6) break;
      if (v < x) lo = t;
      else hi = t;
    }
    return sampleY(t);
  };
}

/** The spring curve from the brief: cubic-bezier(0.34, 1.56, 0.64, 1). */
export const springEasing = cubicBezierEasing(0.34, 1.56, 0.64, 1);

// requestAnimationFrame with a setTimeout fallback: browsers have rAF,
// but the component must never throw in a runtime that does not.
function raf(cb: (now: number) => void): number {
  if (
    typeof window !== "undefined" &&
    typeof window.requestAnimationFrame === "function"
  ) {
    return window.requestAnimationFrame(cb);
  }
  return setTimeout(() => cb(performance.now()), 16) as unknown as number;
}

function cancelRaf(id: number): void {
  if (
    typeof window !== "undefined" &&
    typeof window.cancelAnimationFrame === "function"
  ) {
    window.cancelAnimationFrame(id);
  } else {
    clearTimeout(id);
  }
}

function prefersReducedMotion(): boolean {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Serializable format keys — the `format` prop must stay a plain string,
 * because server components (Hero) render AnimatedNumber and React Server
 * Components forbid passing functions to client components. An inline
 * `format={(n) => ...}` arrow in Hero broke the Vercel build while
 * prerendering "/" (RSC serialization error), so formatting resolves
 * inside this client component instead.
 */
export type NumberFormat = "plain" | "sgd" | "percent" | "percent1" | "months";

export function formatNumber(format: NumberFormat, n: number): string {
  switch (format) {
    case "sgd":
      return `S$${Math.round(n).toLocaleString("en-SG")}`;
    case "percent":
      return `${Math.round(n)}%`;
    case "percent1":
      return `${n.toFixed(1)}%`;
    case "months":
      return `${n.toFixed(1)} months`;
    case "plain":
    default:
      return String(Math.round(n));
  }
}

/**
 * A number that arrives instead of snapping.
 *
 * - Server render (and no-JS) shows the final value, so the figure is
 *   always correct even if animation never runs.
 * - On the client, the value tweens from its start (0 on first appearance,
 *   the current displayed value on later changes) to the target over
 *   `duration` with the chosen easing, and lands EXACTLY on the target —
 *   the final frame always sets the exact value, so formatting can never
 *   drift by a dollar.
 * - With `startOnView` (default), the tween waits until the element is
 *   40% visible (IntersectionObserver, once). With `startOnView={false}`
 *   it starts on mount — for calculator results, which are already in
 *   view when they appear.
 * - Reduced-motion users see the final value immediately, with no tween.
 */
export default function AnimatedNumber({
  value,
  format = "plain",
  duration = 750,
  easing = "ease-out",
  startOnView = true,
  className,
}: {
  value: number;
  format?: NumberFormat;
  duration?: number;
  easing?: "ease-out" | "spring";
  startOnView?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  // SSR renders the final value; the client resets to 0 in a layout
  // effect (before paint) when it is going to animate.
  const [displayed, setDisplayed] = useState(value);
  const displayedRef = useRef(value);
  const valueRef = useRef(value);
  const durationRef = useRef(duration);
  const easingRef = useRef(easing);
  const startedRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  // Keep the latest props reachable from the mount-once animation
  // callbacks. Written in an effect, never during render.
  useEffect(() => {
    valueRef.current = value;
    durationRef.current = duration;
    easingRef.current = easing;
  });

  // Reduced motion: the displayed value always equals the target.
  // Adjusted during render (the documented pattern for syncing state
  // from props), so no effect has to set it — and no tween ever runs.
  // (The ref is re-synced in the effect below; refs are never written
  // during render.)
  if (prefersReducedMotion() && displayed !== value) {
    setDisplayed(value);
  }

  useIsomorphicLayoutEffect(() => {
    const animate = (from: number, to: number) => {
      if (rafRef.current !== null) {
        cancelRaf(rafRef.current);
        rafRef.current = null;
      }
      if (prefersReducedMotion() || durationRef.current <= 0) {
        displayedRef.current = to;
        setDisplayed(to);
        return;
      }
      const ease =
        easingRef.current === "spring" ? springEasing : easeOutCubic;
      const dur = durationRef.current;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / dur);
        const v = from + (to - from) * ease(t);
        displayedRef.current = v;
        setDisplayed(v);
        if (t < 1) {
          rafRef.current = raf(tick);
        } else {
          // Land exactly on the target — never a rounded-off neighbour.
          displayedRef.current = to;
          setDisplayed(to);
          rafRef.current = null;
        }
      };
      rafRef.current = raf(tick);
    };

    if (prefersReducedMotion()) {
      startedRef.current = true;
      return;
    }
    // First appearance: count up from 0. The reset happens here, at
    // mount and before paint — not when the observer fires — so a
    // below-fold figure never flashes its final value before counting.
    // (SSR still renders the final value, for no-JS and first paint.)
    displayedRef.current = 0;
    setDisplayed(0);
    const startFromZero = () => {
      startedRef.current = true;
      animate(0, valueRef.current);
    };

    if (startOnView) {
      if (typeof IntersectionObserver === "undefined") {
        startFromZero();
        return;
      }
      const el = ref.current;
      if (!el) return;
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            observer.disconnect();
            startFromZero();
          }
        },
        { threshold: 0.4 },
      );
      observer.observe(el);
      return () => observer.disconnect();
    }
    startFromZero();
    return () => {
      if (rafRef.current !== null) {
        cancelRaf(rafRef.current);
        rafRef.current = null;
      }
    };
    // Runs once, on mount: the value at mount is the count-up target,
    // later changes are handled by the effect below. (This is an
    // aliased layout effect, so exhaustive-deps does not apply here.)
  }, []);

  // Later changes: spring from the currently displayed value to the new
  // one (calculator edits while the results are on screen, e.g. Clear all).
  // Reduced motion is already handled by the render-time adjustment
  // above, so this effect only ever tweens — it just re-syncs the ref
  // for that case.
  useEffect(() => {
    if (!startedRef.current) return;
    if (prefersReducedMotion()) {
      displayedRef.current = value;
      return;
    }
    if (displayedRef.current === value) return;
    const from = displayedRef.current;
    const to = value;
    if (rafRef.current !== null) {
      cancelRaf(rafRef.current);
      rafRef.current = null;
    }
    const ease = easing === "spring" ? springEasing : easeOutCubic;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const v = from + (to - from) * ease(t);
      displayedRef.current = v;
      setDisplayed(v);
      if (t < 1) {
        rafRef.current = raf(tick);
      } else {
        displayedRef.current = to;
        setDisplayed(to);
        rafRef.current = null;
      }
    };
    rafRef.current = raf(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelRaf(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [value, duration, easing]);

  return (
    <span ref={ref} className={className}>
      {formatNumber(format, displayed)}
    </span>
  );
}
