"use client";

/**
 * ResultInsightsB — shared results panels for the Group B
 * calculators (FIRE Planner, Passive Income, Freedom Number
 * Explorer, Net Worth): a computed top-lever verdict, live what-if
 * sliders and ranked next actions.
 *
 * Presentation only — all arithmetic lives in
 * lib/result-insights-b.ts, which re-runs each calculator's own
 * engine. No analytics is fired from here and no figures leave the
 * browser. Controls are native range inputs (keyboard accessible)
 * with a ≥44px hit area; figures use tabular numbers and reserved
 * minimum heights so live updates do not shift the layout.
 */
import Link from "next/link";
import type { ReactNode } from "react";

/** Verdict-first panel: the single biggest lever, in plain words. */
export function TopLeverPanel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-5 rounded-panel border border-emerald/30 bg-emerald/5 p-5 sm:p-6">
      <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
        Your biggest lever
      </p>
      <h3 className="mt-2 font-display text-xl font-extrabold leading-snug text-navy">
        {title}
      </h3>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-slate">
        {children}
      </div>
    </div>
  );
}

/**
 * One what-if slider. The label row and value stay on one line with
 * tabular numbers; the input itself is 44px tall for touch.
 */
export function WhatIfSlider({
  id,
  label,
  valueDisplay,
  min,
  max,
  step,
  value,
  onChange,
  hint,
}: {
  id: string;
  label: string;
  valueDisplay: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  hint?: string;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="flex min-h-11 items-center justify-between gap-3 font-display text-base font-bold text-navy"
      >
        <span>{label}</span>
        <span className="shrink-0 tabular-nums text-emerald-dark">
          {valueDisplay}
        </span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={valueDisplay}
        className="fire-slider h-11 w-full cursor-pointer"
      />
      {hint ? <p className="text-sm text-slate">{hint}</p> : null}
    </div>
  );
}

/**
 * What-if section shell: heading, live scenario headline (announced
 * politely), sliders and a reset that returns every delta to zero —
 * i.e. exactly the base result.
 */
export function WhatIfPanel({
  title = "Try a what-if",
  headlineLabel,
  headlineValue,
  headlineDetail,
  isModified,
  onReset,
  children,
}: {
  title?: string;
  headlineLabel: string;
  headlineValue: string;
  headlineDetail: string;
  isModified: boolean;
  onReset: () => void;
  children: ReactNode;
}) {
  return (
    <div className="mt-5 rounded-panel bg-white/70 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="font-display text-lg font-extrabold text-navy">
          {title}
        </h3>
        <button
          type="button"
          onClick={onReset}
          disabled={!isModified}
          className="inline-flex min-h-11 items-center rounded-full border border-sage px-4 font-display text-sm font-bold text-navy enabled:hover:border-emerald-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset what-if
        </button>
      </div>
      <div aria-live="polite" className="mt-3 min-h-[4.5rem]">
        <p className="text-xs font-bold uppercase tracking-wide text-slate">
          {headlineLabel}
        </p>
        <p className="mt-1 font-display text-3xl font-extrabold leading-none tabular-nums text-navy">
          {headlineValue}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-slate">
          {headlineDetail}
        </p>
      </div>
      <div className="mt-4 space-y-5">{children}</div>
      <p className="mt-4 text-xs leading-relaxed text-slate/80">
        What-ifs re-run the same calculation with changed inputs. They do
        not change your entries above, are not saved, and are illustrative
        estimates for education — not financial advice.
      </p>
    </div>
  );
}

export interface NextAction {
  title: string;
  detail: string;
  href: string;
  linkLabel: string;
}

/** Ranked next actions — at most three, each quantified. */
export function NextActions({ actions }: { actions: NextAction[] }) {
  return (
    <div className="mt-5">
      <h3 className="font-display text-lg font-extrabold text-navy">
        Your next steps, ranked
      </h3>
      <ol className="mt-3 space-y-3">
        {actions.slice(0, 3).map((action, index) => (
          <li
            key={action.title}
            className="flex gap-4 rounded-panel bg-white/70 p-5"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy font-display text-base font-extrabold tabular-nums text-ivory"
            >
              {index + 1}
            </span>
            <div className="min-w-0">
              <p className="font-display text-base font-bold leading-snug text-navy">
                {action.title}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate">
                {action.detail}
              </p>
              <Link
                href={action.href}
                className="mt-1 inline-flex min-h-11 items-center font-display text-sm font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
              >
                {action.linkLabel}
              </Link>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
