"use client";

import { useState } from "react";

/**
 * Capital progress — accessible investable assets vs your Freedom
 * Number. Pure SVG, no chart library. Paired horizontal bars on a
 * shared absolute S$ scale starting at 0, so the absolute gap is
 * visible — unlike the single-ratio ResultsBar in the Current Freedom
 * Status section, which shows the same figures as a percentage.
 * The exact values are written out as text next to each bar, so no
 * information is tooltip-only; hovering or tapping a bar shows its
 * exact value.
 * Colours come from the brand tokens via CSS variables, never
 * hard-coded hex. No animation.
 */

function formatCompact(value: number): string {
  if (value >= 1_000_000) return `S$${(value / 1_000_000).toFixed(1)}m`;
  if (value >= 1_000) return `S$${Math.round(value / 1_000)}k`;
  return `S$${Math.round(value)}`;
}

function formatFull(value: number): string {
  return `S$${Math.round(value).toLocaleString("en-SG")}`;
}

export default function CapitalProgressChart({
  accessibleAssets,
  freedomNumber,
  freedomRatio,
}: {
  accessibleAssets: number | null;
  freedomNumber: number | null;
  /** accessibleAssets / freedomNumber, or null. */
  freedomRatio: number | null;
}) {
  const [hovered, setHovered] = useState<"assets" | "number" | null>(null);

  if (accessibleAssets === null || freedomNumber === null) {
    return (
      <div>
        <p className="font-bold text-navy">Not calculable yet</p>
        <p className="mt-1 text-sm text-slate">
          Add your assets on the Your assets screen and your retirement spending on the Confirm screen
          to draw this chart.
        </p>
      </div>
    );
  }

  const W = 640;
  const H = 118;
  const labelW = 150;
  const barMax = W - labelW - 90;
  const max = Math.max(accessibleAssets, freedomNumber) * 1.06 || 1;
  const barWidth = (value: number) => (value / max) * barMax;
  const x = (value: number) => labelW + barWidth(value);

  const covered =
    freedomRatio !== null
      ? freedomRatio >= 1
      : accessibleAssets >= freedomNumber;
  const gap = freedomNumber - accessibleAssets;

  const hoveredValue = hovered === "assets" ? accessibleAssets : freedomNumber;
  const hoveredLabel =
    hovered === "assets" ? "Accessible investable assets" : "Freedom Number";

  return (
    <div className="relative">
      <p className="text-sm text-slate">
        {covered
          ? "Covered — your accessible assets exceed your Freedom Number."
          : `${formatFull(gap)} to go.`}
      </p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Bar chart comparing accessible investable assets of ${formatFull(accessibleAssets)} with your Freedom Number of ${formatFull(freedomNumber)}`}
        className="chart-svg mt-3 h-auto w-full"
      >
        {/* Baseline + scale labels */}
        <line
          x1={labelW}
          x2={W - 90}
          y1={H - 18}
          y2={H - 18}
          stroke="var(--color-sage)"
          strokeWidth="1"
        />
        <text x={labelW} y={H - 4} fontSize="11" fill="var(--color-slate)">
          S$0
        </text>
        <text
          x={W - 90}
          y={H - 4}
          textAnchor="end"
          fontSize="11"
          fill="var(--color-slate)"
        >
          {formatCompact(max)}
        </text>
        {/* Assets row */}
        <g
          onPointerEnter={() => setHovered("assets")}
          onPointerLeave={() => setHovered(null)}
          onPointerDown={() => setHovered("assets")}
        >
          <text
            x={labelW - 10}
            y={34}
            textAnchor="end"
            fontSize="12"
            fontWeight="700"
            fill="var(--color-navy)"
          >
            Accessible assets
          </text>
          <rect
            x={labelW}
            y={18}
            width={Math.max(barWidth(accessibleAssets), 2)}
            height="22"
            rx="4"
            fill="var(--color-emerald)"
          />
          <text
            x={x(accessibleAssets) + 8}
            y={34}
            fontSize="12"
            fontWeight="700"
            fill="var(--color-navy)"
          >
            {formatCompact(accessibleAssets)}
          </text>
        </g>
        {/* Freedom Number row */}
        <g
          onPointerEnter={() => setHovered("number")}
          onPointerLeave={() => setHovered(null)}
          onPointerDown={() => setHovered("number")}
        >
          <text
            x={labelW - 10}
            y={80}
            textAnchor="end"
            fontSize="12"
            fontWeight="700"
            fill="var(--color-navy)"
          >
            Freedom Number
          </text>
          <rect
            x={labelW}
            y={64}
            width={Math.max(barWidth(freedomNumber), 2)}
            height="22"
            rx="4"
            fill="var(--color-gold)"
          />
          <text
            x={x(freedomNumber) + 8}
            y={80}
            fontSize="12"
            fontWeight="700"
            fill="var(--color-navy)"
          >
            {formatCompact(freedomNumber)}
          </text>
        </g>
      </svg>
      {/* Tooltip — exact value */}
      {hovered !== null && (
        <div
          role="tooltip"
          className="pointer-events-none absolute right-0 top-0 z-10 rounded-lg border border-sage bg-white px-3 py-2 text-xs shadow-card"
        >
          <span className="font-bold text-navy">{hoveredLabel}</span>
          <span className="text-slate"> · {formatFull(hoveredValue)}</span>
        </div>
      )}
    </div>
  );
}
