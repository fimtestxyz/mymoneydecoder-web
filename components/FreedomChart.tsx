"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { YearPoint } from "@/lib/freedom-calculator";

// Isomorphic layout effect: arming the draw-in before paint, so the
// line is never flashed fully drawn and then hidden.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function formatCompact(value: number): string {
  if (value >= 1_000_000) return `S$${(value / 1_000_000).toFixed(1)}m`;
  if (value >= 1_000) return `S$${Math.round(value / 1_000)}k`;
  return `S$${Math.round(value)}`;
}

/**
 * Portfolio projection chart — pure SVG, no chart library.
 * Line: projected portfolio by age. Dashed line: Freedom Number.
 * Markers: current age and projected Freedom Age.
 * Colours come from the brand tokens via CSS variables, never hard-coded hex.
 */
export default function FreedomChart({
  series,
  freedomNumber,
  currentAge,
  targetFreedomAge,
  freedomAge,
}: {
  series: YearPoint[];
  freedomNumber: number;
  currentAge: number;
  targetFreedomAge: number;
  freedomAge: number | null;
}) {
  const W = 640;
  const H = 300;
  const PL = 56;
  const PR = 12;
  const PT = 14;
  const PB = 28;

  const firstAge = series[0]?.age ?? currentAge;
  const lastAge = series[series.length - 1]?.age ?? currentAge;
  const maxPortfolio = Math.max(
    freedomNumber,
    ...series.map((p) => p.portfolio),
  );
  const yMax = maxPortfolio * 1.06 || 1;

  const x = (age: number) =>
    PL + ((age - firstAge) / Math.max(1, lastAge - firstAge)) * (W - PL - PR);
  const y = (value: number) =>
    PT + (1 - value / yMax) * (H - PT - PB);

  const line = series
    .map((p, i) => `${i === 0 ? "M" : "L"}${x(p.age).toFixed(1)},${y(p.portfolio).toFixed(1)}`)
    .join(" ");

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * yMax);
  const xTickAges = Array.from(
    new Set([
      firstAge,
      targetFreedomAge,
      ...(freedomAge !== null ? [freedomAge] : []),
      lastAge,
    ]),
  ).sort((a, b) => a - b);

  // Draw-in: the main projection line draws itself once when the chart
  // enters the viewport (~800ms, CSS). The line starts fully visible
  // (no dash) and is only hidden once this effect arms it — so no-JS,
  // reduced-motion and old browsers all still see the complete chart.
  // Grid, dashed Freedom-Number line, markers and labels stay static.
  const figureRef = useRef<HTMLElement>(null);
  const [armed, setArmed] = useState(false);
  const [drawn, setDrawn] = useState(false);

  useIsomorphicLayoutEffect(() => {
    if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    if (typeof IntersectionObserver === "undefined") return;
    const el = figureRef.current;
    if (!el) return;
    setArmed(true);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setDrawn(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <figure ref={figureRef} className="mt-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Line chart of projected portfolio by age, with the Freedom Number as a dashed line"
        className="h-auto w-full"
      >
        {/* Horizontal gridlines + y labels */}
        {yTicks.map((v) => (
          <g key={v}>
            <line
              x1={PL}
              x2={W - PR}
              y1={y(v)}
              y2={y(v)}
              stroke="var(--color-sage)"
              strokeWidth="1"
            />
            <text
              x={PL - 8}
              y={y(v) + 4}
              textAnchor="end"
              fontSize="11"
              fill="var(--color-slate)"
            >
              {formatCompact(v)}
            </text>
          </g>
        ))}
        {/* Freedom Number line */}
        <line
          x1={PL}
          x2={W - PR}
          y1={y(freedomNumber)}
          y2={y(freedomNumber)}
          stroke="var(--color-gold)"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <text
          x={W - PR}
          y={y(freedomNumber) - 6}
          textAnchor="end"
          fontSize="11"
          fontWeight="700"
          fill="var(--color-slate)"
        >
          Freedom Number {formatCompact(freedomNumber)}
        </text>
        {/* Target freedom age marker */}
        <line
          x1={x(targetFreedomAge)}
          x2={x(targetFreedomAge)}
          y1={PT}
          y2={H - PB}
          stroke="var(--color-navy)"
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.45"
        />
        {/* Projected Freedom Age marker */}
        {freedomAge !== null && (
          <line
            x1={x(freedomAge)}
            x2={x(freedomAge)}
            y1={PT}
            y2={H - PB}
            stroke="var(--color-emerald)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
        )}
        {/* Portfolio line */}
        <path
          d={line}
          fill="none"
          stroke="var(--color-emerald)"
          strokeWidth="2.5"
          strokeLinejoin="round"
          pathLength={1}
          className={
            armed ? (drawn ? "chart-line is-drawn" : "chart-line") : undefined
          }
        />
        {/* Current age dot */}
        <circle
          cx={x(currentAge)}
          cy={y(series[0]?.portfolio ?? 0)}
          r="5"
          fill="var(--color-navy)"
          stroke="var(--color-ivory)"
          strokeWidth="2"
        />
        {/* Freedom age dot */}
        {freedomAge !== null && (
          <circle
            cx={x(freedomAge)}
            cy={
              y(
                series.find((p) => p.age === freedomAge)?.portfolio ??
                  freedomNumber,
              )
            }
            r="5"
            fill="var(--color-emerald)"
            stroke="var(--color-ivory)"
            strokeWidth="2"
          />
        )}
        {/* X labels */}
        {xTickAges.map((age) => (
          <text
            key={age}
            x={x(age)}
            y={H - 8}
            textAnchor="middle"
            fontSize="11"
            fill="var(--color-slate)"
          >
            {age}
          </text>
        ))}
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate">
        <span>
          <span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-emerald align-middle" />
          Projected portfolio
        </span>
        <span>
          <span className="mr-1 inline-block h-0.5 w-4 bg-gold align-middle" />
          Freedom Number
        </span>
        <span>
          <span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-navy align-middle" />
          You are here (age {currentAge})
        </span>
        {freedomAge !== null && (
          <span>Projected Freedom Age: {freedomAge}</span>
        )}
        <span>Target freedom age: {targetFreedomAge}</span>
      </figcaption>
    </figure>
  );
}
