"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * ScoreRing — the circular Freedom Score indicator (WP1, spec 3.7A).
 *
 * Extracted from components/FreedomScoreSection.tsx, whose inline
 * ScoreRing is hardcoded to the illustrative example score 72 and is
 * not exported. Same geometry (r=84, stroke 14, sage track, emerald
 * arc, -rotate-90, 224px). The number is rendered immediately — the
 * arc alone animates, on first mount only, and users who prefer
 * reduced motion see the final arc at once.
 *
 * The default centre shows the score and band label (light
 * backgrounds). Pass `children` to render different centre content —
 * the calculator passes its AnimatedNumber plus the band label, in
 * ivory, inside the navy score card.
 */
const SCORE_RING_RADIUS = 84;
const SCORE_RING_CIRCUMFERENCE = 2 * Math.PI * SCORE_RING_RADIUS;

export default function ScoreRing({
  score,
  bandLabel,
  children,
}: {
  score: number;
  bandLabel: string;
  children?: ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  // Read once at render: the arc must not animate for users who
  // prefer reduced motion, and reading matchMedia here keeps the
  // effect below free of synchronous setState calls.
  const [reduceMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    // Fire after the first paint so the arc sweeps in once, on
    // mount only; the number is rendered immediately regardless.
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  const targetOffset = SCORE_RING_CIRCUMFERENCE * (1 - score / 100);

  return (
    <div className="relative mx-auto h-56 w-56">
      <svg
        viewBox="0 0 200 200"
        role="img"
        aria-label={`Your Freedom Score ${score} out of 100`}
        className="h-full w-full -rotate-90"
      >
        <circle
          cx="100"
          cy="100"
          r={SCORE_RING_RADIUS}
          fill="none"
          strokeWidth="14"
          stroke="currentColor"
          className="text-sage"
        />
        <circle
          cx="100"
          cy="100"
          r={SCORE_RING_RADIUS}
          fill="none"
          strokeWidth="14"
          stroke="currentColor"
          strokeLinecap="round"
          strokeDasharray={SCORE_RING_CIRCUMFERENCE}
          strokeDashoffset={mounted ? targetOffset : SCORE_RING_CIRCUMFERENCE}
          className={
            reduceMotion
              ? "text-emerald-dark"
              : "text-emerald-dark transition-[stroke-dashoffset] duration-700 ease-out"
          }
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {children ?? (
          <>
            <p className="font-display text-6xl font-extrabold leading-none text-navy">
              {score}
              <span className="text-2xl text-slate">/100</span>
            </p>
            <p className="mt-2 max-w-[10rem] text-sm font-bold leading-snug text-navy">
              {bandLabel}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
