"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ProjectedWealthPoint } from "@/lib/freedom-score-v2";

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
 *
 * Tooltip: pointer-driven local state — moving (or tapping) over the
 * chart highlights the nearest series point and shows its values.
 * The same values are written out in the summary line below, so no
 * information is tooltip-only.
 */
export default function FreedomChart({
  series,
  freedomNumber,
  currentAge,
  targetFreedomAge,
  freedomAge,
}: {
  series: ProjectedWealthPoint[];
  freedomNumber: number;
  currentAge: number;
  targetFreedomAge: number;
  freedomAge: number | null;
}) {
  const W = 640;
  const H = 300;
  const PL = 88;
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

  // Tooltip: pointer-driven local state. The nearest series point to
  // the pointer is highlighted; a tap pins it on touch. The bounding
  // rect is 0 in jsdom, so fall back to the viewBox width there.
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const pointFromPointer = (clientX: number): number | null => {
    if (series.length === 0) return null;
    const rect = svgRef.current?.getBoundingClientRect();
    const width = rect && rect.width > 0 ? rect.width : W;
    const left = rect ? rect.left : 0;
    const svgX = Math.max(PL, Math.min(W - PR, ((clientX - left) / width) * W));
    let nearest = 0;
    let nearestDist = Infinity;
    series.forEach((p, i) => {
      const dist = Math.abs(x(p.age) - svgX);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = i;
      }
    });
    return nearest;
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    setHoveredIndex(pointFromPointer(e.clientX));
  };

  const hovered = hoveredIndex !== null ? series[hoveredIndex] : null;
  const hoveredDiff =
    hovered !== null ? hovered.portfolio - freedomNumber : null;
  // Clamp the tooltip's horizontal position so it never runs past the
  // figure edge on a narrow phone.
  const tooltipLeftPct =
    hovered !== null
      ? Math.max(8, Math.min(92, (x(hovered.age) / W) * 100))
      : 50;

  const firstPoint = series[0] ?? null;
  const lastPoint = series[series.length - 1] ?? null;

  if (series.length === 0) {
    return (
      <figure className="mt-4">
        <p className="font-bold text-navy">Not calculable yet</p>
        <p className="mt-1 text-sm text-slate">
          Add your assets on the Your assets screen to draw this chart.
        </p>
      </figure>
    );
  }

  return (
    <figure ref={figureRef} className="relative mt-4">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Line chart of projected portfolio by age, with the Freedom Number as a dashed line"
        className="chart-svg h-auto w-full"
        onPointerMove={handlePointerMove}
        onPointerDown={(e) => setHoveredIndex(pointFromPointer(e.clientX))}
        onPointerLeave={() => setHoveredIndex(null)}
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
        {/* Hovered point marker */}
        {hovered !== null && (
          <circle
            cx={x(hovered.age)}
            cy={y(hovered.portfolio)}
            r="6"
            fill="var(--color-navy)"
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
      {/* Text summary — the same values the tooltip shows, always visible */}
      {firstPoint !== null && lastPoint !== null && (
        <p className="mt-2 text-sm text-slate">
          Starting {formatCompact(firstPoint.portfolio)} at age{" "}
          {firstPoint.age} ·{" "}
          {freedomAge !== null
            ? `projected to reach your Freedom Number at age ${freedomAge}`
            : `not projected to reach your Freedom Number by age ${lastPoint.age}`}{" "}
          · {formatCompact(lastPoint.portfolio)} at age {lastPoint.age}.
        </p>
      )}
      {/* Tooltip — absolutely positioned, pointer-events-none so it never
          blocks the next pointer move */}
      {hovered !== null && hoveredDiff !== null && (
        <div
          role="tooltip"
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-sage bg-white px-3 py-2 text-xs shadow-card"
          style={{ left: `${tooltipLeftPct}%` }}
        >
          <span className="font-bold text-navy">Age {hovered.age}</span>
          <span className="text-slate">
            {" "}
            · Portfolio {formatCompact(hovered.portfolio)} ·{" "}
            {hoveredDiff === 0
              ? "at your Freedom Number"
              : `${formatCompact(Math.abs(hoveredDiff))} ${hoveredDiff > 0 ? "above" : "below"} your Freedom Number`}
          </span>
        </div>
      )}
    </figure>
  );
}
