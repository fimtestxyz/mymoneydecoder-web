"use client";

import { useMemo, useState } from "react";
import {
  PASSIVE_INCOME_PRESETS,
  passiveIncomeOutcome,
} from "@/lib/passive-income-target-calculator";
import { MAX_MONEY_INPUT } from "@/lib/money-limits";
import { NextActions, TopLeverCard } from "@/components/ResultInsightsC";

/**
 * PassiveIncomeTargetCalculator — embedded in "Ways to Make
 * Passive Income in Singapore in 2027".
 *
 * Target monthly income + a chosen yield -> capital needed,
 * income per S$100,000, and what today's capital already
 * pays. Presets are the article's Dec 2026 example yields
 * (SSB, STI ETF, blended, S-REIT ETF), labelled not
 * guaranteed wherever they appear. Inputs never leave the
 * device: no analytics, no storage.
 */

const DEFAULTS = { targetMonthly: 1000, yieldPct: 4, currentCapital: 100000 };

function fmtSGD(value: number): string {
  if (!Number.isFinite(value)) return "S$0";
  const sign = value < 0 ? "−" : "";
  return `${sign}S$${Math.abs(Math.round(value)).toLocaleString("en-SG")}`;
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

export default function PassiveIncomeTargetCalculator() {
  const [targetMonthly, setTargetMonthly] = useState(DEFAULTS.targetMonthly);
  const [yieldPct, setYieldPct] = useState(DEFAULTS.yieldPct);
  const [currentCapital, setCurrentCapital] = useState(DEFAULTS.currentCapital);

  const result = useMemo(
    () =>
      passiveIncomeOutcome({
        targetMonthlyIncome: targetMonthly,
        yieldRate: yieldPct / 100,
        currentCapital,
      }),
    [targetMonthly, yieldPct, currentCapital],
  );

  return (
    <section
      id="passive-income-target-calculator"
      aria-label="Passive income target calculator"
      className="my-10 scroll-mt-24 border-y border-sage/80 py-8"
    >
      <h3 className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        How much capital pays your target income?
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        This is an example, not a promise. You choose the yield.
        Dividends and distributions can be cut. Your numbers stay
        on your device. This is for learning only.
      </p>

      <div
        className="mt-5 flex flex-wrap gap-2"
        role="group"
        aria-label="Yield preset"
      >
        {PASSIVE_INCOME_PRESETS.map((preset) => {
          const pressed = yieldPct === preset.yieldPct;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => setYieldPct(preset.yieldPct)}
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
            setTargetMonthly(DEFAULTS.targetMonthly);
            setYieldPct(DEFAULTS.yieldPct);
            setCurrentCapital(DEFAULTS.currentCapital);
          }}
          className="min-h-11 rounded-full border border-sage bg-white px-4 py-2.5 text-sm font-bold text-navy hover:border-emerald-dark hover:text-emerald-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          Reset
        </button>
      </div>

      <div className="mt-6 space-y-5">
        <SliderField
          id="pi-target"
          label="Monthly income you want"
          value={targetMonthly}
          min={100}
          max={Math.max(10000, Math.ceil(targetMonthly / 100) * 100)}
          inputMax={MAX_MONEY_INPUT}
          step={100}
          display={`${fmtSGD(targetMonthly)}/mo`}
          onChange={setTargetMonthly}
        />
        <SliderField
          id="pi-yield"
          label="Yield each year — example only, not promised"
          hint="Higher yield, smaller capital — and usually higher risk. Yields move with prices."
          value={yieldPct}
          min={0.5}
          max={8}
          step={0.1}
          display={`${yieldPct.toFixed(1)}%`}
          onChange={setYieldPct}
        />
        <SliderField
          id="pi-capital"
          label="Capital you already have for income"
          hint="Outside your home. CPF LIFE comes on top from 65."
          value={currentCapital}
          min={0}
          max={Math.max(1000000, Math.ceil(currentCapital / 10000) * 10000)}
          inputMax={MAX_MONEY_INPUT}
          step={10000}
          display={fmtSGD(currentCapital)}
          onChange={setCurrentCapital}
        />
      </div>

      <div
        className="not-prose mt-6 rounded-panel bg-navy p-5 text-ivory"
        aria-label="Your passive income result"
        aria-live="polite"
      >
        <p className="text-sm font-bold uppercase tracking-wide text-gold">
          Your income maths
        </p>
        <ul className="mt-3 space-y-3">
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ivory/15 pb-3">
            <span className="font-display text-lg font-extrabold">
              Capital for {fmtSGD(targetMonthly)}/mo
            </span>
            <span className="tabular-nums text-ivory/90">
              {result.capitalNeeded === null
                ? "Pick a yield above 0%"
                : `about ${fmtSGD(result.capitalNeeded)}`}
            </span>
            <span className="w-full text-sm text-ivory/75 tabular-nums">
              At an example yield of {yieldPct.toFixed(1)}% a year,
              before tax and fees. Not promised.
            </span>
          </li>
          <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ivory/15 pb-3">
            <span className="font-display text-lg font-extrabold">
              Each S$100,000 pays
            </span>
            <span className="tabular-nums text-ivory/90">
              about {fmtSGD(result.incomePer100k)}/mo
            </span>
            <span className="w-full text-sm text-ivory/75 tabular-nums">
              Your {fmtSGD(currentCapital)} already pays about{" "}
              {fmtSGD(result.currentMonthlyIncome)}/mo at this yield
              {result.capitalGap !== null && result.capitalGap > 0 && (
                <> — about {fmtSGD(result.capitalGap)} of capital still to build</>
              )}
              .
            </span>
          </li>
          {result.capitalAtYieldMinusOne !== null && (
            <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="font-display text-lg font-extrabold">
                If the yield falls 1 point
              </span>
              <span className="tabular-nums text-ivory/90">
                about {fmtSGD(result.capitalAtYieldMinusOne)}
              </span>
              <span className="w-full text-sm text-ivory/75">
                The same income needs this much capital at{" "}
                {(yieldPct - 1).toFixed(1)}%. That gap is the risk a
                high headline yield hides.
              </span>
            </li>
          )}
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-ivory/75">
          Income is only half the job: capital that pays 6% while
          shrinking 4% a year is a slow refund of your own money.
          Judge total return, not yield alone.
        </p>
      </div>

      <TopLeverCard title="The safest raise is a smaller target">
        <p>
          Every S$100/mo you no longer need is S$30,000 of capital
          you no longer have to build at a 4% example yield. Trimming
          the target and building the capital are the same lever,
          pulled from opposite ends — and only one of them depends
          on markets.
        </p>
      </TopLeverCard>

      <NextActions
        actions={[
          {
            title: "Model your full passive income picture",
            detail:
              "Dividends, interest, rent and CPF LIFE together, with your own assumptions — free, and in plain words.",
            href: "/tools/passive-income",
            linkLabel: "Try the Passive Income Calculator",
          },
          {
            title: "What is your Freedom Number?",
            detail:
              "Passive income is the monthly view. Your Freedom Number is the lump sum behind it, sized to the life you actually want.",
            href: "/tools/fire",
            linkLabel: "Try the Freedom Number calculator",
          },
          {
            title: "Income without a salary, honestly",
            detail:
              "The philosophy behind the maths: what financial independence feels like before the income fully replaces work.",
            href: "/articles/financially-independent-without-a-salary",
            linkLabel: "Read financially independent without a salary",
          },
        ]}
      />
    </section>
  );
}
