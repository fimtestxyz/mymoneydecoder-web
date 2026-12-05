"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  HERO_MINI_CALCULATOR_TYPE,
  HERO_MINI_CALCULATOR_VERSION,
  trackCalculatorStart,
  trackCalculatorView,
} from "@/lib/analytics";
import Link from "next/link";
import AnimatedNumber from "@/components/AnimatedNumber";
import MoneyInput from "@/components/MoneyInput";
import {
  calculateFreedom,
  type FreedomInputs,
} from "@/lib/freedom-calculator";

/**
 * Hero mini-calculator — the Freedom Score example card, made interactive.
 *
 * Visitors edit three inputs (monthly spending, current age, monthly
 * savings) and see an instant Freedom Score / Freedom Number / Freedom
 * Age snapshot, computed with the SAME calculateFreedom engine and the
 * SAME assumptions as the full 6-step wizard — never a simplified side
 * formula — so the preview and the full calculator can never disagree
 * for the same inputs. The monthly spending input is converted to
 * annual (x 12) at the engine boundary, so the engine still receives
 * annual spending exactly as before.
 *
 * First load shows the historic example figures exactly as before
 * (72 / S$1,500,000 / 48, "Example — S$5,000 monthly spending,
 * Traditional FIRE"). NOTE, verified 2026-11-29 by running the real
 * engine: those historic figures are the 25x FIRE-rule illustration,
 * NOT engine output — calculateFreedom on this exact example gives
 * score 36, S$1,513,711, age 53. The card therefore keeps showing the
 * example untouched until a visitor edits any input, at which point it
 * switches to live engine figures ("Your snapshot"). Do not "fix" the
 * example to match the engine without a product decision — the
 * first-load figures are the site's published example.
 */

// The published example figures (first load, untouched).
export const HERO_EXAMPLE = {
  score: 72,
  freedomNumber: 1_500_000,
  freedomAge: 48,
} as const;

// The three editable inputs and their defaults (the FIRE worked example).
export const HERO_MINI_DEFAULTS = {
  monthlySpending: 5_000,
  currentAge: 35,
  monthlySavings: 3_000,
} as const;

export const HERO_MINI_RANGES = {
  // Monthly spending has NO maximum: the typed input accepts any value
  // >= min (see `unboundedInput` below), and the range slider's max
  // extends as the value grows (see `dynamicMax` below). The `max`
  // here is only the slider's starting drag range (2,000–15,000) and
  // the unit by which that range extends (5,000 at a time, via
  // `dynamicMaxBase` on the field).
  monthlySpending: { min: 2_000, max: 15_000, step: 500 },
  currentAge: { min: 25, max: 54, step: 1 },
  // Monthly savings has NO maximum: the typed input accepts any value
  // >= min (see `unboundedInput` below), and the range slider's max
  // extends as the value grows (see `dynamicMax` below). The `max`
  // here is only the slider's starting drag range (0–10,000) and the
  // unit by which that range extends.
  monthlySavings: { min: 0, max: 10_000, step: 250 },
} as const;

// Fixed remainder of the hero example (FIRE worked example: S$500,000
// invested, no property, no debt, no passive income; returns / inflation
// / longevity as in config/freedom-assumptions.ts). Annual income is
// derived as spending + savings, so the annual investment is exactly
// the monthly savings x 12 — the same derivation the wizard uses.
export const HERO_MINI_FIXED = {
  targetFreedomAge: 55,
  annualPassiveIncome: 0,
  cash: 0,
  investments: 500_000,
  cpf: 0,
  inflation: 0.03,
  returnBefore: 0.06,
  returnDuring: 0.05,
  longevityAge: 90,
} as const;

