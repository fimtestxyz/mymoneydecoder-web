"use client";

import { useRef, useState } from "react";
import type { ProjectedWealthPoint } from "@/lib/freedom-score-v2";

/**
 * Scenario comparison chart (WP3, spec 3.8 chart 5) — pure SVG, no
 * chart library.
 *
 * Portfolio as a percentage of that scenario's Freedom Number, so
 * the three lines stay comparable even when a scenario changes the
 * Freedom Number itself (the spending override does). Three lines:
 * Base Case (emerald), Scenario A (navy), Scenario B (gold), with a
 * dashed 100% line. Colours come from the brand tokens via CSS
 * variables, never hard-coded hex. No animation.
 *
 * Tooltip: pointer-driven local state — moving (or tapping) over the
 * chart highlights the nearest age and shows each scenario's
 * percentage there. The same values are written out in the summary
 * lines below, so no information is tooltip-only. A column whose
 * series is empty or whose Freedom Number is missing is simply not
 * drawn; the chart as a whole says "Not calculable yet" only when
 * nothing can be drawn.
 */

export interface ScenarioChartColumn {
  label: string;
  series: ProjectedWealthPoint[];
  freedomNumber: number | null;
  freedomAge: number | null;
}

const COLUMN_COLORS = [
  "var(--color-emerald)",
  "var(--color-navy)",
  "var(--color-gold)",
] as const;

