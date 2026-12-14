"use client";

import { useMemo, useState } from "react";
import { wealthLadderOutcome } from "@/lib/wealth-ladder-calculator";
import { MAX_MONEY_INPUT } from "@/lib/money-limits";
import { NextActions, TopLeverCard } from "@/components/ResultInsightsC";

/**
 * WealthLadderCalculator — embedded in "How to Become Rich
 * and Richer in Singapore in 2027".
 *
 * Four inputs, three rungs: years (and age) to S$1m, S$3m
 * and S$5m of portfolio outside the home, with the example
 * monthly income each rung pays at 3.5% withdrawal. The
 * growth slider is an illustrative assumption, labelled not
 * guaranteed wherever it appears. Inputs never leave the
 * device: no analytics, no storage.
 */

export interface WealthLadderPreset {
  label: string;
  monthly: number;
  /** Full article-example presets also set age/start/growth. */
  age?: number;
  startingAmount?: number;
  returnPct?: number;
}

export const PRESETS: WealthLadderPreset[] = [
  {
    // Reproduces the article exactly: from S$0, S$3,000/mo at
    // 5% example growth -> S$1m in about 17.5 years, S$3m in
    // about 32.9, S$5m in about 41.5.
    label: "Article example: from S$0, S$3,000/mo, 5% growth",
    monthly: 3000,
    age: 35,
    startingAmount: 0,
    returnPct: 5,
  },
  { label: "S$2,000/mo", monthly: 2000 },
  { label: "S$5,000/mo", monthly: 5000 },
  { label: "S$8,000/mo", monthly: 8000 },
];

const DEFAULTS = { age: 35, startingAmount: 100000, monthly: 3000, returnPct: 5 };

function fmtSGD(value: number): string {
  if (!Number.isFinite(value)) return "S$0";
  const sign = value < 0 ? "−" : "";
  return `${sign}S$${Math.abs(Math.round(value)).toLocaleString("en-SG")}`;
}

/** Horizons past this are shown in plain capped words, never as an exact absurd figure. */
export const WEALTH_LADDER_HORIZON_CAP_YEARS = 60;

export function fmtLadderYears(years: number): string {
  if (!Number.isFinite(years) || years > WEALTH_LADDER_HORIZON_CAP_YEARS) {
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

export default function WealthLadderCalculator() {
  const [age, setAge] = useState(DEFAULTS.age);
  const [startingAmount, setStartingAmount] = useState(DEFAULTS.startingAmount);
  const [monthly, setMonthly] = useState(DEFAULTS.monthly);
  const [returnPct, setReturnPct] = useState(DEFAULTS.returnPct);

  const result = useMemo(
    () =>
      wealthLadderOutcome({
        age,
        startingAmount,
        monthlyInvesting: monthly,
        annualReturn: returnPct / 100,
      }),
    [age, startingAmount, monthly, returnPct],
  );

  return (
    <section
      id="wealth-ladder-calculator"
      aria-label="Wealth ladder calculator"
      className="my-10 scroll-mt-24 border-y border-sage/80 py-8"
    >
      <h3 className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        How long to each rung — rich, richer, richest?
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
          id="wl-age"
          label="Your age today"
          value={age}
          min={18}
          max={65}
          step={1}
          display={`${age}`}
          onChange={setAge}
        />
        <SliderField
          id="wl-start"
          label="Portfolio already invested (not CPF, not your home)"
          value={startingAmount}
          min={0}
          max={Math.max(1000000, Math.ceil(startingAmount / 10000) * 10000)}
          inputMax={MAX_MONEY_INPUT}
          step={10000}
          display={fmtSGD(startingAmount)}
          onChange={setStartingAmount}
        />
        <SliderField
          id="wl-monthly"
          label="Money you save and invest each month"
          hint="The gap between income and spending. This is the engine of the first rung."
          value={monthly}
          min={0}
          max={Math.max(15000, Math.ceil(monthly / 1000) * 1000)}
          inputMax={MAX_MONEY_INPUT}
          step={100}
          display={`${fmtSGD(monthly)}/mo`}
          onChange={setMonthly}
        />
        <SliderField
          id="wl-return"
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
        aria-label="Your wealth ladder result"
        aria-live="polite"
      >
        <p className="text-sm font-bold uppercase tracking-wide text-gold">
          Your three builds
        </p>
        <ul className="mt-3 space-y-3">
          {result.rungs.map((rung) => (
            <li
              key={rung.label}
              className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ivory/15 pb-3 last:border-b-0 last:pb-0"
            >
              <span className="font-display text-lg font-extrabold">
                {rung.label} · {fmtSGD(rung.target)}
              </span>
              <span className="tabular-nums text-ivory/90">
                {rung.alreadyThere ? (
                  <>Already there</>
                ) : rung.years === null ? (
                  <>Not reached on these numbers</>
                ) : (
                  <>
                    {fmtLadderYears(rung.years)}
                    {rung.years <= WEALTH_LADDER_HORIZON_CAP_YEARS &&
                      rung.ageAtRung !== null && (
                        <> · around age {Math.round(rung.ageAtRung)}</>
                      )}
                  </>
                )}
              </span>
              <span className="w-full text-sm text-ivory/75 tabular-nums">
                Pays about {fmtSGD(rung.monthlyIncome)}/mo at an example
                3.5% withdrawal, before CPF LIFE.
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-ivory/75">
          Using example growth of {returnPct.toFixed(1)}% a year. This is
          not promised. Tax and fees are not counted. Notice each rung
          takes less time than the one before: first your savings rate
          does the work, then compounding, then the portfolio itself.
        </p>
      </div>

      {result.lever !== null && (
        <TopLeverCard
          title={`Save S$500 more each month — reach ${result.lever.label.toLowerCase()} about ${fmtLadderYears(result.lever.yearsEarlier)} sooner`}
        >
          <p>
            With your numbers, saving more helps most on the next rung.
            Save S$500 more each month and you reach the{" "}
            {result.lever.label.toLowerCase()} rung about{" "}
            {fmtLadderYears(result.lever.yearsEarlier)} sooner, at the
            same example growth of {returnPct.toFixed(1)}% a year. It is
            not promised. Bank pay rises and bonuses before lifestyle
            absorbs them — that habit is worth more than any stock tip.
          </p>
        </TopLeverCard>
      )}

      <NextActions
        actions={[
          {
            title: "See which build you are in",
            detail:
              "The Full Freedom Score reads your savings, spending and income together and shows the gap to your next rung — free, and in plain words.",
            href: "/tools/freedom-calculator",
            linkLabel: "Take the Full Freedom Score",
          },
          {
            title: "Build income that does not depend on showing up",
            detail:
              "Passive income starts as a trickle at the first rung and becomes a second salary's younger sibling at the second. See what yours could pay.",
            href: "/tools/passive-income",
            linkLabel: "Try the Passive Income Calculator",
          },
          {
            title: "How much wealth does retirement actually take?",
            detail:
              "Before you chase a rung, check the number your life actually needs — CPF LIFE floor included.",
            href: "/articles/how-much-wealth-retire-singapore",
            linkLabel: "Read the retirement planning guide",
          },
        ]}
      />
    </section>
  );
}