/** Build the full engine inputs for a set of hero values. */
export function heroInputsFor(
  annualSpending: number,
  currentAge: number,
  monthlySavings: number,
): FreedomInputs {
  const annualInvestment = monthlySavings * 12;
  return {
    currentAge,
    targetFreedomAge: HERO_MINI_FIXED.targetFreedomAge,
    annualActiveIncome: annualSpending + annualInvestment,
    annualPassiveIncome: HERO_MINI_FIXED.annualPassiveIncome,
    annualCurrentSpending: annualSpending,
    annualDesiredSpending: annualSpending,
    essentialMonthlyExpenses: annualSpending / 12,
    cash: HERO_MINI_FIXED.cash,
    investments: HERO_MINI_FIXED.investments,
    cpf: HERO_MINI_FIXED.cpf,
    primaryResidenceValue: 0,
    investmentPropertyValue: 0,
    otherPropertyValue: 0,
    businessValue: 0,
    otherAssets: 0,
    mortgage: 0,
    otherLoans: 0,
    creditCardDebt: 0,
    otherLiabilities: 0,
    inflation: HERO_MINI_FIXED.inflation,
    returnBefore: HERO_MINI_FIXED.returnBefore,
    returnDuring: HERO_MINI_FIXED.returnDuring,
    longevityAge: HERO_MINI_FIXED.longevityAge,
    annualInvestment,
  };
}

export interface HeroSnapshot {
  score: number;
  freedomNumber: number;
  freedomAge: number | null;
}

/** Live snapshot for a set of hero values, straight from the engine. */
export function heroSnapshot(
  annualSpending: number,
  currentAge: number,
  monthlySavings: number,
): HeroSnapshot {
  const result = calculateFreedom(
    heroInputsFor(annualSpending, currentAge, monthlySavings),
  );
  return {
    score: result.score.total,
    freedomNumber: result.freedomNumber,
    freedomAge: result.projectedFreedomAge,
  };
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/**
 * Smallest multiple of `base` strictly greater than `value` (floor
 * `base` when value < base). Used so a range slider can be dragged
 * past its initial maximum with no fixed ceiling: when the value
 * reaches the current max, the range extends by one more `base`,
 * again and again.
 */
const nextMultipleAbove = (value: number, base: number): number =>
  (Math.floor(value / base) + 1) * base;

function HeroSliderField({
  id,
  label,
  value,
  min,
  max,
  step,
  onChange,
  unboundedInput,
  dynamicMax,
  dynamicMaxBase,
  onBlur,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  /**
   * When true, the typed value is passed through exactly as typed.
   * Bounds are NOT applied per keystroke — clamping here corrupts
   * fresh entry (the first digit outside the range snaps the display
   * back via the MoneyInput sync effect, and the remaining digits
   * append to it: typing 35 into age produced a display of 545, and
   * typing 25,000 into spending produced 20,005,000). The bounds are
   * enforced on blur (see `onBlur`) and at the engine boundary
   * instead. (For savings this also means no maximum; for age the
   * 25–54 range still applies, just deferred to blur.)
   */
  unboundedInput?: boolean;
  /**
   * Called when the typed field loses focus (after MoneyInput's own
   * blur formatting). Used to enforce the bounds once typing is
   * finished, e.g. spending snaps back up to 2,000 on blur and age
   * snaps back into 25–54.
   */
  onBlur?: () => void;
  /**
   * When true, the range slider's max is dynamic: the smallest
   * multiple of the extension base strictly greater than the current
   * value (never below `max`), so dragging to the end extends the
   * range by one more base instead of stopping. At values below
   * `max` the slider still runs [min, max], unchanged.
   */
  dynamicMax?: boolean;
  /**
   * The unit by which a dynamic slider max extends (defaults to
   * `max`). Spending extends by 5,000 so the range grows in
   * monthly-spending-sized steps rather than jumping by the full
   * initial 15,000 range.
   */
  dynamicMaxBase?: number;
}) {
  const sliderMax = dynamicMax
    ? Math.max(max, nextMultipleAbove(value, dynamicMaxBase ?? max))
    : max;
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={id}
          className="text-sm font-bold leading-tight text-navy"
        >
          {label}
        </label>
        <MoneyInput
          id={`${id}-input`}
          value={value}
          onChange={(v) =>
            onChange(unboundedInput ? v : clamp(v, min, max))
          }
          onBlur={onBlur}
          ariaLabel={label}
          className="relative w-32 shrink-0"
          inputClassName="w-full rounded-lg border border-sage bg-white px-3 py-1.5 pr-9 text-right text-base font-bold text-navy focus:border-emerald focus:outline-none"
        />
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={sliderMax}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="fire-slider mt-2 w-full"
      />
    </div>
  );
}

