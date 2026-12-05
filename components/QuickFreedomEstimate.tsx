"use client";

import { useRef, useState } from "react";
import MoneyInput from "@/components/MoneyInput";
import TrackedCtaLink from "@/components/TrackedCtaLink";
import {
  HERO_MINI_DEFAULTS,
  HERO_MINI_RANGES,
  heroResultV2,
} from "@/lib/hero-freedom-score";
import { formatSgd } from "@/lib/freedom-number";
import {
  trackQuickFreedomEstimateCompleted,
  trackQuickFreedomEstimateStarted,
} from "@/lib/analytics";

const CALCULATOR_HREF = "/tools/freedom-calculator";
const FIELD_CLASS =
  "w-full rounded-lg border border-sage bg-white px-4 py-3.5 text-lg text-navy focus:border-emerald focus:outline-none";

/**
 * Quick Freedom Estimate (§5) — the mini-calculator RETURNS, in its
 * own section below the Freedom Score introduction. It is a NEW
 * component, not the deleted components/HeroMiniCalculator.tsx
 * resurrected: the estimate computes ON DEMAND only, when the
 * visitor clicks "Get My Initial Estimate". First load shows NO
 * score — nothing is presented as if it were the visitor's.
 *
 * The three inputs map onto the v2 engine through
 * lib/hero-freedom-score.ts (engine unchanged). The surplus input is
 * the monthly take-home remaining after current expenses, before
 * investment contributions — exactly the mapping's definition:
 * annual income is derived as spending + surplus, and the surplus
 * is passed through as the monthly investment contribution, so
 * contribution and surplus match and there is no mismatch.
 *
 * What this does NOT do: assets and passive income are NOT assessed
 * here, so the result is always provisional, and it never implies
 * definitive retirement readiness. The full assessment is the
 * source of a definitive score.
 */

interface EstimateResult {
  score: number;
  provisional: boolean;
  freedomNumber: number | null;
  freedomAge: number | null;
  freedomAgeReason: string | null;
  monthlyTakeHome: number;
}

function dynamicMax(value: number, baseMax: number, step: number): number {
  if (value <= baseMax) return baseMax;
  return Math.ceil(value / step) * step;
}

