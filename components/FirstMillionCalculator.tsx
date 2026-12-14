"use client";

import { useEffect, useMemo, useState } from "react";
import { firstMillionOutcome } from "@/lib/first-million-calculator";
import { MAX_MONEY_INPUT } from "@/lib/money-limits";
import { NextActions, TopLeverCard } from "@/components/ResultInsightsC";

/**
 * FirstMillionCalculator — embedded in "How Singaporeans Make
 * Their First S$1 Million".
 *
 * Four inputs, verdict first: years to S$1m, the age it lands,
 * and who does the work (contributions vs growth). The return
 * slider is an illustrative assumption, labelled not guaranteed
 * wherever it appears. Inputs never leave the device: no
 * analytics, no storage.
 */

export interface FirstMillionPreset {
  label: string;
  monthly: number;
  /** Full article-example presets also set age/start/growth. */
  age?: number;
  startingAmount?: number;
  returnPct?: number;
}

export const PRESETS: FirstMillionPreset[] = [
  {
    // Reproduces the article table exactly: age 30, from S$0,
    // S$1,575/mo at 5% example growth -> 25.9 years, age ~56.
    label:
      "Article example: age 30, from S$0, median pay save 30% (S$1,575/mo, 5% growth)",
    monthly: 1575,
    age: 30,
    startingAmount: 0,
    returnPct: 5,
  },
  { label: "S$2,000/mo", monthly: 2000 },
  { label: "S$3,000/mo", monthly: 3000 },
  { label: "S$5,000/mo", monthly: 5000 },
];

const DEFAULTS = { age: 32, startingAmount: 20000, monthly: 3000, returnPct: 5 };

function fmtSGD(value: number): string {
  if (!Number.isFinite(value)) return "S$0";
  const sign = value < 0 ? "−" : "";
  return `${sign}S$${Math.abs(Math.round(value)).toLocaleString("en-SG")}`;
}

/** Horizons past this are shown in plain capped words, never as an exact absurd figure. */
export const FIRST_MILLION_HORIZON_CAP_YEARS = 60;

export function fmtYears(years: number): string {
  if (!Number.isFinite(years) || years > FIRST_MILLION_HORIZON_CAP_YEARS) {
    return "more than 60 years";
  }
  if (years < 1) {
    const months = years * 12;
    if (months < 1) return "less than a month";
    const rounded = Math.round(months);
    return `about ${rounded} ${rounded === 1 ? "month" : "months"}`;
  }
  return `${years.toFixed(1)} years`;
}

/** Lever duration in the same capped plain words as the headline. */
export function fmtLeverYearsEarlier(years: number): string {
  if (!Number.isFinite(years) || years > FIRST_MILLION_HORIZON_CAP_YEARS) {
    return "more than 60 years";
  }
  return `${years.toFixed(1)} years`;
}

/**
 * Arrival calendar year from the current year (not a hardcoded
 * article year). Null past the horizon cap, where an exact year
 * would be absurd.
 */
export function firstMillionArrivalYear(
  years: number | null,
  currentYear: number,
): number | null {
  if (years === null || !Number.isFinite(years)) return null;
  if (years > FIRST_MILLION_HORIZON_CAP_YEARS) return null;
  return currentYear + Math.round(years);
}

/**
 * Why S$1m is never reached, stated from the actual inputs.
 * The engine returns no date only when nothing is being added
 * and nothing (or nothing growing) is already there.
 */
export function firstMillionNeverCopy(inputs: {
  startingAmount: number;
  monthly: number;
  returnPct: number;
}): string {
  const { startingAmount, monthly, returnPct } = inputs;
  if (monthly <= 0 && startingAmount > 0 && returnPct <= 0) {
    return `You have ${fmtSGD(startingAmount)} invested, but you save S$0 each month and growth is 0%, so it stays at ${fmtSGD(startingAmount)} and never reaches S$1 million. Move the monthly saving slider, or choose an example growth rate above 0%. Saving is what starts the clock.`;
  }
  if (monthly <= 0 && startingAmount <= 0 && returnPct > 0) {
    return `You save S$0 each month and have nothing invested yet, so even example growth of ${returnPct.toFixed(1)}% a year has nothing to grow — your money will never reach S$1 million. Move the monthly saving slider. Saving is what starts the clock.`;
  }
  if (monthly <= 0 && startingAmount <= 0) {
    return "You save S$0 each month, have nothing invested yet, and growth is also 0%. So your money will never reach S$1 million. Move the monthly saving slider. Saving is what starts the clock.";
  }
  return `On these numbers — ${fmtSGD(startingAmount)} invested, ${fmtSGD(monthly)} saved each month, ${returnPct.toFixed(1)}% example growth — S$1 million is never reached. Move the monthly saving slider. Saving is what starts the clock.`;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function SliderField({
  id,
  label,
  hint,
  value,
  min,
  max,
  inputMax,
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
  /** Number-box cap; defaults to the slider max. Money fields pass the S$1bn sanity cap so typing is never the limit. */
  inputMax?: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}) {
  const numberMax = inputMax ?? max;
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
      <div className="mt-2 flex items-center gap-3">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value), min, max))}
          aria-label={label}
          className="fire-slider min-w-0 flex-1"
        />
        <input
          type="number"
          inputMode="decimal"
          min={min}
          max={numberMax}
          step={step}
          value={value}
          onChange={(e) =>
            onChange(clamp(Number(e.target.value), min, numberMax))
          }
          aria-label={`${label} (number)`}
          className="h-11 w-32 shrink-0 rounded-lg border border-sage bg-white px-2 py-2 text-center text-base text-navy tabular-nums focus:border-emerald-dark focus:outline-none"
        />
      </div>
    </div>
  );
}

