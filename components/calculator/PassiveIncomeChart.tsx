"use client";

import { useState } from "react";

/**
 * Passive income vs monthly expenses — pure SVG, no chart library.
 * Paired horizontal bars on a shared monthly S$ scale starting at 0.
 * The exact values are written out as text next to each bar, so no
 * information is tooltip-only; hovering or tapping a bar shows the
 * exact monthly value plus its annual equivalent.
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

function formatCoverage(ratio: number): string {
  return `${Math.round(ratio * 100)}%`;
}

export default function PassiveIncomeChart({
  monthlyPassiveIncome,
  monthlyExpenses,
  coverage,
  essentialCoverage,
}: {
  monthlyPassiveIncome: number | null;
  monthlyExpenses: number | null;
  /** Sustainable passive income ÷ annual retirement expenses. */
  coverage: number | null;
  /** Sustainable passive income ÷ annual essential expenses. */
  essentialCoverage: number | null;
}) {
  const [hovered, setHovered] = useState<"passive" | "expenses" | null>(null);

  if (
    monthlyPassiveIncome === null ||
    monthlyExpenses === null ||
    coverage === null
  ) {
    return (
      <div>
        <p className="font-bold text-navy">Not calculable yet</p>
        <p className="mt-1 text-sm text-slate">
          Add your passive income on the Money in screen and your
          retirement spending on the Confirm screen to draw this chart.
        </p>
      </div>
    );
  }

  const W = 640;
  const H = 118;
  const labelW = 150;
  const barMax = W - labelW - 90;
  const max = Math.max(monthlyPassiveIncome, monthlyExpenses) * 1.06 || 1;
  const barWidth = (value: number) => (value / max) * barMax;
  const x = (value: number) => labelW + barWidth(value);

  const hoveredValue =
    hovered === "passive" ? monthlyPassiveIncome : monthlyExpenses;
  const hoveredLabel =
    hovered === "passive"
      ? "Monthly passive income"
      : "Monthly retirement spending";

  return (
    <div className="relative">
      <p className="text-sm text-slate">
        Your sustainable passive income covers{" "}
        <span className="font-bold text-navy">
          {formatCoverage(coverage)}
        </span>{" "}
        of your monthly retirement spending.
      </p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Bar chart comparing monthly sustainable passive income of ${formatFull(monthlyPassiveIncome)} with monthly retirement spending of ${formatFull(monthlyExpenses)}`}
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
        {/* Passive income row */}
        <g
          onPointerEnter={() => setHovered("passive")}
          onPointerLeave={() => setHovered(null)}
          onPointerDown={() => setHovered("passive")}
        >
          <text
            x={labelW - 10}
            y={34}
            textAnchor="end"
            fontSize="12"
            fontWeight="700"
            fill="var(--color-navy)"
          >
            Passive income
          </text>
          <rect
            x={labelW}
            y={18}
            width={Math.max(barWidth(monthlyPassiveIncome), 2)}
            height="22"
            rx="4"
            fill="var(--color-emerald)"
          />
          <text
            x={x(monthlyPassiveIncome) + 8}
            y={34}
            fontSize="12"
            fontWeight="700"
            fill="var(--color-navy)"
          >
            {formatCompact(monthlyPassiveIncome)}/mo
          </text>
        </g>
        {/* Expenses row */}
        <g
          onPointerEnter={() => setHovered("expenses")}
          onPointerLeave={() => setHovered(null)}
          onPointerDown={() => setHovered("expenses")}
        >
          <text
            x={labelW - 10}
            y={80}
            textAnchor="end"
            fontSize="12"
            fontWeight="700"
            fill="var(--color-navy)"
          >
            Retirement spending
          </text>
          <rect
            x={labelW}
            y={64}
            width={Math.max(barWidth(monthlyExpenses), 2)}
            height="22"
            rx="4"
            fill="var(--color-navy)"
          />
          <text
            x={x(monthlyExpenses) + 8}
            y={80}
            fontSize="12"
            fontWeight="700"
            fill="var(--color-navy)"
          >
            {formatCompact(monthlyExpenses)}/mo
          </text>
        </g>
      </svg>
      {essentialCoverage !== null && (
        <p className="mt-1 text-sm text-slate">
          It covers {formatCoverage(essentialCoverage)} of your essential
          spending.
        </p>
      )}
      {/* Tooltip — exact monthly value plus its annual equivalent */}
      {hovered !== null && (
        <div
          role="tooltip"
          className="pointer-events-none absolute right-0 top-0 z-10 rounded-lg border border-sage bg-white px-3 py-2 text-xs shadow-card"
        >
          <span className="font-bold text-navy">{hoveredLabel}</span>
          <span className="text-slate">
            {" "}
            · {formatFull(hoveredValue)} a month (
            {formatFull(hoveredValue * 12)} a year)
          </span>
        </div>
      )}
    </div>
  );
}
