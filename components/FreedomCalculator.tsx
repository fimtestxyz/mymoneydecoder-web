"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AGE_LIMITS,
  ASSUMPTION_LIMITS,
  COUNTRIES,
  EMPLOYMENT_STATUSES,
  EXPENSE_CATEGORIES,
  FREEDOM_DEFAULTS,
  LONGEVITY_LIMITS,
  MARITAL_STATUSES,
  PROJECTION_HORIZON_AGE,
} from "@/config/freedom-assumptions";
import {
  calculateFreedom,
  projectPortfolio,
  type FreedomInputs,
} from "@/lib/freedom-calculator";
import {
  isValidFreedomResult,
  trackFreedomCalculatorCompleted,
  trackFreedomCalculatorOpened,
  trackFreedomCalculatorResultViewed,
  trackFreedomCalculatorStarted,
  trackFreedomReportPreview,
  trackFreedomStepCompleted,
} from "@/lib/analytics";
import AnimatedNumber from "@/components/AnimatedNumber";
import FreedomChart from "@/components/FreedomChart";
import MoneyInput from "@/components/MoneyInput";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ResetIcon,
} from "@/components/icons";
import {
  ExportCard,
  type ExportSpec,
} from "@/components/CalculatorExport";
import { buildCarryForwardPayload } from "@/lib/blueprint-questionnaire/carryforward";
import {
  CARRYFORWARD_KEY,
  writeStorage,
} from "@/lib/blueprint-questionnaire/storage";

const DISCLAIMER =
  "This calculator provides illustrative estimates for educational purposes only. It does not constitute financial, investment, tax or legal advice.";

function formatSGD(value: number): string {
  return `S$${Math.round(value).toLocaleString("en-SG")}`;
}

function formatPct(value: number): string {
  const pct = value * 100;
  return `${pct.toFixed(pct % 1 === 0 ? 0 : 1)}%`;
}

function formatAge(age: number | null): string {
  return age === null ? "Not reached by 100" : `Age ${age}`;
}

type Step = 1 | 2 | 3 | 4 | 5 | 6 | "results";

const STEP_LABELS: Record<number, string> = {
  1: "Intro",
  2: "Personal",
  3: "Income",
  4: "Expenses",
  5: "Assets",
  6: "Assumptions",
};

const inputClass =
  "w-full rounded-lg border border-sage bg-white px-4 py-3.5 text-lg text-navy focus:border-emerald focus:outline-none";
const labelClass = "font-display text-base font-bold text-navy";
const hintClass = "mt-1 text-sm text-slate";
const sectionClass = "mt-6 space-y-8";

function MoneyField({
  id,
  label,
  value,
  onChange,
  hint,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {hint ? <p className={hintClass}>{hint}</p> : null}
      <div className="mt-3 flex items-center gap-2">
        <span aria-hidden="true" className="text-lg font-bold text-navy">
          S$
        </span>
        <MoneyInput
          id={id}
          value={value}
          onChange={onChange}
          ariaLabel={label}
        />
      </div>
    </div>
  );
}

function SliderField({
  id,
  label,
  display,
  min,
  max,
  step,
  value,
  onChange,
  hint,
}: {
  id: string;
  label: string;
  display: string;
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
        className="flex items-baseline justify-between font-display text-base font-bold text-navy"
      >
        <span>{label}</span>
        <span className="text-2xl">{display}</span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="fire-slider mt-3 w-full"
      />
      {hint ? <p className="mt-2 text-sm text-slate">{hint}</p> : null}
    </div>
  );
}

