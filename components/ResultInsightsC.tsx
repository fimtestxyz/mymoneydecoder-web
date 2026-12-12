"use client";

/**
 * Shared Group C results furniture: top-lever card, what-if shell
 * with 44px steppers, and ranked next actions.
 *
 * Accessibility / layout rules (all Group C calculators):
 * - Every control is a native range input (keyboard: arrows, Home,
 *   End) flanked by −/+ stepper buttons, each at least 44×44px.
 * - Figures are tabular-nums and the scenario headline reserves a
 *   fixed min-height, so live updates never jump the layout.
 * - What-if state is local to the results panel, never sent
 *   anywhere, and fires no analytics — inputs stay on the device.
 */

import Link from "next/link";
import type { ReactNode } from "react";

export function TopLeverCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div
      className="not-prose mt-4 rounded-panel border border-gold bg-white p-5"
      aria-label="Biggest lever in your numbers"
    >
      <p className="text-sm font-bold uppercase tracking-wide text-emerald-dark">
        Biggest lever
      </p>
      <p className="mt-2 font-display text-xl font-extrabold leading-snug text-navy">
        {title}
      </p>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-slate">
        {children}
      </div>
    </div>
  );
}

export function WhatIfShell({
  title,
  intro,
  headline,
  headlineNote,
  resetLabel,
  onReset,
  children,
}: {
  title: string;
  intro: string;
  /** Scenario headline figure (tabular, fixed height). */
  headline: string;
  headlineNote: string;
  resetLabel: string;
  onReset: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="not-prose mt-4 rounded-panel border border-sage bg-ivory p-5"
      aria-label={title}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-dark">
            What if…?
          </p>
          <p className="mt-1 font-display text-lg font-extrabold text-navy">
            {title}
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-sage bg-white px-4 py-2.5 text-sm font-bold text-navy hover:border-emerald-dark hover:text-emerald-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          {resetLabel}
        </button>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-slate">{intro}</p>
      <div aria-live="polite">
        <p className="mt-4 min-h-10 font-display text-3xl font-extrabold leading-tight text-navy tabular-nums">
          {headline}
        </p>
        <p className="min-h-5 text-sm leading-relaxed text-slate tabular-nums">
          {headlineNote}
        </p>
      </div>
      <div className="mt-4 space-y-5">{children}</div>
    </div>
  );
}

export function WhatIfSlider({
  id,
  label,
  hint,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}) {
  const clamp = (v: number) =>
    Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min;
  // Round to the step's precision so 0.1-style steps never drift.
  const roundToStep = (v: number) => {
    const decimals = (String(step).split(".")[1] ?? "").length;
    return Number(v.toFixed(decimals));
  };
  const nudge = (dir: 1 | -1) =>
    onChange(clamp(roundToStep(value + dir * step)));

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-bold leading-tight text-navy">
          {label}
        </label>
        <span className="shrink-0 text-sm font-bold text-navy tabular-nums">
          {display}
        </span>
      </div>
      {hint && <p className="mt-0.5 text-xs leading-relaxed text-slate">{hint}</p>}
      <div className="mt-1 flex min-h-11 items-center gap-2">
        <button
          type="button"
          onClick={() => nudge(-1)}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-sage bg-white text-lg font-bold text-navy hover:border-emerald-dark hover:text-emerald-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-40"
        >
          −
        </button>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          aria-label={label}
          className="fire-slider min-w-0 flex-1"
        />
        <button
          type="button"
          onClick={() => nudge(1)}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-sage bg-white text-lg font-bold text-navy hover:border-emerald-dark hover:text-emerald-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-40"
        >
          +
        </button>
      </div>
    </div>
  );
}

export interface NextAction {
  title: string;
  detail: string;
  href: string;
  linkLabel: string;
}

/** Ranked next actions — at most three, each quantified upstream. */
export function NextActions({ actions }: { actions: NextAction[] }) {
  const ranked = actions.slice(0, 3);
  if (ranked.length === 0) return null;
  return (
    <div className="not-prose mt-4" aria-label="Ranked next steps">
      <p className="text-sm font-bold uppercase tracking-wide text-emerald-dark">
        Next steps, in order
      </p>
      <ol className="mt-3 space-y-3">
        {ranked.map((action, i) => (
          <li
            key={action.title}
            className="flex gap-3 rounded-panel border border-sage bg-white p-4"
          >
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy font-display text-sm font-extrabold text-ivory"
            >
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="font-bold leading-snug text-navy">{action.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate tabular-nums">
                {action.detail}
              </p>
              <Link
                href={action.href}
                className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-emerald-dark underline decoration-gold decoration-2 underline-offset-4 hover:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                {action.linkLabel} →
              </Link>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