export default function ScenarioComparisonChart({
  columns,
  currentAge,
  longevityAge,
}: {
  columns: ScenarioChartColumn[];
  currentAge: number;
  longevityAge: number;
}) {
  const W = 640;
  const H = 300;
  const PL = 88;
  const PR = 12;
  const PT = 14;
  const PB = 28;

  const drawable = columns.map((c) => ({
    ...c,
    drawable:
      c.series.length > 0 &&
      c.freedomNumber !== null &&
      c.freedomNumber > 0,
  }));

  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredAge, setHoveredAge] = useState<number | null>(null);

  if (drawable.every((c) => !c.drawable)) {
    return (
      <figure className="mt-4">
        <p className="font-bold text-navy">Not calculable yet</p>
        <p className="mt-1 text-sm text-slate">
          Add your assets on the Your assets screen and your retirement spending on the Confirm screen
          to draw this chart.
        </p>
      </figure>
    );
  }

  // Shared age grid: the union of ages across the drawable series.
  const ageGrid = Array.from(
    new Set(
      drawable
        .filter((c) => c.drawable)
        .flatMap((c) => c.series.map((p) => p.age)),
    ),
  ).sort((a, b) => a - b);
  const firstAge = ageGrid[0] ?? currentAge;
  const lastAge = ageGrid[ageGrid.length - 1] ?? currentAge;

  // Percentage of Freedom Number per column per age.
  const pctByColumn: Map<number, number>[] = drawable.map((c) => {
    const map = new Map<number, number>();
    if (c.drawable && c.freedomNumber !== null) {
      for (const p of c.series)
        map.set(p.age, (p.portfolio / c.freedomNumber) * 100);
    }
    return map;
  });
  const maxPct = Math.max(
    0,
    ...pctByColumn.flatMap((m) => [...m.values()]),
  );
  const yMax = Math.max(120, Math.ceil(maxPct / 20) * 20);

  const x = (age: number) =>
    PL + ((age - firstAge) / Math.max(1, lastAge - firstAge)) * (W - PL - PR);
  const y = (pct: number) => PT + (1 - pct / yMax) * (H - PT - PB);

  const yTicks = Array.from(new Set([0, 50, 100, yMax])).sort(
    (a, b) => a - b,
  );
  const xTickAges = Array.from(
    new Set([
      firstAge,
      ...drawable
        .filter((c) => c.drawable && c.freedomAge !== null)
        .map((c) => c.freedomAge as number),
      lastAge,
    ]),
  ).sort((a, b) => a - b);

  const pointFromPointer = (clientX: number): number | null => {
    if (ageGrid.length === 0) return null;
    const rect = svgRef.current?.getBoundingClientRect();
    const width = rect && rect.width > 0 ? rect.width : W;
    const left = rect ? rect.left : 0;
    const svgX = Math.max(
      PL,
      Math.min(W - PR, ((clientX - left) / width) * W),
    );
    let nearest = ageGrid[0];
    let nearestDist = Infinity;
    for (const age of ageGrid) {
      const dist = Math.abs(x(age) - svgX);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = age;
      }
    }
    return nearest;
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    setHoveredAge(pointFromPointer(e.clientX));
  };

  const tooltipLeftPct =
    hoveredAge !== null
      ? Math.max(8, Math.min(92, (x(hoveredAge) / W) * 100))
      : 50;

  return (
    <figure className="relative mt-4">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Line chart of projected portfolio as a percentage of each scenario's Freedom Number by age, with a dashed 100 percent line"
        className="chart-svg h-auto w-full"
        onPointerMove={handlePointerMove}
        onPointerDown={(e) => setHoveredAge(pointFromPointer(e.clientX))}
        onPointerLeave={() => setHoveredAge(null)}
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
              {v}%
            </text>
          </g>
        ))}
        {/* 100% of Freedom Number line */}
        <line
          x1={PL}
          x2={W - PR}
          y1={y(100)}
          y2={y(100)}
          stroke="var(--color-gold)"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <text
          x={W - PR}
          y={y(100) - 6}
          textAnchor="end"
          fontSize="11"
          fontWeight="700"
          fill="var(--color-slate)"
        >
          100% of Freedom Number
        </text>
        {/* Scenario lines */}
        {drawable.map((c, i) => {
          if (!c.drawable) return null;
          const line = c.series
            .map(
              (p, j) =>
                `${j === 0 ? "M" : "L"}${x(p.age).toFixed(1)},${y(
                  (p.portfolio / (c.freedomNumber as number)) * 100,
                ).toFixed(1)}`,
            )
            .join(" ");
          return (
            <path
              key={c.label}
              d={line}
              fill="none"
              stroke={COLUMN_COLORS[i % COLUMN_COLORS.length]}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          );
        })}
        {/* Hovered age marker */}
        {hoveredAge !== null && (
          <line
            x1={x(hoveredAge)}
            x2={x(hoveredAge)}
            y1={PT}
            y2={H - PB}
            stroke="var(--color-navy)"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.45"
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
        {drawable.map((c, i) => (
          <span key={c.label}>
            <span
              className="mr-1 inline-block h-2.5 w-2.5 rounded-full align-middle"
              style={{ background: COLUMN_COLORS[i % COLUMN_COLORS.length] }}
            />
            {c.label}
          </span>
        ))}
        <span>
          <span className="mr-1 inline-block h-0.5 w-4 bg-gold align-middle" />
          100% of Freedom Number
        </span>
      </figcaption>
      {/* Text summary — the same values the tooltip shows, always visible */}
      {drawable.map((c) => (
        <p key={c.label} className="mt-2 text-sm text-slate">
          {c.drawable
            ? c.freedomAge !== null
              ? `${c.label} reaches your Freedom Number at ${c.freedomAge}.`
              : `${c.label} does not reach it by ${longevityAge}.`
            : `${c.label} cannot be drawn yet.`}
        </p>
      ))}
      {/* Tooltip — absolutely positioned, pointer-events-none so it never
          blocks the next pointer move */}
      {hoveredAge !== null && (
        <div
          role="tooltip"
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-sage bg-white px-3 py-2 text-xs shadow-card"
          style={{ left: `${tooltipLeftPct}%` }}
        >
          <span className="font-bold text-navy">Age {hoveredAge}</span>
          {drawable.map((c, i) =>
            c.drawable && pctByColumn[i].has(hoveredAge) ? (
              <span key={c.label} className="text-slate">
                {" "}
                · {c.label}{" "}
                {Math.round(pctByColumn[i].get(hoveredAge) as number)}%
              </span>
            ) : null,
          )}
        </div>
      )}
    </figure>
  );
}