export default function FreedomCalculator() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  // The results shimmer plays once, the first time the results appear.
  const [resultsShimmerDone, setResultsShimmerDone] = useState(false);

  // Step 2 — Personal
  const [currentAge, setCurrentAge] = useState<number>(
    FREEDOM_DEFAULTS.currentAge,
  );
  const [targetFreedomAge, setTargetFreedomAge] = useState<number>(
    FREEDOM_DEFAULTS.targetFreedomAge,
  );
  const [country, setCountry] = useState<string>("Singapore");
  const [maritalStatus, setMaritalStatus] = useState<string>(
    "Married / partnered",
  );
  const [dependants, setDependants] = useState<number>(2);
  const [employmentStatus, setEmploymentStatus] = useState<string>(
    "Employed full-time",
  );

  // Step 3 — Income (stored monthly; the period toggle only changes display)
  const [incomePeriod, setIncomePeriod] = useState<"monthly" | "annual">(
    "monthly",
  );
  const [monthlyTakeHome, setMonthlyTakeHome] = useState<number>(
    FREEDOM_DEFAULTS.monthlyTakeHome,
  );
  const [monthlyOtherActive, setMonthlyOtherActive] = useState<number>(
    FREEDOM_DEFAULTS.monthlyOtherActiveIncome,
  );
  const [monthlyDividends, setMonthlyDividends] = useState<number>(
    FREEDOM_DEFAULTS.monthlyDividends,
  );
  const [monthlyInterest, setMonthlyInterest] = useState<number>(
    FREEDOM_DEFAULTS.monthlyInterest,
  );
  const [monthlyRental, setMonthlyRental] = useState<number>(
    FREEDOM_DEFAULTS.monthlyRental,
  );
  const [monthlyBusiness, setMonthlyBusiness] = useState<number>(
    FREEDOM_DEFAULTS.monthlyBusiness,
  );
  const [monthlyOtherPassive, setMonthlyOtherPassive] = useState<number>(
    FREEDOM_DEFAULTS.monthlyOtherPassive,
  );

  // Step 4 — Expenses
  const [expenseMode, setExpenseMode] = useState<"known" | "estimate">(
    "known",
  );
  const [knownMonthly, setKnownMonthly] = useState<number>(
    FREEDOM_DEFAULTS.monthlyCurrentSpending,
  );
  const [categories, setCategories] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      EXPENSE_CATEGORIES.map((c) => [c.id, c.defaultMonthly]),
    ),
  );
  const [desiredMonthly, setDesiredMonthly] = useState<number>(
    FREEDOM_DEFAULTS.monthlyCurrentSpending,
  );
  const [desiredEdited, setDesiredEdited] = useState(false);
  const [essentialMonthly, setEssentialMonthly] = useState<number>(
    FREEDOM_DEFAULTS.monthlyCurrentSpending,
  );
  const [essentialEdited, setEssentialEdited] = useState(false);

  // Step 5 — Assets & liabilities
  const [cash, setCash] = useState<number>(FREEDOM_DEFAULTS.cash);
  const [investments, setInvestments] = useState<number>(
    FREEDOM_DEFAULTS.investments,
  );
  const [cpf, setCpf] = useState<number>(FREEDOM_DEFAULTS.cpf);
  const [primaryResidence, setPrimaryResidence] = useState<number>(
    FREEDOM_DEFAULTS.primaryResidenceValue,
  );
  const [investmentProperty, setInvestmentProperty] = useState<number>(
    FREEDOM_DEFAULTS.investmentPropertyValue,
  );
  const [otherProperty, setOtherProperty] = useState<number>(
    FREEDOM_DEFAULTS.otherPropertyValue,
  );
  const [businessValue, setBusinessValue] = useState<number>(
    FREEDOM_DEFAULTS.businessValue,
  );
  const [otherAssets, setOtherAssets] = useState<number>(
    FREEDOM_DEFAULTS.otherAssets,
  );
  const [mortgage, setMortgage] = useState<number>(FREEDOM_DEFAULTS.mortgage);
  const [otherLoans, setOtherLoans] = useState<number>(
    FREEDOM_DEFAULTS.otherLoans,
  );
  const [creditCardDebt, setCreditCardDebt] = useState<number>(
    FREEDOM_DEFAULTS.creditCardDebt,
  );
  const [otherLiabilities, setOtherLiabilities] = useState<number>(
    FREEDOM_DEFAULTS.otherLiabilities,
  );

  // Step 6 — Assumptions
  const [inflation, setInflation] = useState<number>(
    FREEDOM_DEFAULTS.inflation,
  );
  const [returnBefore, setReturnBefore] = useState<number>(
    FREEDOM_DEFAULTS.returnBefore,
  );
  const [returnDuring, setReturnDuring] = useState<number>(
    FREEDOM_DEFAULTS.returnDuring,
  );
  const [longevityAge, setLongevityAge] = useState<number>(
    FREEDOM_DEFAULTS.longevityAge,
  );

  const [planNoteShown, setPlanNoteShown] = useState(false);
  const completedTracked = useRef(false);
  const startedTracked = useRef(false);
  const resultViewTracked = useRef(false);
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
    trackFreedomCalculatorOpened();
  }, []);

  const estimatedMonthly = useMemo(
    () =>
      EXPENSE_CATEGORIES.reduce(
        (sum, c) => sum + (categories[c.id] ?? 0),
        0,
      ),
    [categories],
  );
  const monthlySpending =
    expenseMode === "known" ? knownMonthly : estimatedMonthly;

  // Desired and essential spending default to current spending until the
  // user changes them directly. Adjusted during render, not in an
  // effect: React re-renders immediately with the synced value and
  // bails out when it is unchanged, so this cannot loop — and the
  // figures below in this same render always see the synced values.
  if (!desiredEdited && desiredMonthly !== monthlySpending) {
    setDesiredMonthly(monthlySpending);
  }
  if (!essentialEdited && essentialMonthly !== monthlySpending) {
    setEssentialMonthly(monthlySpending);
  }

  const monthlyPassive =
    monthlyDividends +
    monthlyInterest +
    monthlyRental +
    monthlyBusiness +
    monthlyOtherPassive;
  const annualActiveIncome = (monthlyTakeHome + monthlyOtherActive) * 12;
  const annualPassiveIncome = monthlyPassive * 12;
  const annualCurrentSpending = monthlySpending * 12;
  const annualDesiredSpending = desiredMonthly * 12;
  const annualInvestment = Math.max(
    0,
    annualActiveIncome + annualPassiveIncome - annualCurrentSpending,
  );

  const engineInputs: FreedomInputs = useMemo(
    () => ({
      currentAge,
      targetFreedomAge,
      annualActiveIncome,
      annualPassiveIncome,
      annualCurrentSpending,
      annualDesiredSpending,
      essentialMonthlyExpenses: essentialMonthly,
      cash,
      investments,
      cpf,
      primaryResidenceValue: primaryResidence,
      investmentPropertyValue: investmentProperty,
      otherPropertyValue: otherProperty,
      businessValue,
      otherAssets,
      mortgage,
      otherLoans,
      creditCardDebt,
      otherLiabilities,
      inflation,
      returnBefore,
      returnDuring,
      longevityAge,
      annualInvestment,
    }),
    [
      currentAge,
      targetFreedomAge,
      annualActiveIncome,
      annualPassiveIncome,
      annualCurrentSpending,
      annualDesiredSpending,
      essentialMonthly,
      cash,
      investments,
      cpf,
      primaryResidence,
      investmentProperty,
      otherProperty,
      businessValue,
      otherAssets,
      mortgage,
      otherLoans,
      creditCardDebt,
      otherLiabilities,
      inflation,
      returnBefore,
      returnDuring,
      longevityAge,
      annualInvestment,
    ],
  );

  const results = useMemo(
    () => calculateFreedom(engineInputs),
    [engineInputs],
  );

  // Complete fires once per run, and only on genuine success:
  // step === "results" AND the results are finite/valid (the
  // validity gate lives in trackFreedomCalculatorCompleted in
  // lib/analytics.ts — an invalid result fires nothing, legacy
  // events included). resetAll() below deliberately does NOT reset
  // completedTracked: it keeps the user on the results step, so
  // clearing the form must not re-fire a completion.
  // calculator_result_view fires once on first entry to results,
  // regardless of validity — the user saw the results, even if the
  // numbers did not validate as a completion.
  useEffect(() => {
    if (step !== "results") return;
    if (!resultViewTracked.current) {
      resultViewTracked.current = true;
      trackFreedomCalculatorResultViewed();
    }
    if (completedTracked.current) return;
    const params = {
      freedom_score: results.score.total,
      freedom_number: Math.round(results.freedomNumber),
      freedom_age: results.projectedFreedomAge,
    };
    // Only mark the run as tracked once the result is valid — an
    // invalid first render must not burn the single completion.
    if (!isValidFreedomResult(params)) return;
    completedTracked.current = true;
    trackFreedomCalculatorCompleted(params);
  }, [step, results]);

  // Single 300ms shimmer across the results panel on first appearance.
  useEffect(() => {
    if (step !== "results" || resultsShimmerDone) return;
    const timer = setTimeout(() => setResultsShimmerDone(true), 350);
    return () => clearTimeout(timer);
  }, [step, resultsShimmerDone]);

  function changeCurrentAge(age: number) {
    const clamped = Math.min(
      AGE_LIMITS.current.max,
      Math.max(AGE_LIMITS.current.min, age),
    );
    setCurrentAge(clamped);
    if (targetFreedomAge <= clamped) setTargetFreedomAge(clamped + 1);
  }

  // Step navigation — the single funnel for Continue. Leaving a
  // numbered step fires calculator_step_complete (+ legacy
  // step_completed) with the direction; leaving step 1 also fires
  // calculator_start once per page load. Back uses goBack() below
  // so back-steps are tracked too (previously raw setStep, invisible).
  // "Start again" from results uses raw setStep(1): a reset, not a
  // step move, so it fires nothing.
  function goTo(next: Step) {
    if (typeof step === "number") trackFreedomStepCompleted(step, "forward");
    if (step === 1 && !startedTracked.current) {
      startedTracked.current = true;
      trackFreedomCalculatorStarted();
    }
    setStep(next);
  }

  function goBack() {
    if (typeof step === "number") trackFreedomStepCompleted(step, "back");
    setStep(
      step === "results" ? 6 : ((step - 1) as Exclude<Step, "results">),
    );
  }

  // Clear all (ExportCard): reset every field to its default. The results
  // recompute from the defaults; the user stays on the results step.
  function resetAll() {
    setCurrentAge(FREEDOM_DEFAULTS.currentAge);
    setTargetFreedomAge(FREEDOM_DEFAULTS.targetFreedomAge);
    setCountry("Singapore");
    setMaritalStatus("Married / partnered");
    setDependants(2);
    setEmploymentStatus("Employed full-time");
    setIncomePeriod("monthly");
    setMonthlyTakeHome(FREEDOM_DEFAULTS.monthlyTakeHome);
    setMonthlyOtherActive(FREEDOM_DEFAULTS.monthlyOtherActiveIncome);
    setMonthlyDividends(FREEDOM_DEFAULTS.monthlyDividends);
    setMonthlyInterest(FREEDOM_DEFAULTS.monthlyInterest);
    setMonthlyRental(FREEDOM_DEFAULTS.monthlyRental);
    setMonthlyBusiness(FREEDOM_DEFAULTS.monthlyBusiness);
    setMonthlyOtherPassive(FREEDOM_DEFAULTS.monthlyOtherPassive);
    setExpenseMode("known");
    setKnownMonthly(FREEDOM_DEFAULTS.monthlyCurrentSpending);
    setCategories(
      Object.fromEntries(
        EXPENSE_CATEGORIES.map((c) => [c.id, c.defaultMonthly]),
      ),
    );
    setDesiredEdited(false);
    setEssentialEdited(false);
    setDesiredMonthly(FREEDOM_DEFAULTS.monthlyCurrentSpending);
    setEssentialMonthly(FREEDOM_DEFAULTS.monthlyCurrentSpending);
    setCash(FREEDOM_DEFAULTS.cash);
    setInvestments(FREEDOM_DEFAULTS.investments);
    setCpf(FREEDOM_DEFAULTS.cpf);
    setPrimaryResidence(FREEDOM_DEFAULTS.primaryResidenceValue);
    setInvestmentProperty(FREEDOM_DEFAULTS.investmentPropertyValue);
    setOtherProperty(FREEDOM_DEFAULTS.otherPropertyValue);
    setBusinessValue(FREEDOM_DEFAULTS.businessValue);
    setOtherAssets(FREEDOM_DEFAULTS.otherAssets);
    setMortgage(FREEDOM_DEFAULTS.mortgage);
    setOtherLoans(FREEDOM_DEFAULTS.otherLoans);
    setCreditCardDebt(FREEDOM_DEFAULTS.creditCardDebt);
    setOtherLiabilities(FREEDOM_DEFAULTS.otherLiabilities);
    setInflation(FREEDOM_DEFAULTS.inflation);
    setReturnBefore(FREEDOM_DEFAULTS.returnBefore);
    setReturnDuring(FREEDOM_DEFAULTS.returnDuring);
    setLongevityAge(FREEDOM_DEFAULTS.longevityAge);
    setPlanNoteShown(false);
  }

  // Export (built fresh on every click, so it always reflects the numbers
  // on screen right now). Results first, then one section per wizard
  // step, every figure comma-formatted; the shared module adds the
  // brand header, title, date and disclaimer.
  function buildFreedomExport(): ExportSpec {
    const lines: string[] = [
      `Your Freedom Score: ${results.score.total} / 100 — ${results.score.band.label}`,
      `Freedom Number: ${formatSGD(results.freedomNumber)}`,
      `Projected Freedom Age: ${
        projectedAge !== null
          ? `Age ${projectedAge}${freedomYear !== null ? ` · ${freedomYear}` : ""}`
          : "Not reached by 100"
      }`,
      `Freedom Gap: ${
        results.freedomGap > 0
          ? `${formatSGD(results.freedomGap)} short`
          : "Covered"
      }`,
      `Passive Income Coverage: ${Math.round(results.passiveCoverage * 100)}%`,
      `Emergency Liquidity: ${
        results.emergencyMonths === null
          ? "—"
          : `${results.emergencyMonths.toFixed(1)} months`
      }`,
      `Investable Assets: ${formatSGD(results.investableAssets)}`,
      `Net Worth: ${formatSGD(results.netWorth)}`,
      "",
      // One section per wizard step that holds data (Step 1 Intro has
      // no inputs, so it is skipped), in step order — the download
      // lists what the user saw on screen, step by step, after the
      // results. Same bullets and values as before, regrouped.
      "Step 2 — Personal:",
      `- Age now: ${currentAge}; age you would like to be free: ${targetFreedomAge}`,
      `- Country: ${country}; household: ${maritalStatus}; dependants: ${dependants}; employment: ${employmentStatus}`,
      "",
      "Step 3 — Income:",
      `- Monthly take-home income: ${formatSGD(monthlyTakeHome)}`,
      `- Other active income: ${formatSGD(monthlyOtherActive)} a month`,
      `- Passive income: dividends ${formatSGD(monthlyDividends)}, interest ${formatSGD(monthlyInterest)}, rental ${formatSGD(monthlyRental)}, business ${formatSGD(monthlyBusiness)}, other ${formatSGD(monthlyOtherPassive)} — ${formatSGD(monthlyPassive)} a month (${formatSGD(annualPassiveIncome)} a year)`,
      "",
      "Step 4 — Expenses:",
      `- Current monthly spending: ${formatSGD(monthlySpending)} a month (${formatSGD(annualCurrentSpending)} a year)${expenseMode === "estimate" ? " — estimated by category" : ""}`,
      `- Desired spending after freedom: ${formatSGD(desiredMonthly)} a month`,
      `- Essential monthly expenses: ${formatSGD(essentialMonthly)}`,
      "",
      "Step 5 — Assets & liabilities:",
      `- Cash: ${formatSGD(cash)}; investments: ${formatSGD(investments)}; CPF: ${formatSGD(cpf)}; other assets: ${formatSGD(otherAssets)}`,
      `- Primary residence: ${formatSGD(primaryResidence)}; investment property: ${formatSGD(investmentProperty)}; other property: ${formatSGD(otherProperty)}; business value: ${formatSGD(businessValue)}`,
      `- Mortgage: ${formatSGD(mortgage)}; other loans: ${formatSGD(otherLoans)}; credit card debt: ${formatSGD(creditCardDebt)}; other liabilities: ${formatSGD(otherLiabilities)}`,
      `- Investable assets: ${formatSGD(results.investableAssets)}; total liabilities: ${formatSGD(results.totalLiabilities)}; net worth: ${formatSGD(results.netWorth)}`,
      "",
      "Step 6 — Assumptions:",
      `- Inflation ${formatPct(inflation)} a year; investment return ${formatPct(returnBefore)} a year before freedom, ${formatPct(returnDuring)} a year during freedom`,
      `- Plan until age ${longevityAge}`,
      `- You invest ${formatSGD(annualInvestment)} a year while working`,
    ];
    return {
      title: "My Freedom Plan",
      filename: "My Freedom Plan — MyMoneyDecoder.html",
      lines,
    };
  }

  const stepNumber = step === "results" ? 7 : step;
  const projectedAge = results.projectedFreedomAge;
  const freedomYear =
    projectedAge !== null && currentYear !== null
      ? currentYear + (projectedAge - currentAge)
      : null;
  const chartEnd = Math.min(
    PROJECTION_HORIZON_AGE,
    Math.max(targetFreedomAge, projectedAge ?? targetFreedomAge) + 5,
  );
  const series = useMemo(
    () => projectPortfolio(engineInputs, chartEnd),
    [engineInputs, chartEnd],
  );
  const incomePeriodLabel = incomePeriod === "monthly" ? "month" : "year";

  // Income fields are stored monthly; this converts for display and back.
  function incomeDisplay(monthly: number): number {
    return incomePeriod === "annual" ? monthly * 12 : monthly;
  }
  function incomeFromDisplay(display: number): number {
    return incomePeriod === "annual"
      ? Math.max(0, Math.round(display / 12))
      : Math.max(0, display);
  }

  return (
    <div>
      {/* Progress */}
      <p className="text-sm font-bold text-slate" aria-live="polite">
        {step === "results"
          ? "Your results"
          : `Step ${step} of 6 — ${STEP_LABELS[step]}`}
        {" · "}About 3–5 minutes
      </p>
      <ol
        aria-label="Calculator steps"
        className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate"
      >
        {([1, 2, 3, 4, 5, 6] as const).map((n) => (
          <li key={n} className="flex items-center gap-2">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full ${
                stepNumber >= n
                  ? "bg-emerald text-ivory"
                  : "bg-sage/60 text-navy"
              }`}
            >
              {n}
            </span>
            <span className={stepNumber >= n ? "text-navy" : ""}>
              {STEP_LABELS[n]}
            </span>
            {n < 6 && (
              <span aria-hidden="true" className="text-slate/40">
                ›
              </span>
            )}
          </li>
        ))}
        <li className="flex items-center gap-2">
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full ${
              step === "results"
                ? "bg-emerald text-ivory"
                : "bg-sage/60 text-navy"
            }`}
          >
            7
          </span>
          <span className={step === "results" ? "text-navy" : ""}>
            Results
          </span>
        </li>
      </ol>

      {/* Step 1 — Intro */}
      {step === 1 && (
        <section aria-labelledby="step-1-heading" className="mt-8">
          <h2
            id="step-1-heading"
            className="font-display text-2xl font-extrabold text-navy"
          >
            How financially free are you?
          </h2>
          <p className="mt-3 text-lg leading-relaxed text-slate">
            Get your personalised Freedom Score and discover how close you
            are to having the freedom to choose whether you work.
          </p>
          <ul className="mt-6 space-y-3 text-base leading-relaxed text-slate">
            <li>
              <strong className="text-navy">Your Freedom Score</strong> — one
              number, 0–100, showing where you stand today.
            </li>
            <li>
              <strong className="text-navy">Your Freedom Number</strong> — the
              investable assets needed to support the lifestyle you want.
            </li>
            <li>
              <strong className="text-navy">Your Projected Freedom Age</strong>{" "}
              — when you could potentially become work-optional.
            </li>
            <li>
              <strong className="text-navy">Your next 3 moves</strong> — the
              actions most likely to move you closer.
            </li>
          </ul>
          <p className="mt-6 text-sm leading-relaxed text-slate">
            What you enter stays in your browser — the calculation
            happens here, and your inputs are never sent to us. These are
            illustrative estimates for education, not a plan and not
            advice.
          </p>
        </section>
      )}

      {/* Step 2 — Personal */}
      {step === 2 && (
        <section aria-labelledby="step-2-heading" className="mt-8">
          <h2
            id="step-2-heading"
            className="font-display text-2xl font-extrabold text-navy"
          >
            A little about you
          </h2>
          <div className={sectionClass}>
            <SliderField
              id="current-age"
              label="Your age now"
              display={`${currentAge}`}
              min={AGE_LIMITS.current.min}
              max={AGE_LIMITS.current.max}
              step={1}
              value={currentAge}
              onChange={changeCurrentAge}
              hint="Between 18 and 80."
            />
            <SliderField
              id="target-age"
              label="Age you would like to be financially free"
              display={`${targetFreedomAge}`}
              min={Math.max(AGE_LIMITS.target.min, currentAge + 1)}
              max={AGE_LIMITS.target.max}
              step={1}
              value={targetFreedomAge}
              onChange={(v) => setTargetFreedomAge(v)}
              hint="The age you would like to be able to choose whether you work. It stays after your current age."
            />
            <div>
              <label htmlFor="country" className={labelClass}>
                Country
              </label>
              <select
                id="country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className={`${inputClass} mt-3`}
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <p className={hintClass}>
                Singapore is the default market; the calculator works with
                S$ figures wherever you are.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="marital-status" className={labelClass}>
                  Household status
                </label>
                <select
                  id="marital-status"
                  value={maritalStatus}
                  onChange={(e) => setMaritalStatus(e.target.value)}
                  className={`${inputClass} mt-3`}
                >
                  {MARITAL_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="dependants" className={labelClass}>
                  Number of dependants
                </label>
                <div className="mt-3">
                  <MoneyInput
                    id="dependants"
                    value={dependants}
                    onChange={(v) =>
                      setDependants(Math.min(10, Math.max(0, Math.round(v))))
                    }
                    ariaLabel="Number of dependants"
                  />
                </div>
              </div>
            </div>
            <div>
              <label htmlFor="employment-status" className={labelClass}>
                Employment status <span className="font-normal">(optional)</span>
              </label>
              <select
                id="employment-status"
                value={employmentStatus}
                onChange={(e) => setEmploymentStatus(e.target.value)}
                className={`${inputClass} mt-3`}
              >
                {EMPLOYMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>
      )}

      {/* Step 3 — Income */}
      {step === 3 && (
        <section aria-labelledby="step-3-heading" className="mt-8">
          <h2
            id="step-3-heading"
            className="font-display text-2xl font-extrabold text-navy"
          >
            What comes in each month?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            Enter amounts per month or per year — the calculator standardises
            everything to annual amounts.
          </p>
          <div
            className="mt-4 flex gap-2"
            role="group"
            aria-label="Income period"
          >
            {(["monthly", "annual"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setIncomePeriod(p)}
                aria-pressed={incomePeriod === p}
                className={`rounded-full border px-5 py-2.5 font-display text-base font-bold ${
                  incomePeriod === p
                    ? "border-emerald bg-emerald text-ivory"
                    : "border-sage bg-white text-navy hover:border-emerald/60"
                }`}
              >
                Per {p === "monthly" ? "month" : "year"}
              </button>
            ))}
          </div>
          <div className={sectionClass}>
            <MoneyField
              id="take-home"
              label={`Monthly take-home income (S$ / ${incomePeriodLabel})`}
              value={incomeDisplay(monthlyTakeHome)}
              onChange={(v) => setMonthlyTakeHome(incomeFromDisplay(v))}
              hint="After tax and CPF."
            />
            <MoneyField
              id="other-active"
              label={`Other monthly income (S$ / ${incomePeriodLabel})`}
              value={incomeDisplay(monthlyOtherActive)}
              onChange={(v) => setMonthlyOtherActive(incomeFromDisplay(v))}
              hint="Side income, bonuses averaged out, or anything else active."
            />
            <div>
              <p className={labelClass}>Passive / recurring income</p>
              <p className={hintClass}>
                Income that does not depend on you working — it keeps coming
                whether or not you show up.
              </p>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <MoneyField
                  id="dividends"
                  label={`Dividends (S$ / ${incomePeriodLabel})`}
                  value={incomeDisplay(monthlyDividends)}
                  onChange={(v) => setMonthlyDividends(incomeFromDisplay(v))}
                />
                <MoneyField
                  id="interest"
                  label={`Interest (S$ / ${incomePeriodLabel})`}
                  value={incomeDisplay(monthlyInterest)}
                  onChange={(v) => setMonthlyInterest(incomeFromDisplay(v))}
                />
                <MoneyField
                  id="rental"
                  label={`Rental income (S$ / ${incomePeriodLabel})`}
                  value={incomeDisplay(monthlyRental)}
                  onChange={(v) => setMonthlyRental(incomeFromDisplay(v))}
                />
                <MoneyField
                  id="business-income"
                  label={`Business income (S$ / ${incomePeriodLabel})`}
                  value={incomeDisplay(monthlyBusiness)}
                  onChange={(v) => setMonthlyBusiness(incomeFromDisplay(v))}
                />
                <MoneyField
                  id="other-passive"
                  label={`Other recurring income (S$ / ${incomePeriodLabel})`}
                  value={incomeDisplay(monthlyOtherPassive)}
                  onChange={(v) => setMonthlyOtherPassive(incomeFromDisplay(v))}
                />
              </div>
              <p className="mt-4 rounded-lg bg-sage/50 px-4 py-3 text-sm text-navy">
                Total income:{" "}
                <strong>
                  {formatSGD(annualActiveIncome + annualPassiveIncome)} a
                  year
                </strong>{" "}
                — {formatSGD(annualPassiveIncome)} of it passive.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Step 4 — Expenses */}
      {step === 4 && (
        <section aria-labelledby="step-4-heading" className="mt-8">
          <h2
            id="step-4-heading"
            className="font-display text-2xl font-extrabold text-navy"
          >
            What goes out each month?
          </h2>
          <div
            className="mt-4 flex flex-wrap gap-2"
            role="group"
            aria-label="Spending estimate method"
          >
            <button
              type="button"
              onClick={() => setExpenseMode("known")}
              aria-pressed={expenseMode === "known"}
              className={`rounded-full border px-5 py-2.5 font-display text-base font-bold ${
                expenseMode === "known"
                  ? "border-emerald bg-emerald text-ivory"
                  : "border-sage bg-white text-navy hover:border-emerald/60"
              }`}
            >
              I know my monthly spending
            </button>
            <button
              type="button"
              onClick={() => setExpenseMode("estimate")}
              aria-pressed={expenseMode === "estimate"}
              className={`rounded-full border px-5 py-2.5 font-display text-base font-bold ${
                expenseMode === "estimate"
                  ? "border-emerald bg-emerald text-ivory"
                  : "border-sage bg-white text-navy hover:border-emerald/60"
              }`}
            >
              Help me estimate my spending
            </button>
          </div>
          <div className={sectionClass}>
            {expenseMode === "known" ? (
              <div>
                <SliderField
                  id="monthly-spending"
                  label="Current monthly household spending"
                  display={formatSGD(knownMonthly)}
                  min={0}
                  max={30000}
                  step={100}
                  value={Math.min(knownMonthly, 30000)}
                  onChange={(v) => setKnownMonthly(v)}
                  hint="Slider up to S$30,000 a month — type a larger figure below if needed."
                />
                <div className="mt-3 flex items-center gap-2">
                  <span aria-hidden="true" className="text-lg font-bold text-navy">
                    S$
                  </span>
                  <MoneyInput
                    value={knownMonthly}
                    onChange={(v) => setKnownMonthly(v)}
                    ariaLabel="Current monthly household spending, S$"
                  />
                </div>
              </div>
            ) : (
              <div>
                <p className={labelClass}>
                  Estimate your spending by category (S$ / month)
                </p>
                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  {EXPENSE_CATEGORIES.map((c) => (
                    <MoneyField
                      key={c.id}
                      id={`expense-${c.id}`}
                      label={c.label}
                      value={categories[c.id] ?? 0}
                      onChange={(v) =>
                        setCategories((prev) => ({ ...prev, [c.id]: v }))
                      }
                    />
                  ))}
                </div>
                <p className="mt-4 rounded-lg bg-sage/50 px-4 py-3 text-sm text-navy">
                  Estimated total:{" "}
                  <strong>{formatSGD(estimatedMonthly)} a month</strong> (
                  {formatSGD(estimatedMonthly * 12)} a year).
                </p>
              </div>
            )}
            <div>
              <SliderField
                id="desired-spending"
                label="Expected spending after financial freedom"
                display={formatSGD(desiredMonthly)}
                min={0}
                max={30000}
                step={100}
                value={Math.min(desiredMonthly, 30000)}
                onChange={(v) => {
                  setDesiredEdited(true);
                  setDesiredMonthly(v);
                }}
                hint="Defaults to your current spending. Retirement spending is often different — change it if yours will be."
              />
              <div className="mt-3 flex items-center gap-2">
                <span aria-hidden="true" className="text-lg font-bold text-navy">
                  S$
                </span>
                <MoneyInput
                  value={desiredMonthly}
                  onChange={(v) => {
                    setDesiredEdited(true);
                    setDesiredMonthly(v);
                  }}
                  ariaLabel="Expected monthly spending after financial freedom, S$"
                />
              </div>
            </div>
            <MoneyField
              id="essential-spending"
              label="Essential monthly expenses (S$)"
              value={essentialMonthly}
              onChange={(v) => {
                setEssentialEdited(true);
                setEssentialMonthly(v);
              }}
              hint="The must-pay part of your spending — housing, food, insurance and the like. Used to work out how many months your cash would cover."
            />
            {annualCurrentSpending >
              annualActiveIncome + annualPassiveIncome && (
              <p className="rounded-lg border border-gold bg-sage/50 px-4 py-3 text-sm leading-relaxed text-navy">
                Your spending is higher than your income right now, so
                nothing is being invested. That is fine to model — the
                results will show what closing the gap could do.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Step 5 — Assets & liabilities */}
      {step === 5 && (
        <section aria-labelledby="step-5-heading" className="mt-8">
          <h2
            id="step-5-heading"
            className="font-display text-2xl font-extrabold text-navy"
          >
            What do you own, and what do you owe?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            Leave anything that does not apply at S$0.
          </p>
          <div className={sectionClass}>
            <div>
              <p className={labelClass}>Liquid / investment assets</p>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <MoneyField
                  id="cash"
                  label="Cash"
                  value={cash}
                  onChange={setCash}
                />
                <MoneyField
                  id="investments"
                  label="Shares, ETFs, REITs, bonds & funds"
                  value={investments}
                  onChange={setInvestments}
                  hint="Singapore shares, overseas shares, ETFs, REITs, bonds and unit trusts combined."
                />
                <MoneyField
                  id="cpf"
                  label="CPF"
                  value={cpf}
                  onChange={setCpf}
                />
                <MoneyField
                  id="other-assets"
                  label="Other investments & assets"
                  value={otherAssets}
                  onChange={setOtherAssets}
                />
              </div>
            </div>
            <div>
              <p className={labelClass}>Property & business</p>
              <p className={hintClass}>
                Your home is not counted toward your Freedom Number — you
                cannot spend it — but it counts toward your net worth.
              </p>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <MoneyField
                  id="primary-residence"
                  label="Primary residence value"
                  value={primaryResidence}
                  onChange={setPrimaryResidence}
                />
                <MoneyField
                  id="investment-property"
                  label="Investment property value"
                  value={investmentProperty}
                  onChange={setInvestmentProperty}
                />
                <MoneyField
                  id="other-property"
                  label="Other property"
                  value={otherProperty}
                  onChange={setOtherProperty}
                />
                <MoneyField
                  id="business-value"
                  label="Business value"
                  value={businessValue}
                  onChange={setBusinessValue}
                />
              </div>
            </div>
            <div>
              <p className={labelClass}>Liabilities</p>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <MoneyField
                  id="mortgage"
                  label="Mortgage outstanding"
                  value={mortgage}
                  onChange={setMortgage}
                />
                <MoneyField
                  id="other-loans"
                  label="Other loans"
                  value={otherLoans}
                  onChange={setOtherLoans}
                />
                <MoneyField
                  id="credit-card"
                  label="Credit card / revolving debt"
                  value={creditCardDebt}
                  onChange={setCreditCardDebt}
                />
                <MoneyField
                  id="other-liabilities"
                  label="Other liabilities"
                  value={otherLiabilities}
                  onChange={setOtherLiabilities}
                />
              </div>
            </div>
            <dl className="grid gap-3 rounded-xl border border-sage bg-white px-5 py-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wide text-slate">
                  Investable assets
                </dt>
                <dd className="mt-1 font-display text-xl font-extrabold text-navy">
                  {formatSGD(results.investableAssets)}
                </dd>
                <dd className="text-xs text-slate">
                  Cash + investments + CPF
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wide text-slate">
                  Total liabilities
                </dt>
                <dd className="mt-1 font-display text-xl font-extrabold text-navy">
                  {formatSGD(results.totalLiabilities)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wide text-slate">
                  Net worth
                </dt>
                <dd className="mt-1 font-display text-xl font-extrabold text-navy">
                  {formatSGD(results.netWorth)}
                </dd>
                <dd className="text-xs text-slate">
                  Total assets {formatSGD(results.totalAssets)} minus
                  liabilities
                </dd>
              </div>
            </dl>
            {results.netWorth < 0 && (
              <p className="rounded-lg border border-gold bg-sage/50 px-4 py-3 text-sm leading-relaxed text-navy">
                Your liabilities are currently higher than your assets, so
                your net worth is negative. The calculator handles that —
                building assets and paying down debt will both move your
                score.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Step 6 — Assumptions */}
      {step === 6 && (
        <section aria-labelledby="step-6-heading" className="mt-8">
          <h2
            id="step-6-heading"
            className="font-display text-2xl font-extrabold text-navy"
          >
            What are you assuming?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            These are illustrative assumptions, not guaranteed returns. Change
            any of them — the results update to match.
          </p>
          <div className={sectionClass}>
            <SliderField
              id="inflation"
              label="Inflation (per year)"
              display={formatPct(inflation)}
              min={ASSUMPTION_LIMITS.inflation.min}
              max={ASSUMPTION_LIMITS.inflation.max}
              step={0.001}
              value={inflation}
              onChange={(v) => setInflation(v)}
            />
            <SliderField
              id="return-before"
              label="Investment return before freedom (per year)"
              display={formatPct(returnBefore)}
              min={ASSUMPTION_LIMITS.returnBefore.min}
              max={ASSUMPTION_LIMITS.returnBefore.max}
              step={0.001}
              value={returnBefore}
              onChange={(v) => setReturnBefore(v)}
            />
            <SliderField
              id="return-during"
              label="Investment return during freedom (per year)"
              display={formatPct(returnDuring)}
              min={ASSUMPTION_LIMITS.returnDuring.min}
              max={ASSUMPTION_LIMITS.returnDuring.max}
              step={0.001}
              value={returnDuring}
              onChange={(v) => setReturnDuring(v)}
            />
            <SliderField
              id="longevity"
              label="Plan until age (longevity)"
              display={`${longevityAge}`}
              min={LONGEVITY_LIMITS.min}
              max={LONGEVITY_LIMITS.max}
              step={1}
              value={longevityAge}
              onChange={(v) => setLongevityAge(v)}
              hint="The age your money needs to last until."
            />
            <p className="rounded-lg bg-sage/50 px-4 py-3 text-sm leading-relaxed text-navy">
              Based on your income and spending, you are investing about{" "}
              <strong>{formatSGD(annualInvestment)} a year</strong> while
              working. If that looks wrong, go back and check your income and
              spending.
            </p>
          </div>
        </section>
      )}

      {/* Results */}
      {step === "results" && (
        <section
          aria-labelledby="results-heading"
          className="relative mt-8 overflow-hidden"
        >
          {!resultsShimmerDone && (
            <div aria-hidden="true" className="results-shimmer" />
          )}
          <h2
            id="results-heading"
            className="font-display text-2xl font-extrabold text-navy"
          >
            Your illustrative results
          </h2>

          <aside
            aria-label="Calculator disclaimer"
            className="mt-4 rounded-lg border border-sage border-l-4 border-l-gold bg-sage/50 px-5 py-4"
          >
            <p className="text-sm leading-relaxed text-slate">{DISCLAIMER}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate">
              Based on the information and assumptions you provided, your
              projected Freedom Age is{" "}
              {projectedAge !== null ? projectedAge : "not reached by 100"}.
              Read our{" "}
              <Link
                href="/legal/disclaimer"
                className="font-medium text-emerald underline underline-offset-2 hover:text-navy"
              >
                Financial Disclaimer
              </Link>
              .
            </p>
          </aside>

          {/* Freedom Score hero */}
          <div className="mt-6 rounded-2xl bg-navy px-6 py-8 text-center text-ivory">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-ivory/70">
              Your Freedom Score
            </p>
            <p className="mt-3 font-display text-6xl font-extrabold tracking-tight sm:text-7xl">
              <AnimatedNumber
                value={results.score.total}
                easing="spring"
                duration={600}
                startOnView={false}
                className="animated-number"
              />
              <span className="text-3xl text-ivory/70"> / 100</span>
            </p>
            <p className="mt-2 font-display text-xl font-bold text-gold">
              {results.score.band.label}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ivory/80">
              {results.score.band.description} A high score does not
              guarantee retirement — it describes your position today under
              your own assumptions.
            </p>
            <p className="mx-auto mt-4 max-w-md rounded-lg bg-ivory/10 px-4 py-3 text-sm leading-relaxed text-ivory">
              Your biggest opportunity:{" "}
              <strong>{results.score.weakest.label}</strong> (
              {results.score.weakest.score} / 100)
            </p>
          </div>

          {/* Key figures */}
          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-sage bg-white px-5 py-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-slate">
                Freedom Number
              </dt>
              <dd className="mt-2 font-display text-2xl font-extrabold text-navy">
                <AnimatedNumber
                  value={results.freedomNumber}
                  format="sgd"
                  easing="spring"
                  duration={600}
                  startOnView={false}
                  className="animated-number"
                />
              </dd>
              <dd className="mt-1 text-sm text-slate">
                Present value of the spending your passive income does not
                cover, from age {targetFreedomAge} to {longevityAge}.
              </dd>
            </div>
            <div className="rounded-xl border border-sage bg-white px-5 py-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-slate">
                Projected Freedom Age
              </dt>
              <dd className="mt-2 font-display text-2xl font-extrabold text-navy">
                {projectedAge !== null ? (
                  <>
                    Age{" "}
                    <AnimatedNumber
                      value={projectedAge}
                      easing="spring"
                      duration={600}
                      startOnView={false}
                      className="animated-number"
                    />
                    {freedomYear !== null ? ` · ${freedomYear}` : ""}
                  </>
                ) : (
                  "Not reached by 100"
                )}
              </dd>
              <dd className="mt-1 text-sm text-slate">
                {projectedAge !== null
                  ? `Under your current assumptions, your portfolio reaches the Freedom Number at age ${projectedAge}.`
                  : "Under your current assumptions, the number is not reached by age 100."}
              </dd>
            </div>
            <div className="rounded-xl border border-sage bg-white px-5 py-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-slate">
                Freedom Gap
              </dt>
              <dd className="mt-2 font-display text-2xl font-extrabold text-navy">
                {results.freedomGap > 0 ? (
                  <>
                    <AnimatedNumber
                      value={results.freedomGap}
                      format="sgd"
                      easing="spring"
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
                {results.freedomGap > 0
                  ? `Your investable assets are ${formatSGD(results.investableAssets)} against a Freedom Number of ${formatSGD(results.freedomNumber)}.`
                  : `Your investable assets of ${formatSGD(results.investableAssets)} already cover your Freedom Number of ${formatSGD(results.freedomNumber)}.`}
              </dd>
            </div>
          </dl>

          {/* Secondary figures */}
          <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-sage bg-white px-5 py-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-slate">
                Passive Income Coverage
              </dt>
              <dd className="mt-2 font-display text-2xl font-extrabold text-navy">
                <AnimatedNumber
                  value={Math.round(results.passiveCoverage * 100)}
                  format="percent"
                  easing="spring"
                  duration={600}
                  startOnView={false}
                  className="animated-number"
                />
              </dd>
              <dd className="mt-1 text-sm text-slate">
                Your recurring income of {formatSGD(annualPassiveIncome)} a
                year covers {Math.round(results.passiveCoverage * 100)}% of
                your desired {formatSGD(annualDesiredSpending)} a year.
              </dd>
            </div>
            <div className="rounded-xl border border-sage bg-white px-5 py-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-slate">
                Emergency Liquidity
              </dt>
              <dd className="mt-2 font-display text-2xl font-extrabold text-navy">
                {results.emergencyMonths === null ? (
                  "—"
                ) : (
                  <AnimatedNumber
                    value={results.emergencyMonths}
                    format="months"
                    easing="spring"
                    duration={600}
                    startOnView={false}
                    className="animated-number"
                  />
                )}
              </dd>
              <dd className="mt-1 text-sm text-slate">
                Your cash of {formatSGD(cash)} covers{" "}
                {results.emergencyMonths === null
                  ? "—"
                  : `${results.emergencyMonths.toFixed(1)} months`}{" "}
                of essential expenses.
              </dd>
            </div>
            <div className="rounded-xl border border-sage bg-white px-5 py-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-slate">
                Investable Assets
              </dt>
              <dd className="mt-2 font-display text-2xl font-extrabold text-navy">
                <AnimatedNumber
                  value={results.investableAssets}
                  format="sgd"
                  easing="spring"
                  duration={600}
                  startOnView={false}
                  className="animated-number"
                />
              </dd>
              <dd className="mt-1 text-sm text-slate">
                {results.fundedPercent.toFixed(1)}% of your Freedom Number.
                Cash + investments + CPF; your home is excluded.
              </dd>
            </div>
            <div className="rounded-xl border border-sage bg-white px-5 py-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-slate">
                Net Worth
              </dt>
              <dd className="mt-2 font-display text-2xl font-extrabold text-navy">
                <AnimatedNumber
                  value={results.netWorth}
                  format="sgd"
                  easing="spring"
                  duration={600}
                  startOnView={false}
                  className="animated-number"
                />
              </dd>
              <dd className="mt-1 text-sm text-slate">
                Total assets {formatSGD(results.totalAssets)} minus total
                liabilities {formatSGD(results.totalLiabilities)}.
              </dd>
            </div>
          </dl>

          {/* Chart */}
          <div className="mt-4 rounded-xl border border-sage bg-white px-5 py-4">
            <h3 className="font-display text-lg font-bold text-navy">
              Portfolio by age
            </h3>
            <p className="mt-1 text-sm text-slate">
              Projected in today&apos;s dollars, at your assumed return and
              inflation, with {formatSGD(annualInvestment)} invested a year.
            </p>
            <FreedomChart
              series={series}
              freedomNumber={results.freedomNumber}
              currentAge={currentAge}
              targetFreedomAge={targetFreedomAge}
              freedomAge={projectedAge}
            />
          </div>

          {/* Score breakdown */}
          <div className="mt-4 rounded-xl border border-sage bg-white px-5 py-4">
            <h3 className="font-display text-lg font-bold text-navy">
              Your score breakdown
            </h3>
            <ul className="mt-4 space-y-4">
              {results.score.components.map((c) => (
                <li key={c.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-display text-base font-bold text-navy">
                      {c.label}
                      {c.id === results.score.weakest.id && (
                        <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-xs font-bold text-navy">
                          Biggest opportunity
                        </span>
                      )}
                    </span>
                    <span className="text-sm text-slate">
                      {Math.round(c.weight * 100)}% weight · {c.score} / 100
                    </span>
                  </div>
                  <div
                    className="mt-2 h-2.5 overflow-hidden rounded-full bg-sage/60"
                    role="progressbar"
                    aria-valuenow={c.score}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${c.label} score`}
                  >
                    <div
                      className={`h-full rounded-full ${
                        c.id === results.score.weakest.id
                          ? "bg-gold"
                          : "bg-emerald"
                      }`}
                      style={{ width: `${c.score}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Scenarios */}
          <div className="mt-4 rounded-xl border border-sage bg-white px-5 py-4">
            <h3 className="font-display text-lg font-bold text-navy">
              What if you change one thing?
            </h3>
            <p className="mt-1 text-sm text-slate">
              Save More adds S$1,000 a month of investing; Spend Less cuts
              S$1,000 a month of spending; Retire Later works 5 more years;
              Generate Additional Income adds S$2,000 a month of recurring
              income. Illustrative projections under your selected
              assumptions.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-sage text-slate">
                    <th scope="col" className="py-2 pr-3 font-bold">
                      Scenario
                    </th>
                    <th scope="col" className="py-2 pr-3 font-bold">
                      Freedom Age
                    </th>
                    <th scope="col" className="py-2 pr-3 font-bold">
                      Freedom Number
                    </th>
                    <th scope="col" className="py-2 pr-3 font-bold">
                      Freedom Gap
                    </th>
                    <th scope="col" className="py-2 font-bold">
                      Score
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {results.scenarios.map((s) => (
                    <tr
                      key={s.id}
                      className={`border-b border-sage/60 last:border-0 ${
                        s.id === "current"
                          ? "font-bold text-navy"
                          : "text-slate"
                      }`}
                    >
                      <td className="py-2.5 pr-3">
                        {s.label}
                        {s.id === "current" && (
                          <span className="ml-2 rounded-full bg-emerald/10 px-2 py-0.5 text-xs font-bold text-emerald">
                            Yours
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pr-3">
                        {formatAge(s.projectedFreedomAge)}
                      </td>
                      <td className="py-2.5 pr-3">
                        {formatSGD(s.freedomNumber)}
                      </td>
                      <td className="py-2.5 pr-3">
                        {s.freedomGap > 0
                          ? `${formatSGD(s.freedomGap)} short`
                          : "Covered"}
                      </td>
                      <td className="py-2.5">{s.freedomScore} / 100</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-slate">
              Retire Later does not change the earliest age you could be
              free — it changes the number you need at the later age and the
              gap at that age.
            </p>
          </div>

          {/* Top 3 actions */}
          <div className="mt-4 rounded-xl border border-sage bg-white px-5 py-4">
            <h3 className="font-display text-lg font-bold text-navy">
              Your next 3 moves
            </h3>
            <ol className="mt-4 space-y-5">
              {results.actions.map((a, i) => (
                <li key={a.id} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald font-display text-base font-extrabold text-ivory">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="font-display text-base font-bold text-navy">
                      {a.title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate">
                      {a.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-slate">
              Illustrative projections based on your inputs. These are
              general educational suggestions, not personalised investment
              product recommendations.
            </p>
          </div>

          {/* Assumptions */}
          <div className="mt-4 rounded-xl border border-sage bg-white px-5 py-4">
            <h3 className="font-display text-lg font-bold text-navy">
              What these figures assume
            </h3>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate">
              <li>
                Inflation {formatPct(inflation)} a year; investment return{" "}
                {formatPct(returnBefore)} a year before freedom and{" "}
                {formatPct(returnDuring)} a year during freedom. Figures are
                shown in today&apos;s dollars.
              </li>
              <li>
                You invest {formatSGD(annualInvestment)} a year, every year
                until freedom, and the amount stays the same in real terms.
              </li>
              <li>
                Your Freedom Number is the present value of the spending
                your passive income does not cover, from age{" "}
                {targetFreedomAge} to {longevityAge} — not simply 25 times
                annual spending.
              </li>
              <li>
                CPF is counted in your investable assets today. No separate
                future CPF payout is modelled, so CPF is not double-counted.
              </li>
              <li>
                Your home is excluded from investable assets. Investment
                property, business and other assets count toward net worth
                only.
              </li>
              <li>
                One annual investment amount and one passive income total
                (this version does not model tax, multiple income streams
                changing over time, or estate planning).
              </li>
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-slate">
              <Link
                href="/tools/fire-calculator"
                className="font-medium text-emerald underline underline-offset-2 hover:text-navy"
              >
                Compare with the simpler FIRE calculator
              </Link>{" "}
              or{" "}
              <Link
                href="/articles"
                className="font-medium text-emerald underline underline-offset-2 hover:text-navy"
              >
                browse the articles
              </Link>
              .
            </p>
          </div>

          {/* Lead-gen CTA */}
          <div className="mt-4 rounded-2xl bg-navy px-6 py-8 text-center text-ivory">
            <h3 className="font-display text-xl font-extrabold text-ivory">
              Want to turn your Freedom Score into a plan?
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ivory/80">
              The Freedom Blueprint builds on this score — your answers
              carry forward, so you don&apos;t re-enter them.
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ivory/80">
              Save your answers on this device to continue to the Blueprint
            </p>
            <button
              type="button"
              onClick={() => {
                trackFreedomReportPreview();
                const payload = buildCarryForwardPayload({
                  currentAge,
                  targetFreedomAge,
                  longevityAge,
                  country,
                  maritalStatus,
                  dependants,
                  employmentStatus,
                  monthlyTakeHome,
                  monthlyOtherActive,
                  monthlyDividends,
                  monthlyInterest,
                  monthlyRental,
                  monthlyBusiness,
                  monthlyOtherPassive,
                  expenseMode,
                  knownMonthly,
                  categories,
                  desiredMonthly,
                  essentialMonthly,
                  cash,
                  investments,
                  cpf,
                  primaryResidence,
                  investmentProperty,
                  otherProperty,
                  businessValue,
                  otherAssets,
                  mortgage,
                  otherLoans,
                  creditCardDebt,
                  otherLiabilities,
                  inflation,
                  returnBefore,
                  returnDuring,
                  freeResults: {
                    freedomScore: results.score.total,
                    freedomNumber: Math.round(results.freedomNumber),
                    projectedFreedomAge: results.projectedFreedomAge,
                  },
                });
                // The consent line above is shown before anything is
                // written. If the write fails, stay here and say so —
                // never navigate with nothing carried forward.
                if (writeStorage(CARRYFORWARD_KEY, JSON.stringify(payload))) {
                  router.push("/tools/freedom-blueprint");
                } else {
                  setPlanNoteShown(true);
                }
              }}
              className="mt-5 rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
            >
              Continue to your Blueprint
            </button>
            {planNoteShown && (
              <p className="mx-auto mt-4 max-w-md rounded-lg bg-ivory/10 px-4 py-3 text-sm leading-relaxed text-ivory">
                We couldn&apos;t save your answers on this device, so they
                won&apos;t carry forward — you can still start the Blueprint
                and enter them there.
              </p>
            )}
          </div>

          {/* Take your plan with you — export card, before the page Disclaimer */}
          <ExportCard
            buildExport={buildFreedomExport}
            onClearAll={resetAll}
            calculatorType="simple"
          />
        </section>
      )}

      {/* Navigation */}
      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        {step !== 1 && (
          <button
            type="button"
            onClick={() => goBack()}
            className="rounded-full border border-sage bg-white px-7 py-3.5 font-display text-base font-bold text-navy pressable hover:border-navy"
          >
            <ChevronLeftIcon className="mr-2 inline-block align-[-3px]" />
            Back
          </button>
        )}
        {step !== "results" ? (
          <button
            type="button"
            onClick={() =>
              goTo(step === 6 ? "results" : ((step + 1) as Step))
            }
            className="rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory pressable hover:bg-emerald/85 sm:ml-auto"
          >
            {step === 1
              ? "Calculate My Freedom Score"
              : step === 6
                ? "See your results"
                : "Continue"}
            <ChevronRightIcon className="ml-2 inline-block align-[-3px]" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStep(1)}
            className="rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory pressable hover:bg-emerald/85 sm:ml-auto"
          >
            <ResetIcon className="mr-2 inline-block align-[-3px]" />
            Start again
          </button>
        )}
      </div>
      {step === 1 && (
        <p className="mt-4 text-center text-sm text-slate">{DISCLAIMER}</p>
      )}
      {step !== 1 && step !== "results" && (
        <p className="mt-4 text-center text-sm text-slate">{DISCLAIMER}</p>
      )}
    </div>
  );
}