export default function HeroMiniCalculator() {
  const [monthlySpending, setMonthlySpending] = useState<number>(
    HERO_MINI_DEFAULTS.monthlySpending,
  );
  const [age, setAge] = useState<number>(HERO_MINI_DEFAULTS.currentAge);
  const [savings, setSavings] = useState<number>(
    HERO_MINI_DEFAULTS.monthlySavings,
  );
  const [touched, setTouched] = useState(false);
  const startedTracked = useRef(false);

  // Analytics: a view on mount, a start on the first edit (the
  // existing `touched` flag is the start signal). No step/complete
  // events — this is a live snapshot, not a wizard: there is no
  // result step to complete, and the numbers shown are the published
  // example until the visitor edits. No inputs are ever sent.
  useEffect(() => {
    trackCalculatorView({
      calculator_type: HERO_MINI_CALCULATOR_TYPE,
      calculator_version: HERO_MINI_CALCULATOR_VERSION,
    });
  }, []);
  useEffect(() => {
    if (!touched || startedTracked.current) return;
    startedTracked.current = true;
    trackCalculatorStart({
      calculator_type: HERO_MINI_CALCULATOR_TYPE,
      calculator_version: HERO_MINI_CALCULATOR_VERSION,
    });
  }, [touched]);

  // Monthly spending is converted to annual (x 12) at the engine
  // boundary, so the engine receives exactly the annual spending it
  // received before this change. The 2,000 minimum is enforced here
  // (a half-typed value below it is floored for the calculation) and
  // on blur — never per keystroke, which would corrupt fresh entry.
  // Age is clamped to 25–54 here too: a half-typed value outside the
  // range is floored/ceiled for the calculation — never per keystroke.
  const live = useMemo(
    () =>
      heroSnapshot(
        Math.max(monthlySpending, HERO_MINI_RANGES.monthlySpending.min) * 12,
        clamp(age, HERO_MINI_RANGES.currentAge.min, HERO_MINI_RANGES.currentAge.max),
        savings,
      ),
    [monthlySpending, age, savings],
  );
  // Until the visitor edits anything, show the published example —
  // first load is byte-for-byte the figures the site showed before.
  const shown: HeroSnapshot = touched
    ? live
    : {
        score: HERO_EXAMPLE.score,
        freedomNumber: HERO_EXAMPLE.freedomNumber,
        freedomAge: HERO_EXAMPLE.freedomAge,
      };

  // No maximum on monthly spending, and no per-keystroke floor either:
  // flooring here corrupts fresh keyboard entry (the first digit below
  // 2,000 snaps the display back to 2,000 and the remaining digits
  // append to it — typing 25,000 produced 20,005,000). The value is
  // stored exactly as typed; the 2,000 minimum is enforced on blur
  // and at the engine boundary (`live` above) instead.
  const changeSpending = (value: number) => {
    setMonthlySpending(value);
    setTouched(true);
  };
  // No per-keystroke clamp on age: clamping here corrupts fresh
  // keyboard entry (the first digit below 25 snaps the display back
  // to 25 and the remaining digits append to it — typing 35 produced
  // a display of 545). The value is stored exactly as typed; the
  // 25–54 range is enforced on blur and at the engine boundary
  // (`live` above) instead.
  const changeAge = (value: number) => {
    setAge(value);
    setTouched(true);
  };
  // No maximum on monthly savings — only the 0 floor applies.
  const changeSavings = (value: number) => {
    setSavings(Math.max(value, HERO_MINI_RANGES.monthlySavings.min));
    setTouched(true);
  };
  const resetToExample = () => {
    setMonthlySpending(HERO_MINI_DEFAULTS.monthlySpending);
    setAge(HERO_MINI_DEFAULTS.currentAge);
    setSavings(HERO_MINI_DEFAULTS.monthlySavings);
    setTouched(false);
  };

  return (
    <div className="mt-6 w-full rounded-2xl border border-sage bg-ivory px-6 py-5 text-navy shadow-xl">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald">
        {touched ? "Freedom Score · Your snapshot" : "Freedom Score · Example"}
      </p>
      <p className="mt-2 font-display text-4xl font-extrabold leading-none">
        <AnimatedNumber value={shown.score} className="animated-number" />
        <span className="text-xl text-slate">/100</span>
      </p>
      <p className="mt-3 text-sm leading-relaxed text-slate">
        Freedom Number{" "}
        <strong className="text-navy">
          <AnimatedNumber
            value={shown.freedomNumber}
            format="sgd"
            className="animated-number"
          />
        </strong>{" "}
        · Freedom Age{" "}
        <strong className="text-navy">
          {shown.freedomAge === null ? (
            "—"
          ) : (
            <AnimatedNumber
              value={shown.freedomAge}
              className="animated-number"
            />
          )}
        </strong>
      </p>
      <div className="mt-4 space-y-4 border-t border-sage pt-4">
        <HeroSliderField
          id="hero-spending"
          label="Monthly spending (S$/mo)"
          value={monthlySpending}
          min={HERO_MINI_RANGES.monthlySpending.min}
          max={HERO_MINI_RANGES.monthlySpending.max}
          step={HERO_MINI_RANGES.monthlySpending.step}
          onChange={changeSpending}
          unboundedInput
          dynamicMax
          dynamicMaxBase={5_000}
          onBlur={() =>
            setMonthlySpending((v) =>
              Math.max(v, HERO_MINI_RANGES.monthlySpending.min),
            )
          }
        />
        <HeroSliderField
          id="hero-age"
          label="Current age"
          value={age}
          min={HERO_MINI_RANGES.currentAge.min}
          max={HERO_MINI_RANGES.currentAge.max}
          step={HERO_MINI_RANGES.currentAge.step}
          onChange={changeAge}
          // Typed age passes through exactly as typed (see
          // `unboundedInput`); the 25–54 range is enforced on blur.
          unboundedInput
          onBlur={() =>
            setAge((v) =>
              clamp(v, HERO_MINI_RANGES.currentAge.min, HERO_MINI_RANGES.currentAge.max),
            )
          }
        />
        <HeroSliderField
          id="hero-savings"
          label="Monthly savings (S$/mo)"
          value={savings}
          min={HERO_MINI_RANGES.monthlySavings.min}
          max={HERO_MINI_RANGES.monthlySavings.max}
          step={HERO_MINI_RANGES.monthlySavings.step}
          onChange={changeSavings}
          unboundedInput
          dynamicMax
        />
      </div>
      <p className="mt-4 text-xs leading-relaxed text-slate/80">
        {touched
          ? "Illustrative — based on your numbers above. The full calculator adds assets, income and assumptions."
          : "Example — S$5,000 monthly spending, Traditional FIRE."}
      </p>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <Link
          href="/tools/freedom-calculator"
          className="text-sm font-semibold text-emerald hover:text-navy"
        >
          Get your score →
        </Link>
        {touched ? (
          <button
            type="button"
            onClick={resetToExample}
            className="text-xs font-semibold text-slate underline decoration-slate/50 underline-offset-2 hover:text-navy"
          >
            Reset to example
          </button>
        ) : null}
      </div>
    </div>
  );
}