export default function QuickFreedomEstimate() {
  // The fields start with the documented FIRE worked example —
  // replace them with your own figures. No result is shown until
  // the visitor asks for one.
  const [spending, setSpending] = useState<number>(HERO_MINI_DEFAULTS.monthlySpending);
  const [surplus, setSurplus] = useState<number>(HERO_MINI_DEFAULTS.monthlySavings);
  const [age, setAge] = useState<number>(HERO_MINI_DEFAULTS.currentAge);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EstimateResult | null>(null);
  const startedTracked = useRef(false);

  function handleEstimate() {
    if (spending <= 0) {
      setError("Enter your monthly household spending to get an estimate.");
      setResult(null);
      return;
    }
    if (age < 18 || age > 100) {
      setError("Enter your current age in years (18–100).");
      setResult(null);
      return;
    }
    setError(null);
    if (!startedTracked.current) {
      startedTracked.current = true;
      trackQuickFreedomEstimateStarted();
    }
    // Surplus IS the monthly investment contribution at the engine
    // boundary (see lib/hero-freedom-score.ts): annual income is
    // derived as spending + surplus.
    const engineResult = heroResultV2(spending * 12, age, surplus);
    const estimate: EstimateResult = {
      score: engineResult.score.total,
      provisional: engineResult.score.provisional,
      freedomNumber: engineResult.freedomNumber.value,
      freedomAge: engineResult.projectedFreedomAge.age,
      freedomAgeReason: engineResult.projectedFreedomAge.reason,
      monthlyTakeHome: spending + surplus,
    };
    setResult(estimate);
    trackQuickFreedomEstimateCompleted({ freedom_score: estimate.score });
  }

  const spendingSliderMax = dynamicMax(
    spending,
    HERO_MINI_RANGES.monthlySpending.max,
    5_000,
  );
  const surplusSliderMax = dynamicMax(
    surplus,
    HERO_MINI_RANGES.monthlySavings.max,
    2_500,
  );

  return (
    <section
      aria-labelledby="quick-estimate-heading"
      className="bg-white"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
              Quick Freedom Estimate
            </p>
            <h2
              id="quick-estimate-heading"
              className="mt-3 font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
            >
              Start With Your Numbers.
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate">
              Get an initial view of your financial independence journey
              using your own financial inputs.
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate">
              The fields start with a worked example — replace them with
              your own figures. Nothing is calculated until you ask for
              it.
            </p>

            <div className="mt-8 space-y-7">
              <div>
                <label
                  htmlFor="quick-spending"
                  className="block text-sm font-bold text-navy"
                >
                  Monthly household spending (S$/month)
                </label>
                <div className="mt-2 flex items-center gap-4">
                  <MoneyInput
                    id="quick-spending"
                    value={spending}
                    onChange={setSpending}
                    ariaLabel="Monthly household spending (S$/month)"
                  />
                </div>
                <input
                  type="range"
                  min={HERO_MINI_RANGES.monthlySpending.min}
                  max={spendingSliderMax}
                  step={HERO_MINI_RANGES.monthlySpending.step}
                  value={Math.min(spending, spendingSliderMax)}
                  onChange={(event) =>
                    setSpending(Number(event.target.value))
                  }
                  aria-label="Monthly household spending slider"
                  className="mt-3 w-full accent-emerald"
                />
              </div>

              <div>
                <label
                  htmlFor="quick-surplus"
                  className="block text-sm font-bold text-navy"
                >
                  Monthly surplus available for saving and investing
                  (S$/month)
                </label>
                <p className="mt-1 text-sm leading-relaxed text-slate">
                  Estimated monthly take-home income remaining after
                  current expenses, before investment contributions.
                </p>
                <div className="mt-2 flex items-center gap-4">
                  <MoneyInput
                    id="quick-surplus"
                    value={surplus}
                    onChange={setSurplus}
                    ariaLabel="Monthly surplus available for saving and investing (S$/month)"
                  />
                </div>
                <input
                  type="range"
                  min={HERO_MINI_RANGES.monthlySavings.min}
                  max={surplusSliderMax}
                  step={HERO_MINI_RANGES.monthlySavings.step}
                  value={Math.min(surplus, surplusSliderMax)}
                  onChange={(event) =>
                    setSurplus(Number(event.target.value))
                  }
                  aria-label="Monthly surplus slider"
                  className="mt-3 w-full accent-emerald"
                />
              </div>

              <div>
                <label
                  htmlFor="quick-age"
                  className="block text-sm font-bold text-navy"
                >
                  Current age in years
                </label>
                <div className="mt-2 flex items-center gap-4">
                  <input
                    id="quick-age"
                    type="number"
                    inputMode="numeric"
                    min={18}
                    max={100}
                    value={age}
                    onChange={(event) =>
                      setAge(
                        event.target.value === ""
                          ? 0
                          : Number(event.target.value),
                      )
                    }
                    aria-label="Current age in years"
                    className={FIELD_CLASS}
                  />
                </div>
                <input
                  type="range"
                  min={HERO_MINI_RANGES.currentAge.min}
                  max={HERO_MINI_RANGES.currentAge.max}
                  step={HERO_MINI_RANGES.currentAge.step}
                  value={Math.min(
                    Math.max(age, HERO_MINI_RANGES.currentAge.min),
                    HERO_MINI_RANGES.currentAge.max,
                  )}
                  onChange={(event) => setAge(Number(event.target.value))}
                  aria-label="Current age slider"
                  className="mt-3 w-full accent-emerald"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-6 text-sm font-medium text-navy">
                {error}
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <button
                type="button"
                onClick={handleEstimate}
                className="inline-flex items-center rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
              >
                Get My Initial Estimate
              </button>
              <TrackedCtaLink
                href={CALCULATOR_HREF}
                ctaId="quick-estimate-full-assessment"
                ctaLabel="Complete the Full Freedom Assessment"
                location="homepage-quick-estimate"
                className="text-sm font-semibold text-emerald hover:text-navy"
              >
                Complete the Full Freedom Assessment →
              </TrackedCtaLink>
            </div>
          </div>

          <div>
            {result ? (
              <div
                role="status"
                className="rounded-2xl border border-sage bg-ivory p-6 shadow-sm sm:p-8"
              >
                <p>
                  <span className="inline-block rounded-full bg-gold/20 px-3 py-1 text-xs font-bold text-navy">
                    {result.provisional
                      ? "Provisional initial estimate — not your definitive score"
                      : "Initial estimate"}
                  </span>
                </p>
                <dl className="mt-6 space-y-5">
                  <div>
                    <dt className="text-sm text-slate">Freedom Score</dt>
                    <dd className="mt-1 font-display text-4xl font-extrabold text-navy">
                      {result.score}
                      <span className="text-xl text-slate">/100</span>
                    </dd>
                    <dd className="mt-1 text-sm leading-relaxed text-slate">
                      {result.provisional
                        ? "Provisional — based on three inputs only. A definitive score needs your assets, passive income and the full assessment."
                        : "Based on three inputs only. A definitive score needs your assets, passive income and the full assessment."}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-slate">Freedom Number</dt>
                    <dd className="mt-1 font-display text-2xl font-extrabold text-navy">
                      {result.freedomNumber !== null
                        ? formatSgd(result.freedomNumber)
                        : "Not calculable yet"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-slate">
                      Projected Freedom Age
                    </dt>
                    <dd className="mt-1 font-display text-2xl font-extrabold text-navy">
                      {result.freedomAge !== null
                        ? `Age ${result.freedomAge}`
                        : "Not calculable yet"}
                    </dd>
                    {result.freedomAge === null &&
                      result.freedomAgeReason && (
                        <dd className="mt-1 text-sm leading-relaxed text-slate">
                          {result.freedomAgeReason}
                        </dd>
                      )}
                  </div>
                </dl>
                <p className="mt-6 border-t border-sage pt-5 text-sm leading-relaxed text-slate">
                  Based on {formatSgd(spending)} a month of spending and{" "}
                  {formatSgd(surplus)} a month of surplus — an implied
                  monthly take-home income of{" "}
                  {formatSgd(result.monthlyTakeHome)}.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate">
                  Assets and passive income are not assessed here. This
                  estimate does not mean you are ready to retire — for a
                  definitive score, complete the full Freedom Assessment
                  with your actual figures.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-sage bg-ivory p-6 sm:p-8">
                <p className="font-display text-xl font-bold text-navy">
                  Your estimate will appear here.
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate">
                  Enter your spending, surplus and age, then choose
                  &ldquo;Get My Initial Estimate&rdquo;. The estimate is
                  provisional: it uses only those three inputs, so your
                  assets and passive income are not assessed here.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
