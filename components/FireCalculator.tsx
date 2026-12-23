"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AGE_LIMITS,
  FIRE_DEFAULTS,
  LIFESTYLES,
  PROJECTION_HORIZON_AGE,
  RETURN_PRESETS,
  WITHDRAWAL_PRESETS,
  type LifestyleId,
} from "@/config/fire-assumptions";
import {
  formatFundedPercent,
  freedomGap,
  freedomNumber,
  fundedPercent,
  resolveFireAges,
  portfolioAtAge,
  projectPortfolio,
  projectedFireAge,
  type FireInputs,
} from "@/lib/fire-calculator";
import {
  isValidFireResult,
  trackCalculatorCompleted,
  trackCalculatorOpened,
  trackFireCalculatorResultViewed,
  trackFireCalculatorStarted,
  trackFireStepCompleted,
} from "@/lib/analytics";
import AnimatedNumber from "@/components/AnimatedNumber";
import TrackedLink from "@/components/TrackedLink";
import FireChart from "@/components/FireChart";
import MoneyInput from "@/components/MoneyInput";
import ResultsBar from "@/components/calculator/ResultsBar";
import Tooltip from "@/components/calculator/Tooltip";
import Disclosure from "@/components/calculator/Disclosure";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ResetIcon,
} from "@/components/icons";
import {
  ExportCard,
  type ExportSpec,
} from "@/components/CalculatorExport";
import { buttonClasses } from "@/lib/button-classes";
import {
  buildFreedomScoreCarryForwardPayload,
  writeFreedomScoreCarryForward,
} from "@/lib/freedom-score-carryforward";
import { buildFirePlannerCarryForwardPayload } from "@/lib/blueprint-questionnaire/carryforward";
import {
  CARRYFORWARD_KEY,
  writeStorage,
} from "@/lib/blueprint-questionnaire/storage";
import {
  fireInsights,
  fireScenario,
  fireWhatIfSliderMax,
} from "@/lib/result-insights-b";
import {
  NextActions,
  TopLeverPanel,
  WhatIfPanel,
  WhatIfSlider,
} from "@/components/ResultInsightsB";

const DISCLAIMER =
  "This calculator provides illustrative estimates for educational purposes only. It does not constitute financial, investment, tax or legal advice.";

function formatSGD(value: number): string {
  if (!Number.isFinite(value)) return "S$0";
  const sign = value < 0 ? "−" : "";
  return `${sign}S$${Math.abs(Math.round(value)).toLocaleString("en-SG")}`;
}

function formatPct(value: number): string {
  return `${(value * 100).toFixed(value * 100 % 1 === 0 ? 0 : 1)}%`;
}

type Step = 1 | 2 | 3 | 4 | "results";

const STEP_LABELS: Record<Exclude<Step, "results">, string> = {
  1: "Your ages",
  2: "Your assets",
  3: "Your lifestyle",
  4: "Your assumptions",
};

function ageDeltaText(base: number | null, next: number | null): string {
  if (base !== null && next !== null) {
    const d = base - next;
    if (d > 0) return `${d} ${d === 1 ? "year" : "years"} earlier`;
    if (d < 0) return `${-d} ${-d === 1 ? "year" : "years"} later`;
    return "No change to your Freedom Age";
  }
  if (base === null && next !== null) {
    return `Reaches the number at age ${next}`;
  }
  if (base !== null && next === null) {
    return "No longer reached by age 100";
  }
  return "Not reached by age 100 under either set of assumptions";
}