export default function FirstMillionCalculator() {
  const [age, setAge] = useState(DEFAULTS.age);
  const [startingAmount, setStartingAmount] = useState(DEFAULTS.startingAmount);
  const [monthly, setMonthly] = useState(DEFAULTS.monthly);
  const [returnPct, setReturnPct] = useState(DEFAULTS.returnPct);

  const result = useMemo(
    () =>
      firstMillionOutcome({
        age,
        startingAmount,
        monthlyInvesting: monthly,
        annualReturn: returnPct / 100,
      }),
    [age, startingAmount, monthly, returnPct],
  );

  const contributionShare = Math.round((result.contributions / 1_000_000) * 100);
  const growthShare = 100 - contributionShare;
  const [currentYear, setCurrentYear] = useState<number | null>(null);
  useEffect(() => { setCurrentYear(new Date().getFullYear()); }, []);
  const arrivalYear = currentYear === null ? null : firstMillionArrivalYear(result.years, currentYear);
  const pastHorizonCap =
    result.years !== null && result.years > FIRST_MILLION_HORIZON_CAP_YEARS;

  return (
    <section
      id="first-million-calculator"
      aria-label="First million calculator"
      className="my-10 scroll-mt-24 border-y border-sage/80 py-8"
    >
      <h3 className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        When will you reach S$1 million you can spend?
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        This is an example, not a promise. You choose the growth
        rate. Real growth is not promised. Your numbers stay on
        your device. This is for learning only.
      </p>

      <div
        className="mt-5 flex flex-wrap gap-2"
        role="group"
        aria-label="Monthly investing preset"
      >
        {PRESETS.map((preset) => {
          const pressed =
            monthly === preset.monthly &&
            (preset.age === undefined || age === preset.age) &&
            (preset.startingAmount === undefined ||
              startingAmount === preset.startingAmount) &&
            (preset.returnPct === undefined || returnPct === preset.returnPct);
          return (
          <button
            key={preset.label}
            type="button"
            onClick={() => {
              setMonthly(preset.monthly);
              if (preset.age !== undefined) setAge(preset.age);
              if (preset.startingAmount !== undefined)
                setStartingAmount(preset.startingAmount);
              if (preset.returnPct !== undefined)
                setReturnPct(preset.returnPct);
            }}
            aria-pressed={pressed}
            className={`min-h-11 rounded-full border px-4 py-2.5 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
              pressed
                ? "border-navy bg-navy text-ivory"
                : "border-sage bg-white text-navy hover:border-emerald-dark hover:text-emerald-dark"
            }`}
          >
            {preset.label}
          </button>
          );
        })}
        <button
          type="button"
          onClick={() => {
            setAge(DEFAULTS.age);
            setStartingAmount(DEFAULTS.startingAmount);
            setMonthly(DEFAULTS.monthly);
            setReturnPct(DEFAULTS.returnPct);
          }}
          className="min-h-11 rounded-full border border-sage bg-white px-4 py-2.5 text-sm font-bold text-navy hover:border-emerald-dark hover:text-emerald-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          Reset
        </button>
      </div>

      <div className="mt-6 space-y-5">
        <SliderField
          id="fm-age"
          label="Your age today"
          value={age}
          min={18}
          max={65}
          step={1}
          display={`${age}`}
          onChange={setAge}
        />
        <SliderField
          id="fm-start"
          label="Money already invested (not CPF, not your home)"
          value={startingAmount}
          min={0}
          max={Math.max(500000, Math.ceil(startingAmount / 5000) * 5000)}
          inputMax={MAX_MONEY_INPUT}
          step={5000}
          display={fmtSGD(startingAmount)}
          onChange={setStartingAmount}
        />
        <SliderField
          id="fm-monthly"
          label="Money you save and invest each month"
          hint="Money left after home loan, children and parents. It must still be there after you upgrade your home."
          value={monthly}
          min={0}
          max={Math.max(10000, Math.ceil(monthly / 1000) * 1000)}
          inputMax={MAX_MONEY_INPUT}
          step={100}
          display={`${fmtSGD(monthly)}/mo`}
          onChange={setMonthly}
        />
        <SliderField
          id="fm-return"
          label="Growth each year — example only, not promised"
          hint="You can control how much you save. You cannot control growth."
          value={returnPct}
          min={0}
          max={8}
          step={0.5}
          display={`${returnPct.toFixed(1)}%`}
          onChange={setReturnPct}
        />
      </div>

      <div
        className="not-prose mt-6 rounded-panel bg-navy p-5 text-ivory"
        aria-label="Your first million result"
        aria-live="polite"
      >
        {result.alreadyThere ? (
          <>
            <p className="text-sm font-bold uppercase tracking-wide text-gold">
              You are already there
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold tabular-nums">
              S$1,000,000+
            </p>
            <p className="mt-2 leading-relaxed text-ivory/85">
              With these numbers, you already have S$1 million you
              can spend. Now ask a better question: is it enough
              for the life you want each month? That is your
              Freedom Number.
            </p>
          </>
        ) : result.years === null ? (
          <>
            <p className="text-sm font-bold uppercase tracking-wide text-gold">
              Not yet
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold tabular-nums">
              No date yet
            </p>
            <p className="mt-2 leading-relaxed text-ivory/85">
              {firstMillionNeverCopy({ startingAmount, monthly, returnPct })}
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-bold uppercase tracking-wide text-gold">
              You reach S$1 million you can spend in
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold tabular-nums">
              {fmtYears(result.years)}
            </p>
            <p className="mt-1 text-ivory/85 tabular-nums">
              {pastHorizonCap ? (
                <>
                  That is more than 60 years from now — too far out
                  for an exact age or year to mean anything. Saving
                  more each month is what brings it into reach.
                </>
              ) : (
                <>
                  Age {Math.round(result.ageAtMillion ?? age)}
                  {arrivalYear !== null && <> · around {arrivalYear}</>}.
                </>
              )}{" "}
              Using example growth of {returnPct.toFixed(1)}% a year.
              This is not promised. Tax and fees are not counted.
            </p>
            <div
              className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-ivory/20"
              role="img"
              aria-label={`Of the S$1 million, ${contributionShare}% is money you put in and ${growthShare}% is example growth`}
            >
              <div
                className="h-full bg-gold"
                style={{ width: `${contributionShare}%` }}
              />
              <div
                className="h-full bg-emerald"
                style={{ width: `${growthShare}%` }}
              />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ivory/85 tabular-nums">
              You put in {fmtSGD(result.contributions)} (
              {contributionShare}%). Example growth adds{" "}
              {fmtSGD(result.growth)} ({growthShare}%). At first,
              you do almost all the work. Growth helps more near
              the end.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ivory/75 tabular-nums">
              Along the way:{" "}
              {result.milestones
                .map((m) =>
                  m.years === null
                    ? `${fmtSGD(m.amount)} — not yet`
                    : `${fmtSGD(m.amount)} in ${fmtYears(m.years)}`,
                )
                .join(" · ")}
              .
            </p>
          </>
        )}
      </div>

      {result.leverYearsEarlier !== null && result.leverYearsEarlier > 0.05 && (
        <TopLeverCard
          title={`Save S$500 more each month — reach it ${result.leverYearsEarlier > FIRST_MILLION_HORIZON_CAP_YEARS ? "more than 60 years" : `about ${fmtLeverYearsEarlier(result.leverYearsEarlier)}`} sooner`}
        >
          <p>
            With your numbers, saving more helps most. Save S$500
            more each month, and you reach S$1 million{" "}
            {result.leverYearsEarlier > FIRST_MILLION_HORIZON_CAP_YEARS
              ? "more than 60 years"
              : `about ${fmtLeverYearsEarlier(result.leverYearsEarlier)}`}{" "}
            sooner. This
            uses the same example growth of {returnPct.toFixed(1)}%
            a year. It is not promised. Think of it this way:
            invest your bonus. Do not spend it. Or wait before you
            upgrade your home.
          </p>
        </TopLeverCard>
      )}

      <NextActions
        actions={[
          {
            title: "Check if S$1 million is enough for you",
            detail:
              "Take out 4% a year from S$1 million, and you get about S$3,333 a month. This is an example, not a promise. Your Freedom Number starts with your monthly cost. It does not start with a round number.",
            href: "/tools/freedom-calculator",
            linkLabel: "Take the Full Freedom Score",
          },
          {
            title: "Give each pot of money a job",
            detail:
              "First, keep cash for emergencies. Next, let CPF form your base. Then invest the money left over each month. That is the money in this calculator.",
            href: "/articles/multi-asset-portfolio-construction",
            linkLabel: "How to build your portfolio",
          },
          {
            title: "Use CPF and SRS in the right order",
            detail:
              "CPF top-ups and SRS help only if you pay tax. First, make sure you have money left over each month. Then use these tax tools.",
            href: "/articles/srs-singapore-2026",
            linkLabel: "SRS in Singapore",
          },
        ]}
      />
    </section>
  );
}
