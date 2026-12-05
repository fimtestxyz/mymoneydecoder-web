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
  HERO_MINI_DEFAULTS,
  HERO_MINI_FIXED,
  HERO_MINI_RANGES,
  heroResultV2,
} from "@/lib/hero-freedom-score";
import type { FreedomScoreV2Result } from "@/lib/freedom-score-v2";

export {
  HERO_MINI_DEFAULTS,
  HERO_MINI_FIXED,
  HERO_MINI_RANGES,
} from "@/lib/hero-freedom-score";

/**
 * Hero mini-calculator — the Freedom Score example card, made interactive.
 *
 * Visitors edit three inputs (monthly spending, current age, monthly
 * savings) and see an instant Freedom Score / Freedom Number / Freedom
 * Age snapshot, computed with the SAME calculateFreedomScoreV2 engine
 * and the SAME assumptions as the full 6-step wizard — never a
 * simplified side formula — so the preview and the full calculator can
 * never disagree for the same inputs. The monthly spending input is
 * converted to annual (x 12) at the engine boundary, so the engine
 * still receives annual spending exactly as before.
 *
 * The hero asks only three inputs, so the rest of the v2 inputs are
 * documented defaults (see lib/hero-freedom-score.ts): retirement
 * spending = essential spending = current spending; assets, CPF,
 * property, debt and passive income are NOT asked, so every one of
 * those inputs is passed as MISSING — never as zero — and no asset
 * balance is fabricated; withdrawal rate 4%; real return ≈ 2.91%
 * (6% nominal less 3% inflation); no scenario income is provided.
 * A full-calculator user who splits the three spending figures or
 * changes the withdrawal rate, return or scenario will get a different
 * score from the hero by design.
 *
 * Because assets are never asked, the hero's score is always
 * provisional (never final, never comparable with a complete score),
 * its Current Freedom Status is always "Insufficient Information",
 * and its projected Freedom Age is always uncalculable — the card
 * says all three plainly instead of showing a projected age number.
 *
 * First load shows the engine's own figures for the example inputs
 * (provisional 8 / S$1,500,000 / no projected age at the defaults),
 * computed live on mount — never a hardcoded score. The historic
 * 25× FIRE-rule illustration (72 / S$1,500,000 / 48) matched no
 * engine and is not shown anywhere.
 */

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
  // result step to complete. The figures shown are always the v2
  // engine's live output for the inputs above — including on first
  // load, where the inputs are the example defaults. No inputs are
  // ever sent.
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
  //
  // The full engine result is used (not just the snapshot) so the
  // card can show the provisional flag, the FI status and the exact
  // projected-age message: with no assets asked, the score is always
  // provisional, the FI status is always Insufficient Information and
  // the projected age is always uncalculable. Those states are shown
  // honestly — never a projected age number, never a final score.
  const live: FreedomScoreV2Result = useMemo(
    () =>
      heroResultV2(
        Math.max(monthlySpending, HERO_MINI_RANGES.monthlySpending.min) * 12,
        clamp(age, HERO_MINI_RANGES.currentAge.min, HERO_MINI_RANGES.currentAge.max),
        savings,
      ),
    [monthlySpending, age, savings],
  );
  // The figures shown are always the v2 engine's live output for the
  // inputs above — on first load, the engine's figures for the example
  // defaults (provisional 8 / S$1,500,000 / no projected age). No
  // hardcoded score anywhere.
  const shown = live;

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
    <>
    <div className="mt-6 w-full rounded-2xl border border-sage bg-ivory px-6 py-5 text-navy shadow-xl">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald">
        {touched ? "Freedom Score · Your snapshot" : "Freedom Score · Example"}
      </p>
      <p className="mt-2 font-display text-4xl font-extrabold leading-none">
        <AnimatedNumber value={shown.score.total} className="animated-number" />
        <span className="text-xl text-slate">/100</span>
        {!shown.score.definitive && (
          <span className="ml-3 rounded-full bg-gold/20 px-2.5 py-1 align-middle text-xs font-bold text-navy">
            Provisional
          </span>
        )}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        Provisional score — not final, and not comparable with a complete
        score. The hero only asks three questions, so it cannot confirm
        your assets.
      </p>
      <p className="mt-3 text-sm leading-relaxed text-slate">
        Freedom Number{" "}
        <strong className="text-navy">
          <AnimatedNumber
            value={shown.freedomNumber.value ?? 0}
            format="sgd"
            className="animated-number"
          />
        </strong>
      </p>
      <p className="mt-1 text-sm leading-relaxed text-slate">
        Current Freedom Status:{" "}
        <strong className="text-navy">{shown.fiStatus.label}</strong> — your
        assets were not entered, so financial independence cannot be
        assessed yet.
      </p>
      <p className="mt-1 text-sm leading-relaxed text-slate">
        Freedom Age:{" "}
        <strong className="text-navy">
          {shown.projectedFreedomAge.age !== null
            ? `Age ${shown.projectedFreedomAge.age}`
            : shown.projectedFreedomAge.reason}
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
          : "Example — S$5,000 monthly spending, Traditional FIRE. These are the engine's figures for the example inputs above — not a fixed illustration."}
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

    {/* How the score is calculated — the same v2 engine as the full
        calculator, in plain language. Expandable inline; the full
        methodology page has every formula. */}
    <details className="mt-4 w-full text-ivory/85">
      <summary className="cursor-pointer text-sm font-bold text-ivory hover:text-gold">
        How is your Freedom Score calculated?
      </summary>
      <div className="mt-3 space-y-3 text-sm leading-relaxed">
        <p>
          Your Freedom Score is one number, 0–100, that describes your
          financial position today under the assumptions you enter. It is
          the weighted sum of five dimensions, each scored 0–100:{" "}
          <strong className="text-ivory">
            Financial Progress 35%, Passive Income 25%, Resilience 20%,
            Accumulation 10% and Flexibility 10%.
          </strong>{" "}
          A score of 100 means your figures show the indicators of
          financial independence under your own assumptions — it is never
          a guarantee that you can safely retire.
        </p>
        <p>
          <strong className="text-ivory">What this mini-calculator uses.</strong>{" "}
          Your monthly spending, current age and monthly savings — plus
          fixed example figures: a target freedom age of 55 and a plan
          horizon to age 90. Assets, CPF, property, debt and passive
          income are not asked here, so they are treated as not provided
          — never as zero, and no asset balance is assumed. It assumes
          retirement spending and essential spending both equal your
          current spending, a 4% withdrawal rate, and a real return of
          about 2.91% a year (6% nominal less 3% inflation). No scenario
          income is provided. The full calculator lets you enter all of
          these separately.
        </p>
        <p>
          <strong className="text-ivory">How the three figures relate.</strong>{" "}
          The <strong className="text-ivory">Freedom Score</strong> is
          your current progress, 0–100 — here always provisional, because
          only the accumulation dimension can be calculated from three
          questions. The{" "}
          <strong className="text-ivory">Freedom Number</strong> is the
          investable assets needed for the lifestyle you entered — annual
          retirement spending ÷ the 4% withdrawal rate (S$60,000 a year
          ÷ 4% = S$1,500,000 in the example). The{" "}
          <strong className="text-ivory">Freedom Age</strong> cannot be
          calculated here: without your current accessible assets there
          is no starting capital to project from, so the card shows
          &ldquo;Unable to calculate projected Freedom Age — please
          provide current accessible investable assets&rdquo; instead of
          an age. Change any input and the score and Freedom Number move
          with it — the same engine the full calculator runs.
        </p>
        <p>
          <strong className="text-ivory">
            What the hero cannot tell you.
          </strong>{" "}
          The hero only asks three questions, so it cannot confirm your
          assets and its score is provisional until you complete the
          full calculator — which asks about your cash, investments,
          CPF, property, debt and passive income, and gives you a
          definitive score, a Current Freedom Status and a projected
          Freedom Age.{" "}
          <Link
            href="/tools/freedom-calculator"
            className="font-medium text-gold underline underline-offset-2 hover:text-ivory"
          >
            Complete the full calculator →
          </Link>
        </p>
        <p>
          <strong className="text-ivory">What 0–100 means.</strong>{" "}
          0–19 Early Financial Journey, 20–39 Building Financial
          Foundations, 40–59 Growing Financial Freedom, 60–79 Approaching
          Financial Independence, 80–99 Financially Strong, 100 Financial
          Independence Indicators Achieved.
        </p>
        <p className="text-xs leading-relaxed text-ivory/70">
          The Freedom Score is an educational indicator — not a
          probability of success, not a guarantee of retirement
          readiness, and not a recommendation. Outcomes depend on your
          circumstances, returns, inflation, spending and assumptions.{" "}
          <Link
            href="/freedom-score-methodology"
            className="font-medium text-gold underline underline-offset-2 hover:text-ivory"
          >
            Read the full methodology
          </Link>
        </p>
      </div>
    </details>
    </>
  );
}