export default function FireCalculator() {
  const [step, setStep] = useState<Step>(1);
  // The results shimmer plays once, the first time the results appear.
  const [resultsShimmerDone, setResultsShimmerDone] = useState(false);
  const [currentAge, setCurrentAge] = useState<number>(FIRE_DEFAULTS.currentAge);
  const [targetFireAge, setTargetFireAge] = useState<number>(
    FIRE_DEFAULTS.targetFireAge,
  );
  const [investableAssets, setInvestableAssets] = useState<number>(
    FIRE_DEFAULTS.investableAssets,
  );
  const [lifestyleId, setLifestyleId] = useState<LifestyleId>("comfortable");
  const [customSpending, setCustomSpending] = useState<number>(90_000);
  const [annualInvestment, setAnnualInvestment] = useState<number>(
    FIRE_DEFAULTS.annualInvestment,
  );
  const [expectedReturn, setExpectedReturn] = useState<number>(
    FIRE_DEFAULTS.expectedReturn,
  );
  const [inflation, setInflation] = useState<number>(FIRE_DEFAULTS.inflation);
  const [withdrawalRate, setWithdrawalRate] = useState<number>(
    FIRE_DEFAULTS.withdrawalRate,
  );
  const [customReturn, setCustomReturn] = useState(false);
  const [customWithdrawal, setCustomWithdrawal] = useState(false);
  // What-if sliders start at zero delta, so the scenario headline
  // starts exactly at the base result; Reset returns them here.
  const [whatIfExtraMonthly, setWhatIfExtraMonthly] = useState(0);
  const [whatIfSpendCutMonthly, setWhatIfSpendCutMonthly] = useState(0);
  const [whatIfLaterYears, setWhatIfLaterYears] = useState(0);

  const completedTracked = useRef(false);
  const startedTracked = useRef(false);
  const resultViewTracked = useRef(false);
  // Scroll/focus to the results heading when the reader asks for
  // results (mobile audit finding 4) — set in goToStep, consumed
  // by the effect below once the results have rendered.
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);
  const scrollToResults = useRef(false);
  // Current year is read client-side only: reading it during render
  // would bake the prerender date into the static page. Deferred to
  // the next frame (not a synchronous setState in the effect body),
  // so it runs after the first paint, as before.
  const [currentYear, setCurrentYear] = useState<number | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      setCurrentYear(new Date().getFullYear()),
    );
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    trackCalculatorOpened();
  }, []);

  const lifestyle = LIFESTYLES.find((l) => l.id === lifestyleId) ?? LIFESTYLES[1];
  const annualSpending =
    lifestyleId === "custom"
      ? Math.max(0, customSpending)
      : (lifestyle.annualSpending ?? 0);

  const engineInputs: FireInputs = {
    currentAge,
    targetFireAge,
    investableAssets,
    annualSpending,
    annualInvestment,
    expectedReturn,
    inflation,
    withdrawalRate,
  };

  const results = useMemo(() => {
    const number = freedomNumber(annualSpending, withdrawalRate);
    const fireAge = projectedFireAge(engineInputs, PROJECTION_HORIZON_AGE);
    const chartEnd = Math.min(
      PROJECTION_HORIZON_AGE,
      Math.max(targetFireAge, fireAge ?? targetFireAge) + 5,
    );
    return {
      number,
      fireAge,
      gap: freedomGap(engineInputs),
      funded: fundedPercent(engineInputs),
      series: projectPortfolio(engineInputs, chartEnd),
      scenarios: LIFESTYLES.filter((l) => l.annualSpending !== null).map(
        (l) => ({
          id: l.id,
          label: l.label,
          spending: l.annualSpending as number,
          number: freedomNumber(l.annualSpending as number, withdrawalRate),
          fireAge: projectedFireAge(
            { ...engineInputs, annualSpending: l.annualSpending as number },
            PROJECTION_HORIZON_AGE,
          ),
        }),
      ),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    annualSpending,
    withdrawalRate,
    targetFireAge,
    annualInvestment,
    currentAge,
    investableAssets,
    expectedReturn,
    inflation,
  ]);

  // Complete fires once per run, and only on genuine success:
  // step === "results" AND the results are finite/valid (the
  // validity gate lives in trackCalculatorCompleted in
  // lib/analytics.ts — an invalid result fires nothing, legacy
  // events included; previously there was no gate here at all).
  // calculator_result_view fires once on first entry to results,
  // regardless of validity — the user saw the results, even if the
  // numbers did not validate as a completion.
  useEffect(() => {
    if (step !== "results") return;
    if (!resultViewTracked.current) {
      resultViewTracked.current = true;
      trackFireCalculatorResultViewed();
    }
    if (completedTracked.current) return;
    const params = {
      fire_number: Math.round(results.number),
      fire_age: results.fireAge,
      lifestyle: lifestyleId,
    };
    // Only mark the run as tracked once the result is valid — an
    // invalid first render must not burn the single completion.
    if (!isValidFireResult(params)) return;
    completedTracked.current = true;
    trackCalculatorCompleted(params);
  }, [step, results.number, results.fireAge, lifestyleId]);

  // Step navigation — the single funnel through which every step
  // move goes (Continue and Back). Leaving a numbered step fires
  // calculator_step_complete (+ legacy step_completed) with the
  // direction; leaving step 1 also fires calculator_start once.
  // "Start again" from results uses raw setStep(1) below: a reset,
  // not a step move, so it fires nothing.
  function goToStep(next: Step) {
    if (typeof step === "number") {
      const direction: "forward" | "back" =
        next === "results" || next > step ? "forward" : "back";
      trackFireStepCompleted(step, direction);
    }
    if (step === 1 && !startedTracked.current) {
      startedTracked.current = true;
      trackFireCalculatorStarted();
    }
    if (next === "results") scrollToResults.current = true;
    setStep(next);
  }

  // Bring the results heading into view and move focus to it, so
  // "See your results" does not leave the reader at the old scroll
  // position on a phone. scroll-mt on the heading clears the
  // sticky nav; scroll-padding-bottom (globals.css) clears the
  // consent banner. Reduced-motion gets the instant jump.
  useEffect(() => {
    if (step !== "results" || !scrollToResults.current) return;
    scrollToResults.current = false;
    const heading = resultsHeadingRef.current;
    if (!heading) return;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
        .matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }, [step]);

  // Single 300ms shimmer across the results panel on first appearance.
  useEffect(() => {
    if (step !== "results" || resultsShimmerDone) return;
    const timer = setTimeout(() => setResultsShimmerDone(true), 350);
    return () => clearTimeout(timer);
  }, [step, resultsShimmerDone]);

  // Keep the target age after the current age where possible, but
  // never past the target maximum: current age 80 must not force a
  // target of 81 when the maximum is 80 (target stays 80).
  function changeCurrentAge(age: number) {
    const resolved = resolveFireAges(age, targetFireAge, AGE_LIMITS);
    setCurrentAge(resolved.currentAge);
    setTargetFireAge(resolved.targetFireAge);
  }
  function changeTargetAge(age: number) {
    const resolved = resolveFireAges(currentAge, age, AGE_LIMITS);
    setTargetFireAge(resolved.targetFireAge);
  }

  // Clear all (ExportCard): reset every field to its default. The results
  // recompute from the defaults; the user stays on the results step.
  // (The custom-spending 90,000 and "comfortable" lifestyle are this
  // component's own defaults, as in the useState calls above.)
  function resetAll() {
    setCurrentAge(FIRE_DEFAULTS.currentAge);
    setTargetFireAge(FIRE_DEFAULTS.targetFireAge);
    setInvestableAssets(FIRE_DEFAULTS.investableAssets);
    setLifestyleId("comfortable");
    setCustomSpending(90_000);
    setAnnualInvestment(FIRE_DEFAULTS.annualInvestment);
    setExpectedReturn(FIRE_DEFAULTS.expectedReturn);
    setInflation(FIRE_DEFAULTS.inflation);
    setWithdrawalRate(FIRE_DEFAULTS.withdrawalRate);
    setCustomReturn(false);
    setCustomWithdrawal(false);
    setWhatIfExtraMonthly(0);
    setWhatIfSpendCutMonthly(0);
    setWhatIfLaterYears(0);
  }

  // Export (built fresh on every click, so it always reflects the numbers
  // on screen right now). Results first, then one section per wizard
  // step, every figure comma-formatted; the shared module adds the
  // brand header, title, date and disclaimer.
  function buildFireExport(): ExportSpec {
    const lines: string[] = [
      `Your Freedom Number: ${formatSGD(results.number)}`,
      `Freedom Age: ${
        results.fireAge !== null
          ? `Age ${results.fireAge}${fireYear !== null ? ` · ${fireYear}` : ""}`
          : "Not reached by 100"
      }`,
      `Freedom Gap at age ${targetFireAge}: ${
        results.gap > 0 ? `${formatSGD(results.gap)} short` : "Covered"
      }`,
      `Funded so far: ${formatFundedPercent(results.funded)} (${formatSGD(investableAssets)} of ${formatSGD(results.number)})`,
      "",
      // One section per wizard step, in step order — the download
      // lists what the user saw on screen, step by step, after the
      // results. Step 4 holds both its inputs and the assumptions
      // notes, which restate those same inputs; same bullets and
      // values as before, regrouped.
      "Step 1 — Your ages:",
      `- Age now: ${currentAge}; target Freedom Age: ${targetFireAge}`,
      "",
      "Step 2 — Your assets:",
      `- Investable assets: ${formatSGD(investableAssets)}`,
      "",
      "Step 3 — Your lifestyle:",
      `- Lifestyle: ${lifestyle.label} — ${
        lifestyle.annualSpending !== null
          ? `${formatSGD(lifestyle.annualSpending)} a year`
          : `your own figure, ${formatSGD(customSpending)} a year`
      }`,
      "",
      "Step 4 — Your assumptions:",
      `- Annual investment: ${formatSGD(annualInvestment)} a year`,
      `- Expected return: ${formatPct(expectedReturn)} a year (before inflation)`,
      `- Inflation: ${formatPct(inflation)} a year`,
      `- Withdrawal rate: ${formatPct(withdrawalRate)} a year`,
      `- Expected return ${formatPct(expectedReturn)} a year before inflation; inflation ${formatPct(inflation)} a year; figures in today's dollars`,
      `- You invest ${formatSGD(annualInvestment)} a year, every year until retirement`,
      `- Withdrawal rate ${formatPct(withdrawalRate)} a year in retirement`,
      `- CPF is not included; your home and other property equity are not included`,
    ];
    return {
      title: "My FIRE Plan",
      filename: "My FIRE Plan — MyMoneyDecoder.html",
      lines,
    };
  }

  const fireYear =
    results.fireAge !== null && currentYear !== null
      ? currentYear + (results.fireAge - currentAge)
      : null;
  const portfolioAtTarget = portfolioAtAge(engineInputs, targetFireAge);
  // Top-lever + what-if arithmetic: the same engine re-run with
  // modified inputs (lib/result-insights-b.ts).
  const insights = fireInsights(engineInputs);
  const scenario = fireScenario(engineInputs, {
    extraMonthly: whatIfExtraMonthly,
    spendCutMonthly: whatIfSpendCutMonthly,
    extraYears: whatIfLaterYears,
  });
  const whatIfModified =
    whatIfExtraMonthly !== 0 ||
    whatIfSpendCutMonthly !== 0 ||
    whatIfLaterYears !== 0;
  const otherLever = insights.levers.find(
    (l) => l.id !== insights.topLever.id && l.id !== "work-longer",
  );
  const longerLever = insights.levers.find((l) => l.id === "work-longer");
  const perHundredMonthly =
    withdrawalRate > 0 ? (100 * 12) / withdrawalRate : null;
  // What-if sliders scale to the recommended action amounts, so
  // "try it on the slider" can always reach the figure the next
  // actions name (the old fixed S$2,000 cap often could not).
  const extraMonthlySliderMax = fireWhatIfSliderMax(
    insights.extraMonthlyToCloseGap,
    whatIfExtraMonthly,
  );
  const spendCutSliderMax = fireWhatIfSliderMax(
    Math.ceil(insights.spendCutMonthlyToCloseGap),
    whatIfSpendCutMonthly,
  );

  const stepNumber = step === "results" ? 5 : step;

  // Carry-out (PR B): the result CTAs write a real payload —
  // age, target age, assets excluding CPF, spending, monthly
  // contribution and assumptions — with provenance
  // source="fire-planner". Untouched starting-example figures
  // are flagged and labelled, never passed off as personal.
  const isUntouchedExample =
    currentAge === FIRE_DEFAULTS.currentAge &&
    targetFireAge === FIRE_DEFAULTS.targetFireAge &&
    investableAssets === FIRE_DEFAULTS.investableAssets &&
    lifestyleId === "comfortable" &&
    customSpending === 90_000 &&
    annualInvestment === FIRE_DEFAULTS.annualInvestment &&
    expectedReturn === FIRE_DEFAULTS.expectedReturn &&
    inflation === FIRE_DEFAULTS.inflation &&
    withdrawalRate === FIRE_DEFAULTS.withdrawalRate;
  function writeFireCarryToScore() {
    writeFreedomScoreCarryForward(
      buildFreedomScoreCarryForwardPayload({
        source: "fire-planner",
        age: currentAge,
        targetFreedomAge: targetFireAge,
        investableAssets,
        monthlyRetirementExpenses: annualSpending / 12,
        monthlySurplus: annualInvestment / 12,
        withdrawalRate,
        annualReturn: expectedReturn,
        inflation,
        exampleDefaults: isUntouchedExample,
      }),
    );
  }
  function writeFireCarryToBlueprint() {
    const payload = buildFirePlannerCarryForwardPayload({
      currentAge,
      targetFreedomAge: targetFireAge,
      investableAssets,
      monthlySpending: annualSpending / 12,
      monthlyContribution: annualInvestment / 12,
      withdrawalRate,
      annualReturn: expectedReturn,
      inflation,
      ...(isUntouchedExample ? { exampleDefaults: true } : {}),
    });
    writeStorage(CARRYFORWARD_KEY, JSON.stringify(payload));
  }

  return (
    <div>
      {/* Stepper */}
      <ol
        aria-label="Calculator steps"
        className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold uppercase tracking-wide text-slate"
      >
        {([1, 2, 3, 4] as const).map((n) => (
          <li key={n} className="flex items-center gap-2">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full ${
                stepNumber >= n
                  ? "bg-emerald-dark text-ivory"
                  : "bg-sage/60 text-navy"
              }`}
            >
              {n}
            </span>
            <span className={stepNumber >= n ? "text-navy" : ""}>
              {STEP_LABELS[n]}
            </span>
            {n < 4 && <span aria-hidden="true" className="text-slate/40">›</span>}
          </li>
        ))}
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`flex h-7 w-7 items-center justify-center rounded-full ${
              step === "results" ? "bg-emerald-dark text-ivory" : "bg-sage/60 text-navy"
            }`}
          >
            ✓
          </span>
          <span className={step === "results" ? "text-navy" : ""}>Results</span>
        </li>
      </ol>

      <p className="mx-auto mt-6 max-w-xl rounded-full bg-gold/15 px-4 py-2 text-center text-sm font-semibold text-navy">
        Starting example — change every figure to your own.
        Free, no email asked. CPF is not included.
      </p>

      {/* Step 1 — ages */}
      {step === 1 && (
        <section aria-labelledby="step-1-heading" className="mt-12">
          <h2 id="step-1-heading" className="font-display text-2xl font-extrabold text-navy">
            How old are you, and when would you like to reach financial
            independence?
          </h2>
          <div className="mt-6 space-y-8">
            <div>
              <label htmlFor="current-age" className="flex items-baseline justify-between font-display text-base font-bold text-navy">
                <span>Your age now</span>
                <span className="text-2xl">{currentAge}</span>
              </label>
              <input
                id="current-age"
                type="range"
                min={AGE_LIMITS.current.min}
                max={AGE_LIMITS.current.max}
                step={1}
                value={currentAge}
                onChange={(e) => changeCurrentAge(Number(e.target.value))}
                className="fire-slider mt-3 w-full"
              />
              <p className="mt-2 text-sm text-slate">Between 18 and 80.</p>
            </div>
            <div>
              <label htmlFor="target-age" className="flex items-baseline justify-between font-display text-base font-bold text-navy">
                <span>Target Freedom Age</span>
                <span className="text-2xl">{targetFireAge}</span>
              </label>
              <input
                id="target-age"
                type="range"
                min={Math.min(AGE_LIMITS.target.max, Math.max(AGE_LIMITS.target.min, currentAge + 1))}
                max={AGE_LIMITS.target.max}
                step={1}
                value={targetFireAge}
                onChange={(e) => changeTargetAge(Number(e.target.value))}
                className="fire-slider mt-3 w-full"
              />
              <p className="mt-2 text-sm text-slate">
                The age you would like your portfolio to cover your spending.
                It stays after your current age, up to age {AGE_LIMITS.target.max}.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Step 2 — assets */}
      {step === 2 && (
        <section aria-labelledby="step-2-heading" className="mt-12">
          <h2 id="step-2-heading" className="font-display text-2xl font-extrabold text-navy">
            What do you have invested today?
          </h2>
          <div className="mt-6">
            <label htmlFor="assets" className="font-display text-base font-bold text-navy">
              Liquid / investable assets (S$)
            </label>
            <p className="mt-1 text-sm text-slate">
              Cash, investments and savings you could draw on in retirement —
              <strong className="text-navy"> not including CPF or your home</strong>.
              CPF is counted in the Full Freedom Score and Blueprint.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <span aria-hidden="true" className="text-lg font-bold text-navy">S$</span>
              <MoneyInput
                id="assets"
                value={investableAssets}
                onChange={(v) => setInvestableAssets(v)}
                ariaLabel="Liquid / investable assets, S$"
              />
            </div>
            <input
              type="range"
              min={0}
              max={2_000_000}
              step={10_000}
              value={Math.min(investableAssets, 2_000_000)}
              onChange={(e) => setInvestableAssets(Number(e.target.value))}
              aria-label="Investable assets slider"
              className="fire-slider mt-4 w-full"
            />
            <p className="mt-2 text-sm text-slate">
              Slider up to S$2,000,000 — type a larger figure above if needed.
            </p>
          </div>
        </section>
      )}

      {/* Step 3 — lifestyle */}
      {step === 3 && (
        <section aria-labelledby="step-3-heading" className="mt-12">
          <h2 id="step-3-heading" className="font-display text-2xl font-extrabold text-navy">
            What kind of retirement lifestyle are you planning for?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            Annual spending in today&apos;s dollars. These are illustrative
            starting points — pick one and adjust it later if you like.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {LIFESTYLES.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLifestyleId(l.id)}
                aria-pressed={lifestyleId === l.id}
                className={`rounded-panel border px-5 py-5 text-left transition-colors ${
                  lifestyleId === l.id
                    ? "border-emerald bg-emerald/5"
                    : "border-sage/80 bg-white/70 hover:border-emerald/60"
                }`}
              >
                <span className="block font-display text-lg font-bold text-navy">
                  {l.label}
                </span>
                <span className="mt-1 block text-base font-bold text-emerald-dark">
                  {l.annualSpending !== null
                    ? `${formatSGD(l.annualSpending)} / year`
                    : "Your own figure"}
                </span>
                <span className="mt-1 block text-sm text-slate">{l.note}</span>
              </button>
            ))}
          </div>
          {lifestyleId === "custom" && (
            <div className="mt-5">
              <label htmlFor="custom-spending" className="font-display text-base font-bold text-navy">
                Your annual retirement spending (S$ / year)
              </label>
              <div className="mt-3 flex items-center gap-2">
                <span aria-hidden="true" className="text-lg font-bold text-navy">S$</span>
                <MoneyInput
                  id="custom-spending"
                  value={customSpending}
                  onChange={(v) => setCustomSpending(v)}
                  ariaLabel="Your annual retirement spending, S$ per year"
                />
              </div>
            </div>
          )}
        </section>
      )}

      {/* Step 4 — assumptions */}
      {step === 4 && (
        <section aria-labelledby="step-4-heading" className="mt-12">
          <h2 id="step-4-heading" className="font-display text-2xl font-extrabold text-navy">
            What are you assuming?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            Change any of these — the results update to match. If you assume a
            6% return, the result is based on 6%; if you assume 4%, the result
            is based on 4%.
          </p>
          <div className="mt-6 space-y-8">
            <div>
              <label htmlFor="annual-investment" className="flex items-baseline justify-between font-display text-base font-bold text-navy">
                <span>How much you invest each year</span>
                <span className="text-2xl">{formatSGD(annualInvestment)}</span>
              </label>
              <input
                id="annual-investment"
                type="range"
                min={0}
                max={200_000}
                step={1000}
                value={Math.min(annualInvestment, 200_000)}
                onChange={(e) => setAnnualInvestment(Number(e.target.value))}
                className="fire-slider mt-3 w-full"
              />
              <p className="mt-2 text-sm text-slate">Per year, in today&apos;s dollars.</p>
            </div>
            <div>
              <span className="font-display text-base font-bold text-navy">
                Expected investment return (per year, before inflation)
                <Tooltip term="Nominal return">
                  The return before inflation. The projection converts it
                  to a real return using your inflation assumption, and
                  shows figures in today&apos;s dollars.
                </Tooltip>
              </span>
              <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Expected return presets">
                {RETURN_PRESETS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setExpectedReturn(r);
                      setCustomReturn(false);
                    }}
                    aria-pressed={!customReturn && expectedReturn === r}
                    className={`rounded-full border px-5 py-2.5 font-display text-base font-bold ${
                      !customReturn && expectedReturn === r
                        ? "border-emerald bg-emerald-dark text-ivory"
                        : "border-sage/80 bg-white/70 text-navy hover:border-emerald/60"
                    }`}
                  >
                    {formatPct(r)}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setCustomReturn(true)}
                  aria-pressed={customReturn}
                  className={`rounded-full border px-5 py-2.5 font-display text-base font-bold ${
                    customReturn
                      ? "border-emerald bg-emerald-dark text-ivory"
                      : "border-sage/80 bg-white/70 text-navy hover:border-emerald/60"
                  }`}
                >
                  Custom
                </button>
              </div>
              {customReturn && (
                <div className="mt-3 flex items-center gap-2">
                  <MoneyInput
                    value={expectedReturn}
                    onChange={(v) =>
                      setExpectedReturn(Math.min(0.2, Math.max(0, v)))
                    }
                    ariaLabel="Custom expected return, percent per year"
                    toDisplay={(v) => Number((v * 100).toFixed(1))}
                    fromDisplay={(v) => v / 100}
                    className="relative w-32"
                    inputClassName="w-32 rounded-lg border border-sage bg-white px-4 py-3 text-lg text-navy focus:border-emerald-dark focus:outline-none"
                  />
                  <span className="text-navy">% per year</span>
                </div>
              )}
            </div>
            <div>
              <label htmlFor="inflation" className="flex items-baseline justify-between font-display text-base font-bold text-navy">
                <span>
                  Inflation (per year)
                  <Tooltip term="Inflation">
                    How much prices rise each year. The projection works
                    in today&apos;s dollars, so inflation lowers the real
                    return your money earns.
                  </Tooltip>
                </span>
                <span className="text-2xl">{formatPct(inflation)}</span>
              </label>
              <input
                id="inflation"
                type="range"
                min={0}
                max={0.06}
                step={0.001}
                value={inflation}
                onChange={(e) => setInflation(Number(e.target.value))}
                className="fire-slider mt-3 w-full"
              />
            </div>
            <div>
              <span className="font-display text-base font-bold text-navy">
                Withdrawal rate in retirement (per year)
                <Tooltip term="Withdrawal rate">
                  The share of your portfolio you assume you draw each
                  year once retired. A common starting point is 4% a year
                  — the 4% rule — so S$1,500,000 funds S$60,000 a year. A
                  lower rate means a larger Freedom Number.
                </Tooltip>
              </span>
              <p className="mt-1 text-sm text-slate">
                The share of your portfolio you assume you draw each year once
                retired.
              </p>
              <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Withdrawal rate presets">
                {WITHDRAWAL_PRESETS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => {
                      setWithdrawalRate(w);
                      setCustomWithdrawal(false);
                    }}
                    aria-pressed={!customWithdrawal && withdrawalRate === w}
                    className={`rounded-full border px-5 py-2.5 font-display text-base font-bold ${
                      !customWithdrawal && withdrawalRate === w
                        ? "border-emerald bg-emerald-dark text-ivory"
                        : "border-sage/80 bg-white/70 text-navy hover:border-emerald/60"
                    }`}
                  >
                    {formatPct(w)}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setCustomWithdrawal(true)}
                  aria-pressed={customWithdrawal}
                  className={`rounded-full border px-5 py-2.5 font-display text-base font-bold ${
                    customWithdrawal
                      ? "border-emerald bg-emerald-dark text-ivory"
                      : "border-sage/80 bg-white/70 text-navy hover:border-emerald/60"
                  }`}
                >
                  Custom
                </button>
              </div>
              {customWithdrawal && (
                <div className="mt-3 flex items-center gap-2">
                  <MoneyInput
                    value={withdrawalRate}
                    onChange={(v) =>
                      setWithdrawalRate(Math.min(0.1, Math.max(0.005, v)))
                    }
                    ariaLabel="Custom withdrawal rate, percent per year"
                    toDisplay={(v) => Number((v * 100).toFixed(1))}
                    fromDisplay={(v) => v / 100}
                    className="relative w-32"
                    inputClassName="w-32 rounded-lg border border-sage bg-white px-4 py-3 text-lg text-navy focus:border-emerald-dark focus:outline-none"
                  />
                  <span className="text-navy">% per year</span>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Results */}
      {step === "results" && (
        <section
          aria-labelledby="results-heading"
          className="relative mt-12 overflow-hidden"
        >
          {!resultsShimmerDone && (
            <div aria-hidden="true" className="results-shimmer" />
          )}
          <h2
            id="results-heading"
            ref={resultsHeadingRef}
            tabIndex={-1}
            className="scroll-mt-24 font-display text-2xl font-extrabold text-navy outline-none"
          >
            Your illustrative results
          </h2>


          {/* Freedom Number */}
          <div className="mt-6 rounded-panel bg-navy px-6 py-10 text-center text-ivory">
            <p className="text-xs font-bold uppercase tracking-eyebrow text-ivory/70">
              Your Freedom Number
            </p>
            <p className="mt-3 whitespace-nowrap font-display text-[clamp(1.625rem,9.5vw,2.5rem)] font-extrabold leading-none tracking-tight tabular-nums sm:text-6xl">
              <AnimatedNumber
                value={results.number}
                format="sgd"
                easing="ease-out"
                duration={600}
                startOnView={false}
                className="animated-number"
              />
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ivory/80">
              Based on your assumptions: {formatSGD(annualSpending)} a year ÷{" "}
              {formatPct(withdrawalRate)} withdrawal rate, in today&apos;s
              dollars.
            </p>
          </div>

          {/* Key figures */}
          <dl className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-panel bg-white/70 p-5">
              <dt className="text-xs font-bold uppercase tracking-wide text-slate">
                Freedom Age
              </dt>
              <dd className="mt-2 font-display text-2xl font-extrabold text-navy">
                {results.fireAge !== null ? (
                  <>
                    Age{" "}
                    <AnimatedNumber
                      value={results.fireAge}
                      easing="ease-out"
                      duration={600}
                      startOnView={false}
                      className="animated-number"
                    />
                    {fireYear !== null ? ` · ${fireYear}` : ""}
                  </>
                ) : (
                  "Not reached by 100"
                )}
              </dd>
              <dd className="mt-1 text-sm text-slate">
                {results.fireAge !== null
                  ? `Under your current assumptions, your portfolio reaches the Freedom Number at age ${results.fireAge}.`
                  : "Under your current assumptions, the number is not reached by age 100."}
              </dd>
            </div>
            <div className="rounded-panel bg-white/70 p-5">
              <dt className="text-xs font-bold uppercase tracking-wide text-slate">
                Freedom Gap at age {targetFireAge}
              </dt>
              <dd className="mt-2 font-display text-2xl font-extrabold text-navy">
                {results.gap > 0 ? (
                  <>
                    <AnimatedNumber
                      value={results.gap}
                      format="sgd"
                      easing="ease-out"
                      duration={600}
                      startOnView={false}
                      className="animated-number"
                    />{" "}
                    short
                  </>
                ) : (
                  "Covered"
                )}
              </dd>
              <dd className="mt-1 text-sm text-slate">
                {results.gap > 0
                  ? `Your projected portfolio at age ${targetFireAge} is ${formatSGD(portfolioAtTarget)}.`
                  : `Your projected portfolio at age ${targetFireAge} is ${formatSGD(portfolioAtTarget)} — ${formatSGD(-results.gap)} above the number.`}
              </dd>
            </div>
            <div className="rounded-panel bg-white/70 p-5">
              <ResultsBar
                label="Funded so far"
                ratio={results.funded / 100}
                caption={`${formatSGD(investableAssets)} of ${formatSGD(results.number)} — your Freedom Number.`}
              />
            </div>
          </dl>


          {/* One primary next-tool CTA (mobile audit finding 5),
              directly under the key figures. The ranked actions
              below are article-only and the page-level NextSteps
              section is gone, so this is the single next-tool ask;
              the pillar hub stays as a quiet secondary link. */}
          <div className="mt-5 rounded-panel border border-sage bg-white/70 p-5 text-center sm:flex sm:items-center sm:justify-between sm:gap-6 sm:text-left">
            <div>
              <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
                Next step
              </p>
              <p className="mt-1 font-display text-lg font-extrabold text-navy">
                See the full picture
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate">
                You are {formatFundedPercent(results.funded)} funded
                so far. The Full Freedom Score checks the dimensions
                this planner does not — protection, liquidity and
                more. About 2 minutes. Your figures here carry
                over — check them there, don&apos;t re-enter them.
                {isUntouchedExample &&
                  " These are still the starting example figures, not your own — they will be labelled as example figures there."}
              </p>
            </div>
            <TrackedLink
              href="/tools/freedom-calculator"
              onClick={writeFireCarryToScore}
              events={[
                {
                  event: "full_freedom_score_click",
                  location: "fire-results",
                },
              ]}
              className={buttonClasses({ variant: "primary", size: "lg", className: "mt-4 min-h-[52px] w-full whitespace-nowrap sm:mt-0 sm:w-auto sm:shrink-0" })}
            >
              Get your Full Freedom Score
            </TrackedLink>
          </div>
          <p className="mt-2 text-center text-sm text-slate sm:text-left">
            Or{" "}
            <Link
              href="/fire-and-freedom"
              className="inline-flex min-h-11 items-center font-semibold text-emerald-dark underline underline-offset-2 hover:text-navy"
            >
              read about FIRE &amp; Freedom →
            </Link>
          </p>
          <p className="mt-1 text-center text-sm text-slate sm:text-left">
            Already scored?{" "}
            <TrackedLink
              href="/tools/freedom-blueprint"
              onClick={writeFireCarryToBlueprint}
              events={[
                {
                  event: "wealth_tool_click",
                  tool: "freedom-blueprint",
                  location: "fire-results",
                },
              ]}
              className="inline-flex min-h-11 items-center font-semibold text-emerald-dark underline underline-offset-2 hover:text-navy"
            >
              Step 3: build your Freedom Blueprint →
            </TrackedLink>
          </p>

          {/* Biggest lever + what-if + ranked actions */}
          <TopLeverPanel
            title={
              results.gap > 0
                ? `${insights.topLever.label} closes ${formatSGD(insights.topLever.gapClosed)} of your ${formatSGD(results.gap)} gap`
                : "Your number is covered by your target age — spending is still your biggest lever"
            }
          >
            <p>
              Compared at the same S$500 a month:{" "}
              {insights.topLever.label.charAt(0).toLowerCase() +
                insights.topLever.label.slice(1)}{" "}
              closes{" "}
              <strong className="tabular-nums text-navy">
                {formatSGD(insights.topLever.gapClosed)}
              </strong>{" "}
              of the gap by age {targetFireAge}
              {otherLever
                ? `, while ${otherLever.label.charAt(0).toLowerCase() + otherLever.label.slice(1)} closes ${formatSGD(otherLever.gapClosed)}`
                : ""}
              . Every S$100 a month of retirement spending needs about{" "}
              <strong className="tabular-nums text-navy">
                {perHundredMonthly !== null ? formatSGD(perHundredMonthly) : "—"}
              </strong>{" "}
              of Freedom Number at a {formatPct(withdrawalRate)} withdrawal
              rate — which is why the spending side usually moves the
              answer most.
            </p>
            {longerLever && results.gap > 0 && (
              <p>
                For scale, giving it 2 more years closes{" "}
                {formatSGD(longerLever.gapClosed)} of the gap — time is
                powerful too, but it is not the same effort as S$500 a
                month, so it is not ranked against them.
              </p>
            )}
          </TopLeverPanel>

          <WhatIfPanel
            headlineLabel={`Scenario Freedom Age${whatIfModified ? "" : " (your current plan)"}`}
            headlineValue={
              scenario.fireAge !== null
                ? `Age ${scenario.fireAge}`
                : "Not reached by 100"
            }
            headlineDetail={`Freedom Number ${formatSGD(scenario.number)} · ${
              scenario.gap > 0
                ? `${formatSGD(scenario.gap)} short at age ${scenario.measuredAtAge}`
                : `covered by age ${scenario.measuredAtAge}`
            } · ${ageDeltaText(results.fireAge, scenario.fireAge)}.`}
            isModified={whatIfModified}
            onReset={() => {
              setWhatIfExtraMonthly(0);
              setWhatIfSpendCutMonthly(0);
              setWhatIfLaterYears(0);
            }}
          >
            <WhatIfSlider
              id="whatif-invest"
              label="Invest extra each month"
              valueDisplay={`${formatSGD(whatIfExtraMonthly)}/mo`}
              min={0}
              max={extraMonthlySliderMax}
              step={100}
              value={whatIfExtraMonthly}
              onChange={setWhatIfExtraMonthly}
            />
            <WhatIfSlider
              id="whatif-spend"
              label="Spend less each month in retirement"
              valueDisplay={`${formatSGD(whatIfSpendCutMonthly)}/mo`}
              min={0}
              max={spendCutSliderMax}
              step={100}
              value={whatIfSpendCutMonthly}
              onChange={setWhatIfSpendCutMonthly}
            />
            <WhatIfSlider
              id="whatif-later"
              label="Measure the gap later"
              valueDisplay={`${whatIfLaterYears} ${whatIfLaterYears === 1 ? "year" : "years"}`}
              min={0}
              max={5}
              step={1}
              value={whatIfLaterYears}
              onChange={setWhatIfLaterYears}
              hint={`Gap is measured at age ${scenario.measuredAtAge} instead of ${targetFireAge}.`}
            />
          </WhatIfPanel>

          <NextActions
            actions={[
              // Branch on the gap first: extraMonthly is also null
              // when no investing time remains (e.g. age 80, target
              // 80) with a gap still open, and that must never read
              // as "covered / protect the plan".
              results.gap <= 0
                ? {
                    title: `${formatFundedPercent(results.funded)} funded — protect the plan`,
                    detail: `Your projected portfolio at age ${targetFireAge} is ${formatSGD(portfolioAtTarget)} against a Freedom Number of ${formatSGD(results.number)}. The question shifts from reaching the number to what the money is for.`,
                    href: "/articles/when-you-have-enough-money-what-are-you-optimising-for",
                    linkLabel: "When you have enough money, what are you optimising for?",
                  }
                : insights.extraMonthlyToCloseGap !== null
                  ? {
                      title: `Close the gap by age ${targetFireAge}: invest about ${formatSGD(insights.extraMonthlyToCloseGap)} more a month`,
                      detail: `On top of your current ${formatSGD(annualInvestment)} a year, that is what the projection needs to reach ${formatSGD(results.number)} by age ${targetFireAge} at your assumed ${formatPct(expectedReturn)} return. Try it on the slider above to see the Freedom Age move.`,
                      href: "/articles/how-much-wealth-retire-singapore",
                      linkLabel: "How much wealth do you need to retire in Singapore?",
                    }
                  : {
                      title: `No investing time remains before age ${targetFireAge}: the gap is ${formatSGD(results.gap)}`,
                      detail: `Your projected portfolio at age ${targetFireAge} is ${formatSGD(portfolioAtTarget)} against a Freedom Number of ${formatSGD(results.number)}, and extra monthly investing cannot close that by an age that has already arrived. The remaining levers are spending less in retirement (below), a later target age, or a lump sum added today.`,
                      href: "/articles/how-much-wealth-retire-singapore",
                      linkLabel: "How much wealth do you need to retire in Singapore?",
                    },
              results.gap > 0
                ? {
                    // Ceil, never round down: the named cut must
                    // actually close the gap, not fall a dollar short.
                    title: `Or trim spending by ${formatSGD(Math.ceil(insights.spendCutMonthlyToCloseGap))} a month`,
                    detail: `That brings the Freedom Number down to your projected ${formatSGD(portfolioAtTarget)} at age ${targetFireAge}, with no extra investing. Which lifestyle that buys is the real decision.`,
                    href: "/articles/fat-fire-vs-lean-fire",
                    linkLabel: "Fat FIRE vs Lean FIRE: what each lifestyle costs",
                  }
                : {
                    title: `Stress-test spending: S$100/mo needs ${perHundredMonthly !== null ? formatSGD(perHundredMonthly) : "—"} more`,
                    detail: `At a ${formatPct(withdrawalRate)} withdrawal rate, small lifestyle changes move the Freedom Number a lot. Use the spending slider above to see how much cushion you really have.`,
                    href: "/articles/fat-fire-vs-lean-fire",
                    linkLabel: "Fat FIRE vs Lean FIRE: what each lifestyle costs",
                  },
            ]}
          />

          <p className="mt-5 text-center text-sm text-slate">
            Educational estimate — not financial advice.
          </p>

          {/* Disclaimer — inside the results area, as required. */}
          <Disclosure title="Important information" className="mt-8">
            <aside
              aria-label="Calculator disclaimer"
            >
              <p className="text-sm leading-relaxed text-slate">{DISCLAIMER}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate">
                Read our{" "}
                <Link
                  href="/legal/disclaimer"
                  className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
                >
                  Financial Disclaimer
                </Link>
                .
              </p>
            </aside>
          </Disclosure>

          {/* Chart */}
          <Disclosure
            title="Portfolio by age"
            detail="Projected in today's dollars"
          >
            <h3 className="sr-only">Portfolio by age</h3>
            <p className="mt-1 text-sm text-slate">
              Projected in today&apos;s dollars, at your assumed return and
              inflation. Contributions stop once the Freedom Number is
              reached; after that the line grows by return alone.
            </p>
            <FireChart
              series={results.series}
              freedomNumber={results.number}
              currentAge={currentAge}
              targetFireAge={targetFireAge}
              fireAge={results.fireAge}
            />
          </Disclosure>

          {/* Scenario comparison */}
          <Disclosure
            title="How the number changes with lifestyle"
            detail="Same assumptions, different spending"
          >
            <h3 className="sr-only">
              How the number changes with lifestyle
            </h3>
            <p className="mt-1 text-sm text-slate">
              Same assets, investing and assumptions — only the annual spending
              changes.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead>
                  <tr className="border-b border-sage text-slate">
                    <th scope="col" className="py-2 pr-3 font-bold">Lifestyle</th>
                    <th scope="col" className="py-2 pr-3 font-bold">Spending / year</th>
                    <th scope="col" className="py-2 pr-3 font-bold">Freedom Number</th>
                    <th scope="col" className="py-2 font-bold">Freedom Age</th>
                  </tr>
                </thead>
                <tbody>
                  {results.scenarios.map((s) => (
                    <tr
                      key={s.id}
                      className={`border-b border-sage/60 last:border-0 ${
                        s.id === lifestyleId ? "font-bold text-navy" : "text-slate"
                      }`}
                    >
                      <td className="py-2.5 pr-3">
                        {s.label}
                        {s.id === lifestyleId && (
                          <span className="ml-2 rounded-full bg-emerald/10 px-2 py-0.5 text-xs font-bold text-emerald-dark">
                            Yours
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pr-3">{formatSGD(s.spending)}</td>
                      <td className="py-2.5 pr-3">{formatSGD(s.number)}</td>
                      <td className="py-2.5">
                        {s.fireAge !== null ? `Age ${s.fireAge}` : "Not reached by 100"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Disclosure>

          {/* Assumptions */}
          <Disclosure
            title="What these figures assume"
            detail={`${formatPct(expectedReturn)} return · ${formatPct(inflation)} inflation · ${formatPct(withdrawalRate)} withdrawal`}
          >
            <h3 className="sr-only">What these figures assume</h3>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate">
              <li>
                Expected return {formatPct(expectedReturn)} a year before
                inflation; inflation {formatPct(inflation)} a year. Figures
                are shown in today&apos;s dollars — the return is adjusted for
                inflation in the projection.
              </li>
              <li>
                You invest {formatSGD(annualInvestment)} a year, every year
                until retirement, and the amount stays the same in real terms.
              </li>
              <li>
                Withdrawal rate {formatPct(withdrawalRate)} a year in
                retirement.
              </li>
              <li>CPF is not included in these figures.</li>
              <li>
                Your home and other property equity are not included — only
                liquid / investable assets count toward the number.
              </li>
              <li>
                One income stream and one annual investment amount (this
                version does not model multiple income streams, tax or estate
                planning).
              </li>
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-slate">
              <Link
                href="/fire-and-freedom"
                className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
              >
                Read about FIRE &amp; Freedom
              </Link>{" "}
              or{" "}
              <Link
                href="/articles"
                className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
              >
                browse the articles
              </Link>
              .
            </p>
          </Disclosure>

          {/* Take your plan with you — export card, before the page Disclaimer */}
          <Disclosure
            title="Save or share your results"
            detail="Download, copy or clear your figures"
          >
            <ExportCard
              plain
              buildExport={buildFireExport}
              onClearAll={resetAll}
              calculatorType="comprehensive"
            />
          </Disclosure>
        </section>
      )}

      {/* Navigation */}
      <div className="mt-12 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        {step !== 1 && (
          <button
            type="button"
            onClick={() =>
              goToStep(
                step === "results"
                  ? 4
                  : ((step - 1) as Exclude<Step, "results">),
              )
            }
            className={buttonClasses({ variant: "secondary", size: "lg", className: "pressable" })}
          >
            <ChevronLeftIcon className="mr-2 inline-block align-[-3px]" />
            Back
          </button>
        )}
        {step !== "results" ? (
          <button
            type="button"
            onClick={() =>
              goToStep(step === 4 ? "results" : ((step + 1) as Step))
            }
            className={buttonClasses({ variant: "primary", size: "lg", className: "pressable sm:ml-auto" })}
          >
            {step === 4 ? "See your results" : "Continue"}
            <ChevronRightIcon className="ml-2 inline-block align-[-3px]" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStep(1)}
            className={buttonClasses({ variant: "secondary", size: "lg", className: "pressable sm:ml-auto" })}
          >
            <ResetIcon className="mr-2 inline-block align-[-3px]" />
            Start again
          </button>
        )}
      </div>
    </div>
  );
}
