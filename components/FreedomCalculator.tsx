"use client";

/**
 * Freedom Calculator — v2 (Freedom Score v2).
 *
 * Four-screen lead-magnet flow + results (quick totals first, detail in disclosures), driven by the v2 engine
 * (lib/freedom-score-v2.ts).
 *
 * Missing vs zero: every optional money field is `number | null` in
 * form state. An empty field is null (not provided) and is NEVER
 * auto-zeroed — the engine marks the dimensions that need it as
 * provisional instead. The only fields with illustrative starting
 * values are the required ones (ages, withdrawal rate, nominal return,
 * inflation, longevity). Current spending starts empty like every
 * other figure, with an example (S$8,000 a month) shown on the field
 * itself; the "Use current spending" quick-fill only appears once
 * the user has entered their own spending. Retirement and essential
 * spending start empty, with a "Use current spending" quick-fill.
 *
 * Real return: the wizard collects a NOMINAL return and an INFLATION
 * assumption (the pair users recognise) and converts to the real
 * return the engine needs before calling it:
 *   realReturn = (1 + nominalReturn) / (1 + inflation) - 1
 * The conversion is shown live on Step 7 and documented on the
 * methodology page (/freedom-score-methodology).
 *
 * Rental income comes from the property step (net rental = gross rent
 * minus operating expenses, per the engine) — there is no separate
 * rental field on the income step, so rent is never double-counted.
 *
 * Spouse recurring income (Step 3) is household context only: it does
 * not enter the score directly. It is offered as the starting value
 * for the "complete retirement" and "career break" scenario incomes
 * via Step 7's "Fill in typical values" button.
 *
 * Analytics: the existing freedom-calculator event names are kept
 * (freedom_calculator_start / step_completed /
 * freedom_score_generated), with bucketed params only — no exact
 * financial amounts are ever sent. calculator_version is now "2.0"
 * (see lib/analytics.ts) so v2 completions are distinguishable from
 * the v1 methodology in GA4.
 *
 * Demo figures: Step 2 offers "Fill in example figures", which loads
 * the engine's Scenario C (affluent investor) inputs and jumps to the
 * results. The same figures load automatically with
 * ?demo=scenario-c (used by the headless checks). ?demo=scenario-a
 * loads the calc-fix Scenario A inputs instead (income and spending
 * entered, no assets provided) — also for the headless checks. They
 * are labelled as example figures everywhere they appear.
 *
 * Monthly investment contribution: Step 4 collects what the user
 * actually invests each month, as a separate figure from the monthly
 * surplus (income less spending). The engine's mismatch explanation
 * is shown inline when the two differ; a contribution above the
 * surplus is not blocked — the engine treats investing more than the
 * surplus as a valid, explainable state (the extra comes from
 * savings, passive income or other sources not entered here) — but
 * it is always surfaced, never silently accepted. Only a negative
 * figure is rejected (the field clamps to zero).
 */

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ASSUMPTION_LIMITS,
  COUNTRIES,
  DEFAULT_WITHDRAWAL_RATE,
  EMPLOYMENT_STATUSES,
  EXPENSE_CATEGORIES,
  FREEDOM_DEFAULTS,
  FLEXIBILITY_SCENARIOS,
  MARITAL_STATUSES,
  WITHDRAWAL_RATE_OPTIONS,
} from "@/config/freedom-assumptions";
import { buttonClasses } from "@/lib/button-classes";
import { MAX_MONEY_INPUT } from "@/lib/money-limits";
import {
  calculateFreedomScoreV2,
  FLEXIBILITY_SCENARIO_LABELS,
  validateFreedomScoreV2Inputs,
  type DimensionResult,
  type FlexibilityScenarioId,
  type FreedomScoreV2Inputs,
  type FreedomScoreV2Result,
  type PropertyInput,
  type PropertyType,
  type WithdrawalRate,
} from "@/lib/freedom-score-v2";
import {
  DEFAULT_SCENARIO_A,
  DEFAULT_SCENARIO_B,
  applyScenarioAdjustment,
  recomputeFromInputs,
  type ScenarioAdjustment,
} from "@/lib/freedom-score-scenarios";
import {
  trackFreedomCalculatorCompleted,
  trackFreedomCalculatorOpened,
  trackFreedomCalculatorResultViewed,
  trackFreedomCalculatorStarted,
  trackFreedomReportPreview,
  trackFreedomStepCompleted,
} from "@/lib/analytics";
import AnimatedNumber from "@/components/AnimatedNumber";
import FreedomScoreDisclaimer, {
  FREEDOM_SCORE_DISCLAIMER_TEXT,
} from "@/components/FreedomScoreDisclaimer";
import MoneyInput, {
  fmtInput,
  parseDisplay,
} from "@/components/MoneyInput";
import CalculatorField from "@/components/calculator/CalculatorField";
import Disclosure from "@/components/calculator/Disclosure";
import { CLEAR_SAVED_DATA_EVENT } from "@/components/calculator/PrivacyControls";
import CapitalProgressChart from "@/components/calculator/CapitalProgressChart";
import PassiveIncomeChart from "@/components/calculator/PassiveIncomeChart";
import LiveFeedback from "@/components/calculator/LiveFeedback";
import {
  accessibleAssetsRatio,
  essentialSpendingShare,
  passiveIncomeCoverageRatio,
} from "@/lib/freedom-score-live-feedback";
import ResultsBar from "@/components/calculator/ResultsBar";
import FreedomChart from "@/components/FreedomChart";
import ScenarioComparison from "@/components/calculator/ScenarioComparison";
import ScoreRing from "@/components/calculator/ScoreRing";
import FiProfileSection from "@/components/calculator/FiProfileSection";
import ResultsInsights from "@/components/calculator/ResultsInsights";
import { FullResultInsightsA } from "@/components/ResultInsightsA";
import FreedomScoreShare from "@/components/FreedomScoreShare";
import {
  humanizeMissing,
  keyFactorsFor,
  nextStepsFor,
} from "@/lib/freedom-score-results";
import { resultsMoveLinksFor } from "@/lib/freedom-score-results-links";
import {
  formatCoverage as formatCoverageRaw,
  formatFreedomRatio,
  formatMonths,
  formatPct as formatPctRaw,
  formatSGD as formatSGDRaw,
  formatSGDOrDash as formatSGDOrDashRaw,
} from "@/lib/freedom-number";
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
  cpfSplitProvenance,
  passiveTotalPatch,
  quickTotalPatch,
  type QuickTotalKind,
} from "@/lib/freedom-quick-totals";
import {
  consumeFreedomScoreCarryForward,
  FREEDOM_ASPIRATIONS,
  type FreedomAspirationId,
  type FreedomScoreCarryForwardPayload,
} from "@/lib/freedom-score-carryforward";
import {
  CARRYFORWARD_KEY,
  parseStoredJson,
  readStorage,
  removeStorage,
  writeStorage,
} from "@/lib/blueprint-questionnaire/storage";

/** Real (inflation-adjusted) return from a nominal return + inflation. */
export function realReturnFromNominal(
  nominalReturn: number,
  inflation: number,
): number {
  return (1 + nominalReturn) / (1 + inflation) - 1;
}

/* ------------------------------------------------------------------ */
/* Display formatting guards (rounding must not overstate)             */
/* ------------------------------------------------------------------ */

/**
 * A ratio for progress display: below 100% it is capped at 99% so
 * 99.96% never rounds up to a "100%" that has not been reached.
 * Ratios at or above 1 pass through unchanged.
 */
export function capDisplayRatio(ratio: number): number;
export function capDisplayRatio(
  ratio: number | null | undefined,
): number | null | undefined;
export function capDisplayRatio(
  ratio: number | null | undefined,
): number | null | undefined {
  if (ratio === null || ratio === undefined || !Number.isFinite(ratio))
    return ratio;
  return ratio < 1 ? Math.min(ratio, 0.99) : ratio;
}

/** Coverage percent, capped at 99% until the ratio reaches 1. */
export function formatCoverage(
  ratio: number | null | undefined,
): string {
  return formatCoverageRaw(capDisplayRatio(ratio));
}

/**
 * A rate as a percent, floored at -100%: a savings rate with a tiny
 * income denominator must not display as "-9599900%".
 */
export function formatPct(value: number): string {
  if (!Number.isFinite(value)) return formatPctRaw(value);
  return value < -1 ? "below -100%" : formatPctRaw(value);
}

/**
 * A dimension score for display: capped at 99 until it reaches 100,
 * so 99.96 never rounds up to a "100 / 100" not yet earned.
 */
export function displayDimensionScore(score: number): number {
  return score < 100 ? Math.min(99, Math.round(score)) : Math.round(score);
}

/** S$ amount; a value rounding to zero never shows "S$-0". */
export function formatSGD(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value))
    return formatSGDRaw(value);
  return formatSGDRaw(Math.round(value) === 0 ? 0 : value);
}

/** S$ amount or em dash; same -0 guard as formatSGD. */
export function formatSGDOrDash(
  value: number | null | undefined,
): string {
  if (value === null || value === undefined || !Number.isFinite(value))
    return formatSGDOrDashRaw(value);
  return formatSGDOrDashRaw(Math.round(value) === 0 ? 0 : value);
}

/**
 * The withdrawal-rate option nearest to a carried rate. The
 * calculator only offers 2.5%, 3%, 3.5% and 4%; a homepage rate
 * between options (e.g. a user-edited 3.2%) is matched to the
 * nearest one and the original is kept for the Step 7 note.
 */
/** Sum of the provided values, or null when none were provided. */
function sumOrNull(values: (number | null | undefined)[]): number | null {
  let total: number | null = null;
  for (const v of values) {
    if (v !== null && v !== undefined) total = (total ?? 0) + v;
  }
  return total;
}

/** Display label for an aspiration id (UI-only; never an engine input). */
function aspirationLabel(id: FreedomAspirationId): string {
  return FREEDOM_ASPIRATIONS.find((a) => a.id === id)?.label ?? id;
}

function nearestWithdrawalRate(rate: number): WithdrawalRate {
  return WITHDRAWAL_RATE_OPTIONS.reduce((best, option) =>
    Math.abs(option - rate) < Math.abs(best - rate) ? option : best,
  );
}

type Step = 1 | 2 | 3 | 4 | "results";

const STEP_LABELS: Record<number, string> = {
  1: "Start",
  2: "Money in",
  3: "Your assets",
  4: "Confirm",
};

const inputClass =
  "min-h-14 w-full rounded-card border border-sage/80 bg-white/80 px-4 py-3.5 text-lg text-navy transition focus:border-emerald-dark focus:outline-none focus:ring-4 focus:ring-emerald/15 aria-[invalid=true]:border-gold aria-[invalid=true]:ring-4 aria-[invalid=true]:ring-gold/20";
const labelClass = "font-display text-base font-bold text-navy";
const hintClass = "mt-1 text-sm text-slate";
const sectionClass =
  "mt-2 divide-y divide-sage/70 [&>*]:py-6 [&>*:first-child]:pt-4 [&>*:last-child]:pb-0";

/**
 * Nullable money field — an empty display means "not provided"
 * (null), never 0. Uncontrolled input with thousands separators and
 * a per-field clear (×), following the MoneyInput pattern (caret-safe
 * reformatting, re-sync when the prop value changes elsewhere, e.g.
 * a period toggle, example figures, or Clear all).
 */
function NullableMoneyField({
  id,
  label,
  value,
  onChange,
  hint,
  optional = true,
  tooltipTerm,
  tooltip,
  error,
  badge,
}: {
  id: string;
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  hint?: string;
  optional?: boolean;
  /** Term explained by the tooltip next to the label. */
  tooltipTerm?: string;
  /** The tooltip explanation (shown only with tooltipTerm). */
  tooltip?: ReactNode;
  /** Validation message; shown with role="alert" when present. */
  error?: string;
  /** Optional small label rendered beside the field label, e.g. the
      "From your homepage check" badge for carried-forward values. */
  badge?: ReactNode;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(() =>
    value === null ? "" : fmtInput(value),
  );

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const parsed =
      input.value.trim() === "" ? null : parseDisplay(input.value);
    const same =
      parsed === null
        ? value === null
        : value !== null && Math.abs(parsed - value) < 1e-9;
    if (!same) {
      const formatted = value === null ? "" : fmtInput(value);
      input.value = formatted;
      setText(formatted);
    }
  }, [value]);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    const clean = raw.replace(/[^0-9.\-]/g, "");
    const formatted = fmtInput(clean);
    if (formatted !== raw) {
      const before = raw.slice(0, caret).replace(/[^0-9.\-]/g, "");
      let pos = 0;
      let seen = 0;
      while (pos < formatted.length && seen < before.length) {
        if (formatted[pos] !== ",") seen++;
        pos++;
      }
      input.value = formatted;
      try {
        input.setSelectionRange(pos, pos);
      } catch {
        /* selection APIs are best-effort */
      }
    }
    setText(formatted);
    if (formatted.trim() === "") {
      onChange(null);
      return;
    }
    onChange(Math.min(MAX_MONEY_INPUT, Math.max(0, parseDisplay(formatted))));
  }

  function handleBlur() {
    const input = inputRef.current;
    if (!input) return;
    const formatted = fmtInput(input.value.replace(/[^0-9.\-]/g, ""));
    if (formatted !== input.value) input.value = formatted;
    setText(formatted);
  }

  function handleClear() {
    const input = inputRef.current;
    if (input) input.value = "";
    setText("");
    onChange(null);
    input?.focus();
  }

  // The description / error ids, so the input itself — not just the
  // wrapper CalculatorField clones — announces them. CalculatorField
  // also sets them on the wrapper div; the input is what matters.
  const describedBy = [
    hint ? `${id}-description` : null,
    error ? `${id}-error` : null,
  ]
    .filter((part): part is string => part !== null)
    .join(" ");

  return (
    <CalculatorField
      id={id}
      label={label}
      description={hint}
      tooltipTerm={tooltipTerm}
      tooltip={tooltip}
      error={error}
      optional={optional}
      badge={badge}
    >
      <div className="relative flex-1">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-navy"
        >
          S$
        </span>
        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="decimal"
          defaultValue={value === null ? "" : fmtInput(value)}
          placeholder="Leave blank"
          onChange={handleChange}
          onBlur={handleBlur}
          aria-label={label}
          aria-describedby={describedBy === "" ? undefined : describedBy}
          aria-invalid={error !== undefined}
          className={`${inputClass} pl-12 pr-14`}
        />
        {text !== "" && (
          <button
            type="button"
            onClick={handleClear}
            aria-label={`Clear ${label}`}
            title="Clear this value"
            className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-sage/70 text-xl leading-none text-slate hover:bg-sage hover:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            ×
          </button>
        )}
      </div>
    </CalculatorField>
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
  tooltipTerm,
  tooltip,
  badge,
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
  /** Term explained by the tooltip next to the label. */
  tooltipTerm?: string;
  /** The tooltip explanation (shown only with tooltipTerm). */
  tooltip?: ReactNode;
  /** Optional small label rendered beside the field label, e.g. the
      "From your homepage check" badge for carried-forward values. */
  badge?: ReactNode;
}) {
  // The hint moves above the slider as the field description — the
  // shared shape (label, description, input) every calculator uses.
  return (
    <CalculatorField
      id={id}
      label={label}
      description={hint}
      tooltipTerm={tooltipTerm}
      tooltip={tooltip}
      trailing={<span className="text-2xl">{display}</span>}
      badge={badge}
    >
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
    </CalculatorField>
  );
}

/* ------------------------------------------------------------------ */
/* Form state                                                          */
/* ------------------------------------------------------------------ */

interface PropertyForm {
  id: number;
  type: PropertyType;
  marketValue: number | null;
  mortgageOutstanding: number | null;
  monthlyMortgagePayment: number | null;
  monthlyGrossRent: number | null;
  monthlyOperatingExpenses: number | null;
  saleEnabled: boolean;
  salePrice: number | null;
  transactionCosts: number | null;
  plannedAge: number | null;
}

interface FormState {
  // Step 1 — Define Your Freedom. UI-only state: the aspiration
  // frames the journey and is shown with the results. It is NEVER
  // passed to calculateFreedomScoreV2 and never changes any
  // assumption, threshold or result — the flexibility dimension is
  // scored from selectedScenario, and mapping aspiration →
  // scenario would change the score (audit §3.3). The engine
  // inputs are built field-by-field in `engineInputs` below and
  // never reference these fields.
  primaryAspiration: FreedomAspirationId | null;
  /** Optional second aspiration; null = none chosen. */
  secondaryAspiration: FreedomAspirationId | null;
  /**
   * The visitor chose "Not sure yet — skip for now" on Step 1.
   * The aspiration stays null, but the Continue gate is open.
   * Cleared the moment an aspiration is picked.
   */
  aspirationSkipped: boolean;
  // Step 3 — Personal (ages are required; the rest is context)
  currentAge: number;
  targetFreedomAge: number;
  longevityAge: number;
  country: string;
  maritalStatus: string;
  dependants: number;
  employmentStatus: string;
  spouseRecurringIncomeAnnual: number | null;
  // Step 4 — Income (annual)
  annualIncomeAfterTax: number | null;
  /** What the user actually invests each month (S$ / month) — a
   * separate figure from the monthly surplus (income − expenses).
   * Null = not provided; the projected-age simulation then falls
   * back to the derived surplus. See lib/freedom-score-v2.ts. */
  monthlyInvestmentContribution: number | null;
  bankInterest: number | null;
  bondInterest: number | null;
  sustainableDividends: number | null;
  sustainableReitDistributions: number | null;
  otherRecurringPassiveIncome: number | null;
  grossDistributions: number | null;
  returnOfCapital: number | null;
  incomePeriod: "monthly" | "annual";
  // Step 5 — Expenses (annual; current spending via monthly slider or categories)
  annualRetirementExpenses: number | null;
  annualEssentialExpenses: number | null;
  expenseMode: "known" | "estimate";
  /**
   * Current monthly spending. Null = not provided — it starts
   * blank like every other figure (the S$8,000 example is shown
   * on the field, never prefilled). The engine treats a missing
   * figure as "not assessed", never as zero.
   */
  knownMonthly: number | null;
  /**
   * Estimate-mode categories. Null per category = not provided;
   * all null means no spending figure at all (the S$8,000 example
   * total is shown on the step, never prefilled).
   */
  categories: Record<string, number | null>;
  // Step 6 — Assets, CPF, property, other balance-sheet items
  cash: number | null;
  savings: number | null;
  fixedDeposits: number | null;
  otherLiquidDeposits: number | null;
  sgStocks: number | null;
  overseasStocks: number | null;
  etfs: number | null;
  reits: number | null;
  bonds: number | null;
  unitTrusts: number | null;
  otherMarketableSecurities: number | null;
  /** Investable assets carried from the homepage check, not yet
   * split across the Step 6 sub-fields above. Null = none carried
   * (or already split). NOT counted in any result until the user
   * allocates it — the engine never sees this field. */
  unallocatedAssets: number | null;
  /** CPF entered as one quick total, split NOT entered (PR B).
   *  Held separately so it never becomes a claimed 100% OA
   *  split; provenance travels to the Blueprint. */
  cpfQuickTotal: number | null;
  cpfOa: number | null;
  cpfSa: number | null;
  cpfRa: number | null;
  cpfMa: number | null;
  cpfLifeMonthlyPayout: number | null;
  cpfLifeCommencementAge: number | null;
  properties: PropertyForm[];
  otherAssets: number | null;
  otherLiabilities: number | null;
  monthlyDebtPayments: number | null;
  // Step 7 — Assumptions & flexibility
  withdrawalRate: WithdrawalRate;
  nominalReturn: number;
  inflation: number;
  scenarioIncomes: Partial<Record<FlexibilityScenarioId, number | null>>;
  selectedScenario: FlexibilityScenarioId;
}

function emptyProperty(id: number): PropertyForm {
  return {
    id,
    type: "owner-occupied",
    marketValue: null,
    mortgageOutstanding: null,
    monthlyMortgagePayment: null,
    monthlyGrossRent: null,
    monthlyOperatingExpenses: null,
    saleEnabled: false,
    salePrice: null,
    transactionCosts: null,
    plannedAge: null,
  };
}

/**
 * Age limits for this calculator's sliders. The shared AGE_LIMITS
 * cap both current and target at 80, which dead-ends at current age
 * 80 (target becomes 81, above its own slider max) and cannot
 * represent a carried age of 81-99 from the homepage check. Here:
 * current 18-99, target up to 100, longevity up to 101 (101 exists
 * only so current 99 / target 100 still has a valid longevity age;
 * the engine projection stops at 100). Every slider min is then
 * always <= its max.
 */
export const CALCULATOR_AGE_LIMITS = {
  current: { min: 18, max: 99 },
  target: { min: 25, max: 100 },
  longevity: { min: 70, max: 101 },
} as const;

/**
 * Normalise an age triple into a valid state: whole years, current
 * within limits, target after current, longevity after target.
 * Used by the age sliders, the carry-forward and draft restore, so
 * no path can land in a state the engine rejects or a slider
 * cannot represent.
 */
export function normalizeAgeTriple(
  currentAge: number,
  targetFreedomAge: number,
  longevityAge: number,
): { currentAge: number; targetFreedomAge: number; longevityAge: number } {
  const clampInt = (v: number, min: number, max: number) =>
    Math.min(max, Math.max(min, Math.round(v)));
  const current = clampInt(
    currentAge,
    CALCULATOR_AGE_LIMITS.current.min,
    CALCULATOR_AGE_LIMITS.current.max,
  );
  const target = clampInt(
    targetFreedomAge,
    Math.max(CALCULATOR_AGE_LIMITS.target.min, current + 1),
    CALCULATOR_AGE_LIMITS.target.max,
  );
  const longevity = clampInt(
    longevityAge,
    Math.max(CALCULATOR_AGE_LIMITS.longevity.min, target + 1),
    CALCULATOR_AGE_LIMITS.longevity.max,
  );
  return {
    currentAge: current,
    targetFreedomAge: target,
    longevityAge: longevity,
  };
}

/**
 * Annual net rental income from the property rows, mirroring the
 * engine: null when no rent figure was provided on any property,
 * otherwise (gross rent - operating expenses) x 12 summed across
 * properties (missing figures count as 0 once any rent exists).
 */
export function netRentalAnnualFromProperties(
  properties: PropertyForm[],
): number | null {
  const hasRentalInput = properties.some(
    (p) => p.monthlyGrossRent !== null || p.monthlyOperatingExpenses !== null,
  );
  if (!hasRentalInput) return null;
  return properties.reduce(
    (sum, p) =>
      sum + ((p.monthlyGrossRent ?? 0) - (p.monthlyOperatingExpenses ?? 0)) * 12,
    0,
  );
}

/**
 * The quick passive-income total as displayed: the passive buckets
 * PLUS net rental income. Rent is part of sustainable passive
 * income in the engine, so excluding it here would understate the
 * total and double-count rent the moment the total is edited.
 * Null when nothing (buckets or rent) was provided.
 */
export function passiveTotalAnnualWithRent(
  passiveBuckets: (number | null | undefined)[],
  properties: PropertyForm[],
): number | null {
  return sumOrNull([
    ...passiveBuckets,
    netRentalAnnualFromProperties(properties),
  ]);
}

/**
 * Patch for editing the quick passive total: the typed total is the
 * WHOLE passive income including net rent, so the other-recurring
 * bucket absorbs typed total minus rent, floored at 0. When the
 * typed total is below the rent itself, the bucket floors at 0 and
 * the engine total stays at the rent (rent is edited on the
 * property rows, not here). A null typed total clears the buckets;
 * rent remains, and the displayed total then shows the rent alone.
 */
export function passiveTotalPatchWithRent(
  annual: number | null,
  netRentalAnnual: number | null,
) {
  if (annual === null) return passiveTotalPatch(null);
  return passiveTotalPatch(Math.max(0, annual - (netRentalAnnual ?? 0)));
}

function initialForm(): FormState {
  return {
    primaryAspiration: null,
    secondaryAspiration: null,
    aspirationSkipped: false,
    currentAge: FREEDOM_DEFAULTS.currentAge,
    targetFreedomAge: FREEDOM_DEFAULTS.targetFreedomAge,
    longevityAge: FREEDOM_DEFAULTS.longevityAge,
    country: "Singapore",
    maritalStatus: "Married / partnered",
    dependants: 2,
    employmentStatus: "Employed full-time",
    spouseRecurringIncomeAnnual: null,
    annualIncomeAfterTax: null,
    monthlyInvestmentContribution: null,
    bankInterest: null,
    bondInterest: null,
    sustainableDividends: null,
    sustainableReitDistributions: null,
    otherRecurringPassiveIncome: null,
    grossDistributions: null,
    returnOfCapital: null,
    incomePeriod: "monthly",
    annualRetirementExpenses: null,
    annualEssentialExpenses: null,
    expenseMode: "known",
    knownMonthly: null,
    categories: Object.fromEntries(
      EXPENSE_CATEGORIES.map((c) => [c.id, null as number | null]),
    ),
    cash: null,
    savings: null,
    fixedDeposits: null,
    otherLiquidDeposits: null,
    sgStocks: null,
    overseasStocks: null,
    etfs: null,
    reits: null,
    bonds: null,
    unitTrusts: null,
    otherMarketableSecurities: null,
    unallocatedAssets: null,
    cpfQuickTotal: null,
    cpfOa: null,
    cpfSa: null,
    cpfRa: null,
    cpfMa: null,
    cpfLifeMonthlyPayout: null,
    cpfLifeCommencementAge: null,
    properties: [emptyProperty(1)],
    otherAssets: null,
    otherLiabilities: null,
    monthlyDebtPayments: null,
    withdrawalRate: DEFAULT_WITHDRAWAL_RATE,
    nominalReturn: FREEDOM_DEFAULTS.returnBefore,
    inflation: FREEDOM_DEFAULTS.inflation,
    scenarioIncomes: {},
    selectedScenario: "complete-retirement",
  };
}

/**
 * Example figures — the engine's Scenario A (calc-fix regression
 * test): S$28,000 a month income, S$14,000 a month spending, no assets
 * provided. The monthly surplus is S$14,000, the savings rate 50%
 * and the annual surplus S$168,000 — but with no accessible assets
 * there is no FI assessment (Insufficient Information), no definitive
 * score and no projected Freedom Age. Loaded by ?demo=scenario-a
 * (used by the headless checks). Every figure is an illustrative
 * example the user can change.
 */
function demoScenarioA(nextPropertyId: number): FormState {
  const base = initialForm();
  return {
    ...base,
    currentAge: 40,
    targetFreedomAge: 55,
    longevityAge: 90,
    annualIncomeAfterTax: 336_000,
    annualRetirementExpenses: 168_000,
    annualEssentialExpenses: 168_000,
    expenseMode: "known",
    knownMonthly: 14_000,
    // Nominal 6.09% with 3% inflation converts to a 3% real return.
    nominalReturn: 0.0609,
    inflation: 0.03,
    selectedScenario: "complete-retirement",
  };
}

/**
 * Example figures — the engine's Scenario C (affluent investor) from
 * lib/freedom-score-v2.test.ts, which scores 94 (Financially Strong).
 * Loaded by the Step 2 button and by ?demo=scenario-c. Every figure
 * is an illustrative example the user can change.
 */
function demoScenarioC(nextPropertyId: number): FormState {
  const base = initialForm();
  return {
    ...base,
    currentAge: 50,
    targetFreedomAge: 55,
    longevityAge: 90,
    annualIncomeAfterTax: 300_000,
    annualRetirementExpenses: 150_000,
    annualEssentialExpenses: 120_000,
    expenseMode: "known",
    // 200,000 a year of current spending, kept at full precision so
    // the annual figure is exactly S$200,000.
    knownMonthly: 200_000 / 12,
    cash: 200_000,
    savings: 300_000,
    fixedDeposits: 500_000,
    sgStocks: 800_000,
    overseasStocks: 700_000,
    etfs: 600_000,
    reits: 200_000,
    bonds: 200_000,
    cpfOa: 200_000,
    cpfSa: 120_000,
    cpfRa: 0,
    cpfMa: 80_000,
    properties: [
      {
        id: nextPropertyId,
        type: "investment",
        marketValue: 1_200_000,
        mortgageOutstanding: 300_000,
        monthlyMortgagePayment: null,
        monthlyGrossRent: 5_000,
        monthlyOperatingExpenses: 1_500,
        saleEnabled: false,
        salePrice: null,
        transactionCosts: null,
        plannedAge: null,
      },
    ],
    otherAssets: 50_000,
    otherLiabilities: 0,
    monthlyDebtPayments: 2_000,
    bankInterest: 20_000,
    sustainableDividends: 60_000,
    sustainableReitDistributions: 25_000,
    grossDistributions: 40_000,
    returnOfCapital: 15_000,
    // Nominal 6.09% with 3% inflation converts to a 3% real return.
    nominalReturn: 0.0609,
    inflation: 0.03,
    scenarioIncomes: { "complete-retirement": 0 },
    selectedScenario: "complete-retirement",
  };
}

/** Which wizard step a missing engine input belongs to (for the "complete it" links). */
function stepForMissingInput(missing: string): Step {
  const m = missing.toLowerCase();
  if (m.includes("scenarioincomes") || m.includes("scenario")) return 4;
  if (m.includes("retirementexpenses") || m.includes("essentialexpenses") || m.includes("currentexpenses"))
    return 4;
  if (m.includes("incomeaftertax")) return 2;
  if (m.includes("passive income")) return 2;
  if (m.includes("liquid") || m.includes("listed") || m.includes("investments")) return 3;
  return 3;
}

const DIMENSION_FORMULAS: Record<string, string> = {
  "financial-progress":
    "(Accessible investable assets − other liabilities) ÷ Freedom Number × 100, capped at 100. Non-property debt is subtracted, so borrowing to invest does not raise this score.",
  "passive-income":
    "Lifestyle coverage × 100, capped at 100 — lifestyle coverage is sustainable passive income ÷ annual retirement expenses.",
  resilience:
    "Emergency-fund months ÷ 12 × 100, capped at 100. Emergency-fund months are liquid assets ÷ monthly essential expenses (liquid assets only — never stocks or CPF).",
  accumulation:
    "Savings rate ÷ 50% × 100, capped at 100, phased in below S$12,000 of annual income. Savings rate is (annual income after tax − annual current expenses) ÷ annual income after tax. With no employment income this dimension does not apply.",
  flexibility:
    "(Sustainable passive income + expected recurring income under your selected scenario) ÷ annual retirement expenses × 100, capped at 100. No scenario income entered counts as S$0. This is a coverage ratio, never a probability of success.",
};

/**
 * Plain-language meaning of each dimension's weight — one line,
 * tied to what the dimension measures, not to the formula.
 * Shown under the weight in the score breakdown.
 */
const DIMENSION_WEIGHT_PLAIN: Record<string, string> = {
  "financial-progress":
    "Counts most, because it measures how close your savings are to the amount you'd need.",
  "passive-income":
    "Counts next, because income that arrives without working is what makes freedom last.",
  resilience:
    "Counts because a cash cushion keeps one bad year from forcing you back to work.",
  accumulation:
    "Your savings rate — how much of each dollar you keep. It matters, but it is only one part of the picture.",
  flexibility:
    "Counts because being able to earn in different ways gives you more paths to freedom.",
};

/**
 * Saved draft (localStorage) for the Freedom Score form, so
 * closing the tab mid-way does not lose everything. The stored
 * payload is untrusted input: it is sanitised field by field (see
 * parseFreedomDraft), so a corrupt draft degrades to defaults for
 * the corrupt fields, never a crash.
 */
const FREEDOM_DRAFT_KEY = "mmd-freedom-calculator-draft-v1";

/**
 * Sanitise a stored draft field by field. The stored payload is
 * untrusted: every field is checked on its own — money fields must
 * be finite numbers >= 0 or null (a string figure must never reach
 * the form, where it would concatenate instead of add), enums are
 * whitelisted, ages are bounded whole years normalised into a valid
 * triple, and property entries are validated one by one (a null
 * entry is dropped, never dereferenced). Anything corrupt degrades
 * to the blank-form default for that field; the draft as a whole
 * only fails (null) when the envelope itself is wrong.
 */
export function parseFreedomDraft(raw: string | null): {
  form: FormState;
  step: Step;
  demoFigures: boolean;
  profileTouched: string[];
} | null {
  const parsed = parseStoredJson(raw);
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed))
    return null;
  const obj = parsed as Record<string, unknown>;
  if (obj.version !== 1) return null;
  const formRaw = obj.form;
  if (
    formRaw === null ||
    typeof formRaw !== "object" ||
    Array.isArray(formRaw)
  )
    return null;
  const f = formRaw as Record<string, unknown>;
  const defaults = initialForm();
  const form: FormState = { ...defaults };

  const finite = (v: unknown): number | null =>
    typeof v === "number" && Number.isFinite(v) ? v : null;
  /** Money: finite, >= 0 and within the S$1bn cap, else null. */
  const money = (v: unknown): number | null => {
    const n = finite(v);
    return n !== null && n >= 0 && n <= MAX_MONEY_INPUT ? n : null;
  };
  const boundedInt = (
    v: unknown,
    min: number,
    max: number,
  ): number | null => {
    const n = finite(v);
    return n !== null && Number.isInteger(n) && n >= min && n <= max
      ? n
      : null;
  };
  const oneOf = <T extends string>(
    v: unknown,
    allowed: readonly T[],
    fallback: T,
  ): T =>
    typeof v === "string" && (allowed as readonly string[]).includes(v)
      ? (v as T)
      : fallback;

  // Aspirations (UI-only) and household context enums.
  const aspirationIds = FREEDOM_ASPIRATIONS.map((a) => a.id);
  const aspiration = (v: unknown): FreedomAspirationId | null =>
    typeof v === "string" &&
    (aspirationIds as string[]).includes(v)
      ? (v as FreedomAspirationId)
      : null;
  form.primaryAspiration = aspiration(f.primaryAspiration);
  form.secondaryAspiration = aspiration(f.secondaryAspiration);
  form.aspirationSkipped = f.aspirationSkipped === true;
  form.country = oneOf(f.country, COUNTRIES, defaults.country);
  form.maritalStatus = oneOf(
    f.maritalStatus,
    MARITAL_STATUSES,
    defaults.maritalStatus,
  );
  form.employmentStatus = oneOf(
    f.employmentStatus,
    EMPLOYMENT_STATUSES,
    defaults.employmentStatus,
  );
  form.dependants = boundedInt(f.dependants, 0, 10) ?? defaults.dependants;

  // Ages: bounded whole years, then normalised so target/longevity
  // always sit after the current age in a slider-representable state.
  const ages = normalizeAgeTriple(
    boundedInt(f.currentAge, 18, 99) ?? defaults.currentAge,
    boundedInt(f.targetFreedomAge, 19, 100) ?? defaults.targetFreedomAge,
    boundedInt(f.longevityAge, 20, 101) ?? defaults.longevityAge,
  );
  form.currentAge = ages.currentAge;
  form.targetFreedomAge = ages.targetFreedomAge;
  form.longevityAge = ages.longevityAge;

  // Money fields (null = not provided; corrupt values become null,
  // never a string or a negative figure in form state).
  const moneyFields = [
    "spouseRecurringIncomeAnnual",
    "annualIncomeAfterTax",
    "monthlyInvestmentContribution",
    "bankInterest",
    "bondInterest",
    "sustainableDividends",
    "sustainableReitDistributions",
    "otherRecurringPassiveIncome",
    "grossDistributions",
    "returnOfCapital",
    "annualRetirementExpenses",
    "annualEssentialExpenses",
    "knownMonthly",
    "cash",
    "savings",
    "fixedDeposits",
    "otherLiquidDeposits",
    "sgStocks",
    "overseasStocks",
    "etfs",
    "reits",
    "bonds",
    "unitTrusts",
    "otherMarketableSecurities",
    "unallocatedAssets",
    "cpfQuickTotal",
    "cpfOa",
    "cpfSa",
    "cpfRa",
    "cpfMa",
    "cpfLifeMonthlyPayout",
    "otherAssets",
    "otherLiabilities",
    "monthlyDebtPayments",
  ] as const;
  for (const key of moneyFields) form[key] = money(f[key]);
  form.cpfLifeCommencementAge = boundedInt(f.cpfLifeCommencementAge, 55, 100);

  form.incomePeriod = oneOf(
    f.incomePeriod,
    ["monthly", "annual"] as const,
    defaults.incomePeriod,
  );
  form.expenseMode = oneOf(
    f.expenseMode,
    ["known", "estimate"] as const,
    defaults.expenseMode,
  );

  // Expense categories: known ids only, money-or-null each, so a
  // string category can never concatenate into the estimated total.
  const categoriesRaw =
    f.categories !== null &&
    typeof f.categories === "object" &&
    !Array.isArray(f.categories)
      ? (f.categories as Record<string, unknown>)
      : {};
  form.categories = Object.fromEntries(
    EXPENSE_CATEGORIES.map((c) => [c.id, money(categoriesRaw[c.id])]),
  );

  // Properties: validate each entry; drop non-objects (including
  // null) instead of crashing the render on them.
  const propertyTypes: PropertyType[] = [
    "owner-occupied",
    "investment",
    "other",
  ];
  const seenIds = new Set<number>();
  const properties: PropertyForm[] = [];
  if (Array.isArray(f.properties)) {
    for (const entry of f.properties) {
      if (entry === null || typeof entry !== "object" || Array.isArray(entry))
        continue;
      const p = entry as Record<string, unknown>;
      let id = boundedInt(p.id, 1, Number.MAX_SAFE_INTEGER);
      if (id === null || seenIds.has(id)) id = properties.length + 1;
      while (seenIds.has(id)) id += 1;
      seenIds.add(id);
      properties.push({
        id,
        type: oneOf(p.type, propertyTypes, "owner-occupied"),
        marketValue: money(p.marketValue),
        mortgageOutstanding: money(p.mortgageOutstanding),
        monthlyMortgagePayment: money(p.monthlyMortgagePayment),
        monthlyGrossRent: money(p.monthlyGrossRent),
        monthlyOperatingExpenses: money(p.monthlyOperatingExpenses),
        saleEnabled: p.saleEnabled === true,
        salePrice: money(p.salePrice),
        transactionCosts: money(p.transactionCosts),
        plannedAge: (() => {
          const planned = boundedInt(p.plannedAge, 19, 100);
          return planned !== null && planned > form.currentAge
            ? planned
            : null;
        })(),
      });
    }
  }
  form.properties = properties.length > 0 ? properties : [emptyProperty(1)];

  // Assumptions: withdrawal from the offered options; return and
  // inflation finite within the homepage check's bounds (a carried
  // assumption saved into the draft must survive the round trip).
  const withdrawal = finite(f.withdrawalRate);
  form.withdrawalRate =
    withdrawal !== null &&
    (WITHDRAWAL_RATE_OPTIONS as readonly number[]).includes(withdrawal)
      ? (withdrawal as WithdrawalRate)
      : defaults.withdrawalRate;
  const nominalReturn = finite(f.nominalReturn);
  form.nominalReturn =
    nominalReturn !== null && nominalReturn >= 0 && nominalReturn <= 0.3
      ? nominalReturn
      : defaults.nominalReturn;
  const inflation = finite(f.inflation);
  form.inflation =
    inflation !== null && inflation >= 0 && inflation <= 0.2
      ? inflation
      : defaults.inflation;

  // Flexibility scenarios: known ids only, money-or-null each.
  const scenarioRaw =
    f.scenarioIncomes !== null &&
    typeof f.scenarioIncomes === "object" &&
    !Array.isArray(f.scenarioIncomes)
      ? (f.scenarioIncomes as Record<string, unknown>)
      : {};
  const scenarioIncomes: Partial<
    Record<FlexibilityScenarioId, number | null>
  > = {};
  for (const scenario of FLEXIBILITY_SCENARIOS) {
    if (scenario.id in scenarioRaw)
      scenarioIncomes[scenario.id] = money(scenarioRaw[scenario.id]);
  }
  form.scenarioIncomes = scenarioIncomes;
  form.selectedScenario = oneOf(
    f.selectedScenario,
    FLEXIBILITY_SCENARIOS.map((s) => s.id),
    defaults.selectedScenario,
  );

  const stepRaw = obj.step;
  const step: Step =
    stepRaw === "results"
      ? "results"
      : boundedInt(stepRaw, 1, 4) !== null
        ? (boundedInt(stepRaw, 1, 4) as Step)
        : 1;
  const profileTouched = Array.isArray(obj.profileTouched)
    ? obj.profileTouched.filter(
        (v): v is string =>
          v === "maritalStatus" || v === "dependants" ||
          v === "employmentStatus",
      )
    : // Older drafts: assume profile values were entered.
      ["maritalStatus", "dependants", "employmentStatus"];
  return { form, step, demoFigures: obj.demoFigures === true, profileTouched };
}

export default function FreedomCalculator() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormState>(initialForm);
  const [resultsShimmerDone, setResultsShimmerDone] = useState(false);
  const [planNoteShown, setPlanNoteShown] = useState(false);
  const [demoNoteShown, setDemoNoteShown] = useState(false);
  const completedTracked = useRef(false);
  const startedTracked = useRef(false);
  const resultViewTracked = useRef(false);
  const demoApplied = useRef(false);
  // The draft-save effect skips its first run on mount, so it never
  // overwrites a stored draft with the blank form before the
  // restore effect below has read it.
  const draftSaveSkipped = useRef(false);
  // Set by "Clear all" (resetAll): the blank form it restores must
  // not be written back as a fresh draft by the save effect below.
  const suppressNextDraftSave = useRef(false);
  // The pending debounced draft write, so "Clear my data"
  // (PrivacyControls) can cancel it before it rewrites a cleared
  // draft.
  const draftSaveTimer = useRef<number | null>(null);
  const nextPropertyId = useRef(2);
  const [currentYear, setCurrentYear] = useState<number | null>(null);
  const [calcDate, setCalcDate] = useState<string | null>(null);
  const calculatorRef = useRef<HTMLDivElement>(null);
  const previousStep = useRef<Step>(1);

  // Presentation only: after a step change, return to the top of the
  // calculator and move focus to the new step heading. Without this,
  // tapping Continue at the bottom lands mid-way through the next step.
  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    const frame = requestAnimationFrame(() => {
      calculatorRef.current?.scrollIntoView({ block: "start" });
      calculatorRef.current
        ?.querySelector<HTMLElement>("[data-step-heading]")
        ?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [step]);

  // WP3 — scenario comparison: what-if adjustments for Scenario A/B.
  // The state lives here (never in `form`): the base inputs are never
  // written by scenario code — each scenario recomputes the engine
  // from a copy of engineInputs with its adjustment applied.
  const [scenarioA, setScenarioA] =
    useState<ScenarioAdjustment>(DEFAULT_SCENARIO_A);
  const [scenarioB, setScenarioB] =
    useState<ScenarioAdjustment>(DEFAULT_SCENARIO_B);

  // Freedom Score 2.0 Phase 2 carry-forward: values carried from the
  // homepage check (BasicFreedomCheck) via sessionStorage, read once
  // on mount. `carried` is the set of field keys whose current value
  // came from the homepage check — each renders a "From your
  // homepage check" badge until the user edits it or resets it.
  // `carriedBasicResults` is the homepage check's own display-only
  // results, shown in the Step 2 banner. The carried withdrawal
  // rate is snapped to the nearest withdrawal-rate option (the
  // calculator only offers 2.5%, 3%, 3.5% and 4%); the raw carried
  // value is kept so the Step 7 note can say so.
  const [carried, setCarried] = useState<Set<string>>(new Set());
  const [carriedBasicResults, setCarriedBasicResults] = useState<
    | NonNullable<
        FreedomScoreCarryForwardPayload["basicFreeResults"]
      >
    | null
  >(null);
  const [carriedWithdrawalRateRaw, setCarriedWithdrawalRateRaw] =
    useState<number | null>(null);
  // PR B continuity: where the carry came from (homepage check or
  // FIRE planner), the carried monthly spending offered one-tap on
  // Screen 1, the carried surplus behind the contribution field,
  // and whether the source figures were the starting example.
  const [carriedSource, setCarriedSource] = useState<
    "basic-freedom-check" | "fire-planner" | null
  >(null);
  const [carriedMonthlySpending, setCarriedMonthlySpending] =
    useState<number | null>(null);
  const [carriedSurplus, setCarriedSurplus] = useState<number | null>(null);
  const [carriedExampleDefaults, setCarriedExampleDefaults] =
    useState(false);
  const [demoCarryConfirmed, setDemoCarryConfirmed] = useState(false);
  const [profileTouched, setProfileTouched] = useState<Set<string>>(new Set());
  const [pendingCarryPayload, setPendingCarryPayload] =
    useState<import("@/lib/freedom-score-carryforward").ParsedFreedomScoreCarryForward | null>(null);
  const restoredDraftMeaningful = useRef(false);
  const touchProfile = (key: string) =>
    setProfileTouched((prev) => new Set(prev).add(key));

  // Shared "From your homepage check" badge for carried fields.
  const carriedBadge = (
    <span className="ml-2 rounded-full bg-emerald/10 px-2 py-0.5 text-xs font-bold text-emerald-dark">
      {carriedSource === "fire-planner"
        ? "From the FIRE planner"
        : "From your homepage check"}
    </span>
  );

  const clearCarried = (key: string) =>
    setCarried((prev) => {
      if (!prev.has(key)) return prev;
      const next = new Set(prev);
      next.delete(key);
      return next;
    });

  const clearAllCarried = () => {
    setCarried(new Set());
    setCarriedBasicResults(null);
    setCarriedWithdrawalRateRaw(null);
    setCarriedSource(null);
    setCarriedMonthlySpending(null);
    setCarriedSurplus(null);
    setCarriedExampleDefaults(false);
  };

  // One-tap reset: carried values back to the calculator defaults,
  // and the carried markers (and the homepage results banner)
  // cleared. Only fields that were actually carried are reset.
  function resetCarriedValues() {
    const defaults: Partial<FormState> = {};
    if (carried.has("currentAge"))
      defaults.currentAge = FREEDOM_DEFAULTS.currentAge;
    if (carried.has("unallocatedAssets")) defaults.unallocatedAssets = null;
    if (carried.has("annualRetirementExpenses"))
      defaults.annualRetirementExpenses = null;
    if (carried.has("knownMonthly")) defaults.knownMonthly = null;
    if (carried.has("monthlyInvestmentContribution"))
      defaults.monthlyInvestmentContribution = null;
    if (carried.has("withdrawalRate"))
      defaults.withdrawalRate = DEFAULT_WITHDRAWAL_RATE;
    if (carried.has("nominalReturn"))
      defaults.nominalReturn = FREEDOM_DEFAULTS.returnBefore;
    if (carried.has("inflation"))
      defaults.inflation = FREEDOM_DEFAULTS.inflation;
    setForm((f) => ({ ...f, ...defaults }));
    clearAllCarried();
  }

  // Step 7 only: carried assumptions back to the calculator defaults
  // (4% withdrawal, 6% return, 3% inflation).
  function resetCarriedAssumptions() {
    const defaults: Partial<FormState> = {};
    if (carried.has("withdrawalRate"))
      defaults.withdrawalRate = DEFAULT_WITHDRAWAL_RATE;
    if (carried.has("nominalReturn"))
      defaults.nominalReturn = FREEDOM_DEFAULTS.returnBefore;
    if (carried.has("inflation"))
      defaults.inflation = FREEDOM_DEFAULTS.inflation;
    setForm((f) => ({ ...f, ...defaults }));
    setCarried((prev) => {
      const next = new Set(prev);
      next.delete("withdrawalRate");
      next.delete("nominalReturn");
      next.delete("inflation");
      return next;
    });
    setCarriedWithdrawalRateRaw(null);
  }

  // One tap back to the calculator's own defaults (4% withdrawal,
  // 6% return a year, 3% inflation) — for anyone who changed an
  // assumption and wants the starting point back.
  function useDefaultAssumptions() {
    setForm((f) => ({
      ...f,
      withdrawalRate: DEFAULT_WITHDRAWAL_RATE,
      nominalReturn: FREEDOM_DEFAULTS.returnBefore,
      inflation: FREEDOM_DEFAULTS.inflation,
    }));
    setCarried((prev) => {
      const next = new Set(prev);
      next.delete("withdrawalRate");
      next.delete("nominalReturn");
      next.delete("inflation");
      return next;
    });
    setCarriedWithdrawalRateRaw(null);
  }

  // The carried "not yet split" holding is dismissed once the user
  // has split it across the Step 6 sub-fields.
  function dismissUnallocated() {
    setForm((f) => ({ ...f, unallocatedAssets: null }));
    clearCarried("unallocatedAssets");
  }

  // Count the carried homepage lump sum as one investment figure
  // instead of splitting it by hand: it moves into "Other
  // marketable securities", so the engine counts it as accessible
  // investable assets. The visitor can split it across the fields
  // below later if they like.
  function countUnallocatedAsInvestments() {
    setForm((f) => ({
      ...f,
      otherMarketableSecurities:
        (f.otherMarketableSecurities ?? 0) + (f.unallocatedAssets ?? 0),
      unallocatedAssets: null,
    }));
    clearCarried("unallocatedAssets");
  }

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  // ?demo=scenario-c — load the example figures and jump to the
  // results (used by the headless checks; the same figures are
  // available from the Step 2 button for any visitor).
  // ?demo=scenario-a — the same, for the calc-fix Scenario A inputs
  // (income and spending entered, no assets provided).
  useEffect(() => {
    if (demoApplied.current) return;
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const demo = params.get("demo");
    if (demo === "scenario-c") {
      demoApplied.current = true;
      setForm(demoScenarioC(nextPropertyId.current));
      nextPropertyId.current += 1;
      setDemoNoteShown(true);
      setStep("results");
    } else if (demo === "scenario-a") {
      demoApplied.current = true;
      setForm(demoScenarioA(nextPropertyId.current));
      nextPropertyId.current += 1;
      setDemoNoteShown(true);
      setStep("results");
    }
  }, []);

  // Draft restore: pick up where the visitor left off. Runs after
  // the demo effect (a ?demo= visit never restores a draft) and
  // before the carry-forward effect (a fresh homepage payload
  // applies on top of the restored draft). parseFreedomDraft
  // sanitises every field, so the restored form is always safe to
  // render — corrupt fields arrive as defaults, never as crashes.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("demo") !== null) return;
    const draft = parseFreedomDraft(readStorage(FREEDOM_DRAFT_KEY));
    if (draft === null) return;
    restoredDraftMeaningful.current =
      draft.step !== 1 ||
      JSON.stringify(draft.form) !== JSON.stringify(initialForm());
    setForm(draft.form);
    setStep(draft.step);
    setProfileTouched(new Set(draft.profileTouched));
    // Demo figures restore labelled as demo, never as own figures.
    if (draft.demoFigures) setDemoNoteShown(true);
  }, []);

  // Draft save: every change to the form or step is written to
  // localStorage (debounced), so closing the tab mid-way does not
  // lose everything. Figures stay in this browser only — nothing
  // is sent anywhere. Cleared by "Clear all" (resetAll), which also
  // suppresses the save its own reset would otherwise trigger, so
  // clearing does not immediately re-save a blank draft. The
  // suppression only applies while the form is still the blank
  // initial form at step 1, so a genuine edit after clearing an
  // already-blank form still saves normally.
  useEffect(() => {
    // Example figures are never saved over a real draft.
    if (demoNoteShown) return;
    if (!draftSaveSkipped.current) {
      draftSaveSkipped.current = true;
      return;
    }
    if (suppressNextDraftSave.current) {
      suppressNextDraftSave.current = false;
      if (
        step === 1 &&
        JSON.stringify(form) === JSON.stringify(initialForm())
      ) {
        return;
      }
    }
    const timer = window.setTimeout(() => {
      draftSaveTimer.current = null;
      writeStorage(
        FREEDOM_DRAFT_KEY,
        JSON.stringify({
          version: 1, form, step,
          demoFigures: demoNoteShown,
          profileTouched: [...profileTouched],
        }),
      );
    }, 400);
    draftSaveTimer.current = timer;
    return () => window.clearTimeout(timer);
  }, [form, step, demoNoteShown, profileTouched]);

  // "Clear my data" (PrivacyControls, below the calculator) removes
  // the draft key; cancel any debounced write still queued here so
  // it cannot rewrite the draft a fraction of a second later. The
  // next genuine edit saves a fresh draft as usual.
  useEffect(() => {
    function cancelPendingDraftSave() {
      if (draftSaveTimer.current !== null) {
        window.clearTimeout(draftSaveTimer.current);
        draftSaveTimer.current = null;
      }
    }
    window.addEventListener(
      CLEAR_SAVED_DATA_EVENT,
      cancelPendingDraftSave,
    );
    return () =>
      window.removeEventListener(
        CLEAR_SAVED_DATA_EVENT,
        cancelPendingDraftSave,
      );
  }, []);

  // Freedom Score 2.0 Phase 2 carry-forward: read the homepage
  // payload once on mount and clear the key (one-shot — a stale
  // payload can never prepopulate a later visit). It runs after the
  // demo effect and skips when ?demo= is present, so the demo
  // figures always win. It also re-runs when Next.js restores this
  // route from a cached <Activity> (the homepage writes a fresh
  // payload before navigating here, so a re-run only ever applies a
  // payload the visitor has just created). A partial payload applies
  // only the fields present; nothing is invented for the rest.
  // Direct entry (no payload) changes nothing.
  function applyCarryPayload(
    payload: import("@/lib/freedom-score-carryforward").ParsedFreedomScoreCarryForward,
    clearSplitForUnallocated = false,
  ) {
    const keys: string[] = [];
    if (payload.age !== undefined) keys.push("currentAge");
    if (payload.investableAssets !== undefined) {
      // Even S$0: a carried zero clears a stale unallocated lump.
      keys.push("unallocatedAssets");
    }
    if (payload.retirementExpensesAnnual !== undefined) {
      keys.push("annualRetirementExpenses");
    }
    if (payload.withdrawalRate !== undefined) {
      keys.push("withdrawalRate");
      if (
        nearestWithdrawalRate(payload.withdrawalRate.value) !==
        payload.withdrawalRate.value
      ) {
        setCarriedWithdrawalRateRaw(payload.withdrawalRate.value);
      }
    }
    if (payload.realReturn !== undefined) keys.push("nominalReturn");
    if (payload.inflation !== undefined) keys.push("inflation");
    if (payload.monthlySurplus !== undefined && payload.monthlySurplus !== null)
      keys.push("monthlyInvestmentContribution");
    if (payload.targetFreedomAge !== undefined)
      keys.push("targetFreedomAge");
    setCarriedSource(payload.source);
    setCarriedExampleDefaults(payload.exampleDefaults === true);
    if (payload.retirementExpensesAnnual !== undefined) {
      // Offered one-tap on Screen 1 — not silently copied into
      // current spending, because the source figure was
      // retirement spending.
      setCarriedMonthlySpending(payload.retirementExpensesAnnual / 12);
    }
    if (payload.monthlySurplus !== undefined && payload.monthlySurplus !== null) {
      setCarriedSurplus(payload.monthlySurplus);
    }
    setForm((f) => {
      const next = { ...f };
      if (payload.age !== undefined) {
        // A carried age of 81-99 must land in a valid state: target
        // and longevity move after it (target up to 100, longevity
        // up to 101) instead of clamping the age itself to 80.
        const ages = normalizeAgeTriple(
          payload.age,
          next.targetFreedomAge,
          next.longevityAge,
        );
        next.currentAge = ages.currentAge;
        next.targetFreedomAge = ages.targetFreedomAge;
        next.longevityAge = ages.longevityAge;
      }
      if (payload.investableAssets !== undefined) {
        if (clearSplitForUnallocated && payload.investableAssets.total > 0) {
          // Homepage lump replaces the draft split, so counting it
          // later cannot double-count the same money.
          next.cash = null; next.savings = null; next.fixedDeposits = null;
          next.otherLiquidDeposits = null; next.sgStocks = null;
          next.overseasStocks = null; next.etfs = null; next.reits = null;
          next.bonds = null; next.unitTrusts = null;
          next.otherMarketableSecurities = null;
        }
        next.unallocatedAssets =
          payload.investableAssets.total > 0
            ? payload.investableAssets.total
            : null;
      }
      if (payload.retirementExpensesAnnual !== undefined) {
        next.annualRetirementExpenses = payload.retirementExpensesAnnual;
        setRetirementTouched(true);
      }
      if (payload.withdrawalRate !== undefined) {
        next.withdrawalRate = nearestWithdrawalRate(
          payload.withdrawalRate.value,
        );
      }
      if (payload.realReturn !== undefined) {
        // The payload's "realReturn" is the homepage check's annual
        // return — a NOMINAL return (see
        // lib/freedom-score-carryforward.ts). It maps to the
        // calculator's nominal return (returnBefore), not to a real
        // return.
        next.nominalReturn = payload.realReturn.value;
      }
      if (payload.inflation !== undefined) {
        next.inflation = payload.inflation.value;
      }
      if (
        payload.monthlySurplus !== undefined &&
        payload.monthlySurplus !== null
      ) {
        next.monthlyInvestmentContribution = payload.monthlySurplus;
      }
      if (payload.targetFreedomAge !== undefined) {
        const ages = normalizeAgeTriple(
          next.currentAge,
          payload.targetFreedomAge,
          next.longevityAge,
        );
        next.targetFreedomAge = ages.targetFreedomAge;
        next.longevityAge = ages.longevityAge;
      }
      return next;
    });
    if (keys.length > 0) setCarried(new Set(keys));
    if (payload.basicFreeResults !== undefined) {
      setCarriedBasicResults(payload.basicFreeResults);
    }
  }

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("demo") !== null) return;
    const payload = consumeFreedomScoreCarryForward();
    if (payload === null) return;
    // Collision: never silently merge homepage figures onto a
    // meaningful saved draft (old splits/income/debts would mix).
    if (restoredDraftMeaningful.current) {
      setPendingCarryPayload(payload);
      return;
    }
    applyCarryPayload(payload);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      setCurrentYear(new Date().getFullYear()),
    );
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    trackFreedomCalculatorOpened();
  }, []);

  // Estimate-mode total: null when no category has a figure yet
  // (all blank), otherwise the sum of the entered categories.
  const estimatedMonthly: number | null = useMemo(() => {
    const values = EXPENSE_CATEGORIES.map(
      (c) => form.categories[c.id] ?? null,
    );
    if (values.every((v) => v === null)) return null;
    return values.reduce<number>((sum, v) => sum + (v ?? 0), 0);
  }, [form.categories]);
  // Current spending, annual. Null = the visitor has not entered
  // any spending figure yet — never the S$8,000 example. The
  // engine treats a missing figure as "not assessed".
  const annualCurrentExpenses: number | null =
    form.expenseMode === "known"
      ? form.knownMonthly === null
        ? null
        : form.knownMonthly * 12
      : estimatedMonthly === null
        ? null
        : estimatedMonthly * 12;
  const realReturn = realReturnFromNominal(
    form.nominalReturn,
    form.inflation,
  );

  // The Step 6 sub-fields the carried "not yet split" holding can be
  // allocated across (Decision 10): liquid assets + listed
  // investments only — CPF and property are never investable assets
  // in the homepage check's sense.
  const allocatedAssets =
    (form.cash ?? 0) +
    (form.savings ?? 0) +
    (form.fixedDeposits ?? 0) +
    (form.otherLiquidDeposits ?? 0) +
    (form.sgStocks ?? 0) +
    (form.overseasStocks ?? 0) +
    (form.etfs ?? 0) +
    (form.reits ?? 0) +
    (form.bonds ?? 0) +
    (form.unitTrusts ?? 0) +
    (form.otherMarketableSecurities ?? 0);


  // Lead-magnet quick totals: one figure per group. Editing a total
  // replaces the split with a single bucket (totals are what the
  // engine scores); the split stays editable in the detail
  // disclosures. Same inputs -> same score, always.
  // The displayed passive total INCLUDES net rental income (the
  // engine counts rent in sustainable passive income); editing the
  // total subtracts the rent back out, so rent is never counted
  // twice and the engine total matches the typed total.
  const netRentalAnnual = netRentalAnnualFromProperties(form.properties);
  const passiveTotalAnnual = passiveTotalAnnualWithRent(
    [
      form.bankInterest,
      form.bondInterest,
      form.sustainableDividends,
      form.sustainableReitDistributions,
      form.otherRecurringPassiveIncome,
    ],
    form.properties,
  );
  function setPassiveTotal(annual: number | null) {
    setForm((f) => ({
      ...f,
      ...passiveTotalPatchWithRent(
        annual,
        netRentalAnnualFromProperties(f.properties),
      ),
    }));
  }
  function setQuickTotal(kind: QuickTotalKind, v: number | null) {
    setForm((f) => ({
      ...f,
      ...quickTotalPatch(kind, v),
      // CPF quick total is held separately with provenance
      // "quick-total-only" — the split fields stay blank.
      ...(kind === "cpf" ? { cpfQuickTotal: v } : {}),
      ...(kind === "investments" && v !== null
        ? { unallocatedAssets: null }
        : {}),
    }));
    if (kind === "investments" && v !== null) clearCarried("unallocatedAssets");
  }
  // Editing a CPF split field means the split is now being
  // entered: the quick total no longer stands in for it.
  function setCpfSplit(
    key: "cpfOa" | "cpfSa" | "cpfRa" | "cpfMa",
    v: number | null,
  ) {
    setForm((f) => {
      const next = { ...f, [key]: v };
      const complete =
        next.cpfOa !== null && next.cpfSa !== null && next.cpfMa !== null;
      return { ...next, cpfQuickTotal: complete ? null : f.cpfQuickTotal };
    });
  }
  // Freedom spending defaults to today's spending (explicit in copy,
  // editable on the Confirm screen). Once the user edits it there,
  // it stops tracking.
  const [retirementTouched, setRetirementTouched] = useState(false);
  function setKnownMonthly(v: number | null) {
    setForm((f) => ({
      ...f, knownMonthly: v, expenseMode: "known",
      annualRetirementExpenses:
        !retirementTouched && f.annualRetirementExpenses === null && v !== null
          ? v * 12
          : !retirementTouched && v !== null &&
              f.annualRetirementExpenses === (f.knownMonthly ?? 0) * 12
            ? v * 12
            : f.annualRetirementExpenses,
    }));
  }

  // Asset group totals for progressive disclosure: the sum of the
  // figures entered in each group, or null when nothing in the
  // group has a figure yet. A total is never zero-filled.
  const liquidTotal = sumOrNull([
    form.cash,
    form.savings,
    form.fixedDeposits,
    form.otherLiquidDeposits,
  ]);
  const investmentsTotal = sumOrNull([
    form.sgStocks,
    form.overseasStocks,
    form.etfs,
    form.reits,
    form.bonds,
    form.unitTrusts,
    form.otherMarketableSecurities,
  ]);
  const cpfSplitTotal = sumOrNull([form.cpfOa, form.cpfSa, form.cpfRa, form.cpfMa]);
  const cpfProvenance = cpfSplitProvenance(form, form.cpfQuickTotal);
  const cpfTotal =
    cpfProvenance === "split-entered"
      ? cpfSplitTotal
      : form.cpfQuickTotal ?? cpfSplitTotal;
  const propertyEquityTotal = sumOrNull(
    form.properties.map((p) =>
      p.marketValue !== null && p.mortgageOutstanding !== null
        ? p.marketValue - p.mortgageOutstanding
        : null,
    ),
  );

  // Summary line for the Step 7 carried-assumptions note (Decisions
  // 3/4): only the assumptions actually carried are named.
  const carriedAssumptionSummary = [
    carried.has("withdrawalRate")
      ? `withdrawal rate ${formatPct(form.withdrawalRate)}${carriedWithdrawalRateRaw !== null ? ` (your check used ${formatPct(carriedWithdrawalRateRaw)} — matched to the nearest option)` : ""}`
      : null,
    carried.has("nominalReturn")
      ? `investment return ${formatPct(form.nominalReturn)} a year`
      : null,
    carried.has("inflation")
      ? `inflation ${formatPct(form.inflation)} a year`
      : null,
  ]
    .filter((part): part is string => part !== null)
    .join(", ");

  // Income fields are stored annual; the period toggle only changes display.
  const periodLabel = form.incomePeriod === "monthly" ? "month" : "year";
  function incomeDisplay(annual: number | null): number | null {
    if (annual === null) return null;
    return form.incomePeriod === "annual" ? annual : annual / 12;
  }
  function incomeFromDisplay(display: number | null): number | null {
    if (display === null) return null;
    return form.incomePeriod === "annual"
      ? display
      : Math.round(display * 12);
  }

  const engineInputs: FreedomScoreV2Inputs = useMemo(() => {
    const propertyInputs: PropertyInput[] = form.properties
      .filter((p) => {
        // An untouched property row contributes nothing.
        return (
          p.marketValue !== null ||
          p.mortgageOutstanding !== null ||
          p.monthlyMortgagePayment !== null ||
          p.monthlyGrossRent !== null ||
          p.monthlyOperatingExpenses !== null ||
          (p.saleEnabled && p.salePrice !== null)
        );
      })
      .map((p) => ({
        type: p.type,
        marketValue: p.marketValue,
        mortgageOutstanding: p.mortgageOutstanding,
        monthlyMortgagePayment: p.monthlyMortgagePayment,
        monthlyGrossRent: p.monthlyGrossRent,
        monthlyOperatingExpenses: p.monthlyOperatingExpenses,
        salePlan:
          p.saleEnabled &&
          (p.salePrice !== null ||
            p.transactionCosts !== null ||
            p.plannedAge !== null)
            ? {
                salePrice: p.salePrice,
                transactionCosts: p.transactionCosts,
                plannedAge: p.plannedAge,
              }
            : null,
      }));
    return {
      currentAge: form.currentAge,
      targetFreedomAge: form.targetFreedomAge,
      longevityAge: form.longevityAge,
      annualIncomeAfterTax: form.annualIncomeAfterTax,
      monthlyInvestmentContribution: form.monthlyInvestmentContribution,
      annualRetirementExpenses: form.annualRetirementExpenses,
      annualEssentialExpenses: form.annualEssentialExpenses,
      annualCurrentExpenses,
      cash: form.cash,
      savings: form.savings,
      fixedDeposits: form.fixedDeposits,
      otherLiquidDeposits: form.otherLiquidDeposits,
      sgStocks: form.sgStocks,
      overseasStocks: form.overseasStocks,
      etfs: form.etfs,
      reits: form.reits,
      bonds: form.bonds,
      unitTrusts: form.unitTrusts,
      otherMarketableSecurities: form.otherMarketableSecurities,
      cpf: {
        // Quick-total-only CPF: the total rides in the OA bucket
        // internally because the engine counts CPF toward net
        // worth only (bucket-neutral, score unchanged). It is
        // never displayed or carried as an OA split — provenance
        // travels with the payload instead.
        oa:
          cpfProvenance === "split-partial" && form.cpfQuickTotal !== null
            ? form.cpfQuickTotal
            : form.cpfOa ?? form.cpfQuickTotal,
        sa: cpfProvenance === "split-partial" && form.cpfQuickTotal !== null ? null : form.cpfSa,
        ra: cpfProvenance === "split-partial" && form.cpfQuickTotal !== null ? null : form.cpfRa,
        ma: cpfProvenance === "split-partial" && form.cpfQuickTotal !== null ? null : form.cpfMa,
        lifeMonthlyPayout: form.cpfLifeMonthlyPayout,
        lifeCommencementAge: form.cpfLifeCommencementAge,
      },
      properties: propertyInputs,
      otherAssets: form.otherAssets,
      otherLiabilities: form.otherLiabilities,
      monthlyDebtPayments: form.monthlyDebtPayments,
      bankInterest: form.bankInterest,
      bondInterest: form.bondInterest,
      sustainableDividends: form.sustainableDividends,
      sustainableReitDistributions: form.sustainableReitDistributions,
      otherRecurringPassiveIncome: form.otherRecurringPassiveIncome,
      grossDistributions: form.grossDistributions,
      returnOfCapital: form.returnOfCapital,
      withdrawalRate: form.withdrawalRate,
      realReturnBeforeFreedom: realReturn,
      scenarioIncomes: form.scenarioIncomes,
      selectedScenario: form.selectedScenario,
    };
  }, [form, annualCurrentExpenses, realReturn]);

  const validationErrors = useMemo(
    () => validateFreedomScoreV2Inputs(engineInputs),
    [engineInputs],
  );
  const results: FreedomScoreV2Result | null = useMemo(() => {
    if (validationErrors.length > 0) return null;
    try {
      return calculateFreedomScoreV2(engineInputs);
    } catch {
      return null;
    }
  }, [engineInputs, validationErrors]);

  // WP3 — scenario comparison: the same engine run twice more, from
  // copies of engineInputs with each scenario's adjustment applied
  // (the base result is passed through so the contribution kind adds
  // to what the simulation currently assumes). The base result — and
  // the base inputs — are never touched by scenario code. A null
  // scenario result renders "Not calculable yet" in its column.
  const scenarioAApplied = useMemo(
    () => applyScenarioAdjustment(engineInputs, scenarioA, results),
    [engineInputs, scenarioA, results],
  );
  const scenarioBApplied = useMemo(
    () => applyScenarioAdjustment(engineInputs, scenarioB, results),
    [engineInputs, scenarioB, results],
  );
  const scenarioAResult: FreedomScoreV2Result | null = useMemo(
    () =>
      scenarioAApplied.applicable
        ? recomputeFromInputs(scenarioAApplied.inputs)
        : null,
    [scenarioAApplied],
  );
  const scenarioBResult: FreedomScoreV2Result | null = useMemo(
    () =>
      scenarioBApplied.applicable
        ? recomputeFromInputs(scenarioBApplied.inputs)
        : null,
    [scenarioBApplied],
  );

  // WP4 live feedback (spec 3.5): display-only ratios from entered
  // values and existing engine outputs. They re-compute on every form
  // change because `results` and `annualCurrentExpenses` do. Guarded
  // by `results !== null`, exactly like the Step 4 surplus line.
  // The passive-income ratio deliberately does NOT reuse
  // results.lifestyleCoverage — that divides by annual *retirement*
  // expenses, while the in-step indicator is coverage of *current
  // monthly* spending.
  const passiveIncomeCoverage =
    results !== null && annualCurrentExpenses !== null
      ? passiveIncomeCoverageRatio(
          results.passiveIncome.sustainablePassiveIncome,
          annualCurrentExpenses,
        )
      : null;
  const essentialShare =
    results !== null && annualCurrentExpenses !== null
      ? essentialSpendingShare(
          form.annualEssentialExpenses,
          annualCurrentExpenses,
        )
      : null;
  const assetsRatio =
    results !== null
      ? accessibleAssetsRatio(
          results.accessibleInvestableAssets,
          results.freedomNumber.value,
        )
      : null;

  // Date of calculation: read client-side only (same deferred
  // requestAnimationFrame pattern as currentYear above, so the
  // prerender does not bake in a date).
  useEffect(() => {
    if (step !== "results") return;
    const frame = requestAnimationFrame(() =>
      setCalcDate(
        new Date().toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
      ),
    );
    return () => cancelAnimationFrame(frame);
  }, [step]);

  useEffect(() => {
    if (step !== "results") return;
    if (!resultViewTracked.current) {
      resultViewTracked.current = true;
      trackFreedomCalculatorResultViewed();
    }
    if (completedTracked.current) return;
    if (results === null) return;
    const params = {
      freedom_score: results.score.total,
      // A missing Freedom Number (null) is passed as NaN.
      // trackFreedomCalculatorCompleted fires freedom_score_complete
      // either way when the score itself is valid — with
      // completion_status "completed" when the number exists and
      // "completed_without_number" when it does not — and fires
      // nothing when the score itself is invalid.
      freedom_number: results.freedomNumber.value ?? NaN,
      freedom_age: results.projectedFreedomAge.age,
    };
    // Only mark tracked when the score itself is valid, so an
    // invalid result never blocks a later valid completion.
    if (
      !Number.isFinite(params.freedom_score) ||
      params.freedom_score < 0 ||
      params.freedom_score > 100
    )
      return;
    completedTracked.current = true;
    trackFreedomCalculatorCompleted(params);
  }, [step, results]);

  useEffect(() => {
    if (step !== "results" || resultsShimmerDone) return;
    const timer = setTimeout(() => setResultsShimmerDone(true), 350);
    return () => clearTimeout(timer);
  }, [step, resultsShimmerDone]);

  function changeCurrentAge(age: number) {
    // An edited age is no longer the homepage figure.
    clearCarried("currentAge");
    setForm((f) => ({
      ...f,
      ...normalizeAgeTriple(age, f.targetFreedomAge, f.longevityAge),
    }));
  }

  function changeTargetAge(age: number) {
    setForm((f) => ({
      ...f,
      ...normalizeAgeTriple(f.currentAge, age, f.longevityAge),
    }));
  }

  function changeLongevityAge(age: number) {
    setForm((f) => ({
      ...f,
      ...normalizeAgeTriple(f.currentAge, f.targetFreedomAge, age),
    }));
  }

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
      step === "results" ? 4 : ((step - 1) as Exclude<Step, "results">),
    );
  }

  function loadDemoFigures() {
    const demo = demoScenarioC(nextPropertyId.current);
    // The example figures replace the financial inputs, but keep the
    // visitor's Step 1 aspiration: the results header shows it
    // ("Your freedom aspiration: …") and it is display-only, so it
    // must survive the example-figures load. With no aspiration
    // chosen the fields stay null and no label renders.
    setForm((f) => ({
      ...demo,
      primaryAspiration: f.primaryAspiration,
      secondaryAspiration: f.secondaryAspiration,
    }));
    nextPropertyId.current += 1;
    setDemoNoteShown(true);
    setDemoCarryConfirmed(false);
    setProfileTouched(new Set(["maritalStatus", "dependants", "employmentStatus"]));
    // The demo figures replace everything, carried values included.
    clearAllCarried();
    goTo("results");
  }

  function resetAll() {
    suppressNextDraftSave.current = true;
    setForm(initialForm());
    setDemoNoteShown(false);
    setDemoCarryConfirmed(false);
    setProfileTouched(new Set());
    setPendingCarryPayload(null);
    restoredDraftMeaningful.current = false;
    setPlanNoteShown(false);
    clearAllCarried();
    // The saved draft goes too, and the visitor lands back at the
    // start — never on a results page scored from default figures.
    removeStorage(FREEDOM_DRAFT_KEY);
    setStep(1);
  }

  function fillTypicalScenarios() {
    const income = form.annualIncomeAfterTax;
    const spouse = form.spouseRecurringIncomeAnnual;
    setForm((f) => {
      const next = { ...f.scenarioIncomes };
      const fill = (
        id: FlexibilityScenarioId,
        value: number | null,
      ) => {
        if (next[id] === null || next[id] === undefined) next[id] = value;
      };
      fill("full-time", income);
      fill(
        "part-time",
        income === null ? null : Math.round(income / 2),
      );
      fill("self-employment", income);
      fill("career-break", spouse ?? 0);
      fill("complete-retirement", spouse ?? 0);
      return { ...f, scenarioIncomes: next };
    });
  }

  function updateProperty(id: number, patch: Partial<PropertyForm>) {
    setForm((f) => ({
      ...f,
      properties: f.properties.map((p) =>
        p.id === id ? { ...p, ...patch } : p,
      ),
    }));
  }

  function addProperty() {
    const id = nextPropertyId.current;
    nextPropertyId.current += 1;
    setForm((f) => ({ ...f, properties: [...f.properties, emptyProperty(id)] }));
  }

  function removeProperty(id: number) {
    setForm((f) => ({
      ...f,
      properties: f.properties.filter((p) => p.id !== id),
    }));
  }

  // Export — results first, then one section per wizard step.
  function buildFreedomExport(): ExportSpec | null {
    if (results === null) return null;
    const lines: string[] = [
      `Your Freedom Score: ${results.score.total} / 100 — ${results.score.band.label}`,
      ...(results.score.provisional
        ? [
            `Provisional score — missing: ${results.score.missingInputs.join(", ")}`,
          ]
        : []),
      `Freedom Number: ${formatSGD(results.freedomNumber.value)} (withdrawal rate ${formatPct(results.freedomNumber.withdrawalRate)} — an assumption, not a guarantee)`,
      `Current Freedom Status: ${results.fiStatus.label}${results.fiStatus.freedomRatio !== null ? ` (Freedom Ratio ${formatFreedomRatio(results.fiStatus.freedomRatio)})` : ""} — assessed from accessible assets against the Freedom Number, never from the savings rate`,
      `Savings rate: ${results.savingsRate !== null ? formatPct(results.savingsRate) : "not calculable yet"} (surplus ÷ income); monthly surplus ${formatSGD(results.flow.monthlySurplus)}, annual surplus ${formatSGD(results.flow.annualSurplus)}`,
      `Monthly investment contribution: ${formatSGD(results.flow.monthlyInvestmentContribution)}${results.flow.contributionMismatch.explanation !== null ? ` — ${results.flow.contributionMismatch.explanation}` : " (not provided — the projection uses the surplus instead)"}`,
      `Projected Freedom Age: ${
        results.projectedFreedomAge.age !== null
          ? `Age ${results.projectedFreedomAge.age}`
          : "Not yet projected"
      }`,
      `Accessible investable assets: ${formatSGD(results.accessibleInvestableAssets)}`,
      `Net Worth: ${formatSGD(results.netWorth.totalNetWorth)}${results.netWorth.complete ? "" : ` (${results.netWorth.bound === "unknown" ? "direction unknown" : results.netWorth.bound.replace("-", " ")} — some components not provided)`}`,
      `Sustainable passive income: ${formatSGD(results.passiveIncome.sustainablePassiveIncome)} a year (self-reported)`,
      ...(form.primaryAspiration !== null
        ? [
            `Your freedom aspiration: ${aspirationLabel(form.primaryAspiration)}${form.secondaryAspiration !== null ? ` + ${aspirationLabel(form.secondaryAspiration)}` : ""} — your choice of what freedom means to you; it does not change your score`,
          ]
        : []),
      "",
      "About you:",
      `- Age now: ${form.currentAge}; age you would like to be free: ${form.targetFreedomAge}; plan until age ${form.longevityAge}`,
      `- Country: ${form.country}; household: ${form.maritalStatus}; dependants: ${form.dependants}; employment: ${form.employmentStatus}`,
      `- Spouse recurring income: ${formatSGD(form.spouseRecurringIncomeAnnual)} a year`,
      "",
      "Money in:",
      `- Annual income after tax: ${formatSGD(form.annualIncomeAfterTax)}`,
      `- Monthly investment contribution: ${formatSGD(form.monthlyInvestmentContribution)} a month (what is actually invested each month — separate from the monthly surplus of ${formatSGD(results.flow.monthlySurplus)})`,
      `- Passive income a year: bank interest ${formatSGD(form.bankInterest)}, bond interest ${formatSGD(form.bondInterest)}, dividends ${formatSGD(form.sustainableDividends)}, REIT distributions ${formatSGD(form.sustainableReitDistributions)}, other recurring ${formatSGD(form.otherRecurringPassiveIncome)}`,
      `- Gross distributions: ${formatSGD(form.grossDistributions)}; return of capital: ${formatSGD(form.returnOfCapital)} (excluded from sustainable income)`,
      "",
      "Spending:",
      `- Current spending: ${formatSGD(annualCurrentExpenses)} a year${form.expenseMode === "estimate" ? " — estimated by category" : ""}`,
      `- Retirement spending: ${formatSGD(form.annualRetirementExpenses)} a year`,
      `- Essential spending: ${formatSGD(form.annualEssentialExpenses)} a year`,
      "",
      "Assets & liabilities:",
      `- Liquid: cash ${formatSGD(form.cash)}, savings ${formatSGD(form.savings)}, fixed deposits ${formatSGD(form.fixedDeposits)}, other liquid deposits ${formatSGD(form.otherLiquidDeposits)}`,
      `- Listed investments: SG stocks ${formatSGD(form.sgStocks)}, overseas stocks ${formatSGD(form.overseasStocks)}, ETFs ${formatSGD(form.etfs)}, REITs ${formatSGD(form.reits)}, bonds ${formatSGD(form.bonds)}, unit trusts ${formatSGD(form.unitTrusts)}, other ${formatSGD(form.otherMarketableSecurities)}`,
      form.cpfQuickTotal !== null
        ? `- CPF: ${formatSGD(form.cpfQuickTotal)} total — split not entered; CPF LIFE ${formatSGD(form.cpfLifeMonthlyPayout)} a month from age ${form.cpfLifeCommencementAge ?? "not set"}`
        : `- CPF: OA ${formatSGD(form.cpfOa)}, SA ${formatSGD(form.cpfSa)}, RA ${formatSGD(form.cpfRa)}, MA ${formatSGD(form.cpfMa)}; CPF LIFE ${formatSGD(form.cpfLifeMonthlyPayout)} a month from age ${form.cpfLifeCommencementAge ?? "not set"}`,
      ...form.properties.map(
        (p, i) =>
          `- Property ${i + 1} (${p.type}): value ${formatSGD(p.marketValue)}, mortgage ${formatSGD(p.mortgageOutstanding)}, gross rent ${formatSGD(p.monthlyGrossRent)} a month, operating expenses ${formatSGD(p.monthlyOperatingExpenses)} a month${p.saleEnabled && p.salePrice !== null ? `, planned sale at age ${p.plannedAge ?? "—"} for ${formatSGD(p.salePrice)}` : ""}`,
      ),
      `- Other assets: ${formatSGD(form.otherAssets)}; other liabilities: ${formatSGD(form.otherLiabilities)}; monthly debt payments: ${formatSGD(form.monthlyDebtPayments)}`,
      "",
      "Assumptions:",
      `- Withdrawal rate ${formatPct(form.withdrawalRate)}; nominal return ${formatPct(form.nominalReturn)} a year; inflation ${formatPct(form.inflation)} a year; real return ${formatPct(realReturn)} a year`,
      `- Plan until age ${form.longevityAge}`,
      `- Flexibility scenario: ${FLEXIBILITY_SCENARIO_LABELS[form.selectedScenario]}`,
      "",
      `Assumptions: ${FREEDOM_SCORE_DISCLAIMER_TEXT}`,
    ];
    return {
      title: "My Freedom Plan",
      filename: "My Freedom Plan — MyMoneyDecoder.html",
      lines,
    };
  }

  const stepNumber = step === "results" ? 5 : step;
  const projectedAge = results?.projectedFreedomAge.age ?? null;
  const freedomYear =
    projectedAge !== null && currentYear !== null
      ? currentYear + (projectedAge - form.currentAge)
      : null;
  const nextSteps = results !== null ? nextStepsFor(results) : [];
  const keyFactors = results !== null ? keyFactorsFor(results) : [];

  // Monthly figures for the charts section (WP2) — annual engine
  // values ÷ 12, null when the annual figure is missing.
  const monthlyPassiveIncome =
    results !== null &&
    results.passiveIncome.sustainablePassiveIncome !== null
      ? results.passiveIncome.sustainablePassiveIncome / 12
      : null;
  const monthlyRetirementExpenses =
    results !== null && results.fiStatus.annualRetirementExpenses !== null
      ? results.fiStatus.annualRetirementExpenses / 12
      : null;

  // Sensitivity — recomputed live from the user's own inputs via the
  // same engine, one assumption changed at a time. Never hardcoded.
  // A recompute that fails validation (e.g. a real return outside the
  // engine's −10%…+25% range) yields null for that row, not a crash.
  const sensitivity = useMemo(() => {
    if (results === null) return null;
    const freedomNumbers = WITHDRAWAL_RATE_OPTIONS.map((rate) => {
      try {
        const r = calculateFreedomScoreV2({
          ...engineInputs,
          withdrawalRate: rate as WithdrawalRate,
        });
        return {
          rate,
          value: r.freedomNumber.value,
          current: rate === form.withdrawalRate,
        };
      } catch {
        return { rate, value: null, current: rate === form.withdrawalRate };
      }
    });
    const projectedAges = [-0.01, 0, 0.01].map((delta) => {
      const realReturnAtDelta = realReturn + delta;
      try {
        const r = calculateFreedomScoreV2({
          ...engineInputs,
          realReturnBeforeFreedom: realReturnAtDelta,
        });
        return {
          delta,
          realReturn: realReturnAtDelta,
          age: r.projectedFreedomAge.age,
          status: r.projectedFreedomAge.status,
        };
      } catch {
        return {
          delta,
          realReturn: realReturnAtDelta,
          age: null,
          status: "not-projected" as const,
        };
      }
    });
    return { freedomNumbers, projectedAges };
  }, [engineInputs, form.withdrawalRate, realReturn, results]);
  // Net rental is only meaningful when a property actually carries
  // rent or operating expenses; otherwise the engine's 0 is "no
  // rental entered", not "zero rent".
  const hasRentalInput = form.properties.some(
    (p) => p.monthlyGrossRent !== null || p.monthlyOperatingExpenses !== null,
  );

  // Carry-forward to the Blueprint. The v2 wizard collects more
  // detail than the v1 payload shape holds, so the mapping is lossy
  // in documented ways (mirroring the v1 mapping notes in
  // lib/blueprint-questionnaire/carryforward.ts):
  // - Listed investments (7-way split) are summed back into one lump;
  //   unallocated carried assets travel separately and are flagged
  //   "check the split" in the Blueprint banner, never silently split.
  // - CPF OA/SA/RA/MA travel as the split the reader entered
  //   (conversion PR 1) as well as the lump, so Step 2 starts filled.
  // - Cash is the liquid total (cash + savings + fixed deposits +
  //   other liquid deposits), matching the engine's liquid bucket.
  // - Property values by type map to the three v1 property fields;
  //   mortgages are summed into one mortgage figure.
  // - Spouse income, stated monthly contribution, monthly debt
  //   payments and the withdrawal rate now carry too, so the
  //   Blueprint number starts on the same basis as the score.
  // - freeResults.freedomNumber is 0 when the Freedom Number was not
  //   calculable (retirement expenses missing); the Blueprint only
  //   displays the score and the projected age from freeResults.
  function buildCarryForward() {
    if (results === null) return null;
    // Null-preserving (PR B): a blank field travels as null
    // (unknown), never coerced to S$0. Sums are null when no
    // part was entered. Fields this wizard never collects as a
    // separate figure (other active/business income, loan split)
    // are null, not zero.
    const monthlyOrNull = (annual: number | null): number | null =>
      annual === null ? null : Math.round(annual / 12);
    const propertyValue = (t: PropertyType): number | null =>
      sumOrNull(
        form.properties
          .filter((p) => p.type === t)
          .map((p) => p.marketValue),
      );
    const totalMortgage = sumOrNull(
      form.properties.map((p) => p.mortgageOutstanding),
    );
    const listedTotal = sumOrNull([
      form.sgStocks,
      form.overseasStocks,
      form.etfs,
      form.reits,
      form.bonds,
      form.unitTrusts,
      form.otherMarketableSecurities,
    ]);
    const cpfSplit = sumOrNull([form.cpfOa, form.cpfSa, form.cpfRa, form.cpfMa]);
    const netRentalAnnual = hasRentalInput
      ? results.passiveIncome.netRentalIncome
      : null;
    return buildCarryForwardPayload({
      currentAge: form.currentAge,
      targetFreedomAge: form.targetFreedomAge,
      longevityAge: form.longevityAge,
      country: form.country,
      maritalStatus: form.maritalStatus,
      dependants: form.dependants,
      employmentStatus: form.employmentStatus,
      monthlyTakeHome: monthlyOrNull(form.annualIncomeAfterTax),
      monthlyOtherActive: null,
      monthlyDividends: monthlyOrNull(form.sustainableDividends),
      monthlyInterest: monthlyOrNull(
        sumOrNull([form.bankInterest, form.bondInterest]),
      ),
      monthlyRental: monthlyOrNull(netRentalAnnual),
      monthlyBusiness: null,
      monthlyOtherPassive: monthlyOrNull(form.otherRecurringPassiveIncome),
      expenseMode: form.expenseMode,
      knownMonthly: form.knownMonthly,
      categories: { ...form.categories },
      desiredMonthly: monthlyOrNull(form.annualRetirementExpenses),
      essentialMonthly: monthlyOrNull(form.annualEssentialExpenses),
      cash: sumOrNull([
        form.cash,
        form.savings,
        form.fixedDeposits,
        form.otherLiquidDeposits,
      ]),
      investments: listedTotal,
      cpf:
        cpfProvenance === "split-entered"
          ? cpfSplit
          : form.cpfQuickTotal ?? cpfSplit,
      primaryResidence: propertyValue("owner-occupied"),
      investmentProperty: propertyValue("investment"),
      otherProperty: propertyValue("other"),
      businessValue: null,
      otherAssets: form.otherAssets,
      mortgage: totalMortgage,
      otherLoans: null,
      creditCardDebt: null,
      otherLiabilities: form.otherLiabilities,
      inflation: form.inflation,
      returnBefore: form.nominalReturn,
      returnDuring: form.nominalReturn,
      // Split fields preserve null; provenance says whether a
      // split was entered at all.
      cpfOa: form.cpfOa,
      cpfSa: form.cpfSa,
      cpfRa: form.cpfRa,
      cpfMa: form.cpfMa,
      cpfSplitProvenance: cpfProvenance,
      spouseMonthlyIncome: monthlyOrNull(form.spouseRecurringIncomeAnnual),
      monthlyContribution: form.monthlyInvestmentContribution,
      monthlySurplus: carriedSurplus,
      monthlyDebtPayments: form.monthlyDebtPayments,
      withdrawalRate: form.withdrawalRate,
      unallocatedAssets: form.unallocatedAssets,
      // Demo/provisional guard (PR B): labelled in the payload
      // and in the Blueprint banner, never carried as real.
      profileEntered: {
        maritalStatus: profileTouched.has("maritalStatus"),
        dependants: profileTouched.has("dependants"),
        employmentStatus: profileTouched.has("employmentStatus"),
      },
      ...(demoNoteShown ? { demoFigures: true } : {}),
      ...(results.score.provisional ? { provisional: true } : {}),
      freeResults: {
        freedomScore: results.score.total,
        freedomNumber:
          results.freedomNumber.value === null
            ? null
            : Math.round(results.freedomNumber.value),
        projectedFreedomAge: results.projectedFreedomAge.age,
      },
    });
  }

  // Step 3 CTA, shared by the compact block under the key-figure
  // tiles (mobile audit finding 1) and the navy end card, which
  // stays as the repeat after the detail disclosures.
  function handleSeeFullPlan(
    placement: "compact" | "end",
    demoConfirmed = false,
  ) {
    // Demo guard: example figures carry only after an explicit
    // confirm (label + confirm), never silently as real figures.
    if (demoNoteShown && !demoCarryConfirmed && !demoConfirmed) {
      setPlanNoteShown(true);
      return;
    }
    const payload = buildCarryForward();
    // Answers are written only on this click, after the
    // carry-forward line in the CTA copy. If the write fails,
    // stay here and say so —
    // never navigate with nothing carried forward.
    const written =
      payload !== null &&
      writeStorage(CARRYFORWARD_KEY, JSON.stringify(payload));
    trackFreedomReportPreview({
      placement,
      carry_forward_status:
        payload === null ? "no_payload" : written ? "written" : "failed",
    });
    if (written) {
      router.push("/tools/freedom-blueprint");
    } else {
      setPlanNoteShown(true);
    }
  }

  return (
    <div
      ref={calculatorRef}
      className="scroll-mt-24 [&_button]:focus-visible:outline-none [&_button]:focus-visible:ring-4 [&_button]:focus-visible:ring-gold/40 [&_summary]:focus-visible:outline-none [&_summary]:focus-visible:ring-4 [&_summary]:focus-visible:ring-gold/40"
    >
      {/* Progress */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="font-display text-base font-extrabold text-navy" aria-live="polite">
            {step === "results"
              ? "Your results"
              : `Step ${step} of 4 — ${STEP_LABELS[step]}`}
          </p>
          <p className="text-sm text-slate">
            {step === "results"
              ? "Complete"
              : step < 4
                ? `Next: ${STEP_LABELS[step + 1]}`
                : "Final step"}
          </p>
        </div>
        <div
          className="mt-3 grid grid-cols-4 gap-1.5"
          role="progressbar"
          aria-label="Calculator progress"
          aria-valuemin={1}
          aria-valuemax={4}
          aria-valuenow={Math.min(stepNumber, 4)}
          aria-valuetext={
            step === "results" ? "Results" : `Step ${step} of 4`
          }
        >
          {([1, 2, 3, 4] as const).map((n) => (
            <span
              key={n}
              aria-hidden="true"
              className={`h-2 rounded-full ${
                stepNumber >= n ? "bg-emerald" : "bg-sage"
              }`}
            />
          ))}
        </div>
      </div>

      {pendingCarryPayload !== null && (
        <div className="mt-4 rounded-xl border border-gold bg-gold/10 px-5 py-4" role="alert">
          <p className="text-sm leading-relaxed text-navy">
            <strong>Homepage figures arrived, but you already have a saved draft here.</strong>{" "}
            Use the homepage figures on top of your draft, or keep your
            saved draft as it is? Nothing has been merged yet.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" className="min-h-11 rounded-full bg-emerald-dark px-5 py-2 font-display font-bold text-ivory"
              onClick={() => { applyCarryPayload(pendingCarryPayload, true); setPendingCarryPayload(null); }}>
              Use homepage figures
            </button>
            <button type="button" className="min-h-11 rounded-full border border-sage bg-white px-5 py-2 font-display font-bold text-navy"
              onClick={() => setPendingCarryPayload(null)}>
              Keep my saved draft
            </button>
          </div>
        </div>
      )}

      {/* Provisional score so far (steps 5–7): an early value moment
          before the heaviest step, labelled as provisional — it can
          only rise as more is entered. */}
      {typeof step === "number" &&
        results !== null &&
        (annualCurrentExpenses !== null || form.annualRetirementExpenses !== null) && (
          <div className="mt-4 rounded-xl border border-emerald/40 bg-emerald/5 px-5 py-4">
            <p className="text-sm leading-relaxed text-navy">
              {results.freedomNumber.value !== null && (
                <>
                  Freedom Number so far:{" "}
                  <strong>{formatSGD(results.freedomNumber.value)}</strong>
                  {" · "}
                </>
              )}
              Score so far:{" "}
              <strong>
                {results.score.total} / 100
                {results.score.provisional ? " (provisional)" : ""}
              </strong>
              {results.score.provisional &&
                " — it will move as you add more."}{" "}
              <button
                type="button"
                onClick={() => goTo("results")}
                className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
              >
                See your results so far →
              </button>
            </p>
          </div>
        )}

      {/* Screen 1 — Start: value in under a minute */}
      {step === 1 && (
        <section aria-labelledby="step-1-heading" className="mt-7">
          <h2 id="step-1-heading" data-step-heading tabIndex={-1} className="font-display text-3xl font-extrabold leading-tight text-navy outline-none">
            Your Freedom Score, in about 2 minutes
          </h2>
          <p className="mt-2 text-base text-slate">
            Seven short sections across four screens. Rough figures are fine — refine later.
            Blank never means zero.
          </p>
          {(carried.size > 0 || carriedBasicResults !== null) && (
            <div className="mt-4 rounded-xl border border-emerald/40 bg-emerald/5 px-5 py-4">
              <p className="text-sm text-navy">
                <strong>
                  Carried from{" "}
                  {carriedSource === "fire-planner"
                    ? "the FIRE planner"
                    : "your homepage check"}
                </strong>{" "}
                — marked below, change anything.
                {carriedBasicResults !== null && (
                  <> Freedom Number there: <strong>{formatSGD(carriedBasicResults.freedomNumber)}</strong>, {formatCoverage(carriedBasicResults.fiProgress)} funded.</>
                )}
              </p>
              {carriedExampleDefaults && (
                <p className="mt-1 text-sm font-semibold text-navy">
                  These are the FIRE planner&apos;s starting example
                  figures, not figures you entered — change every
                  one to your own.
                </p>
              )}
              {form.unallocatedAssets !== null &&
                form.unallocatedAssets > 0 && (
                  <p className="mt-1 text-sm text-navy">
                    Heads up: {formatSGD(form.unallocatedAssets)} of
                    carried assets is not split yet, so it is{" "}
                    <strong>not counted</strong> in your score until
                    you split it on the Your assets screen.
                  </p>
                )}
              <button type="button" onClick={resetCarriedValues} className="mt-2 text-sm font-bold text-emerald-dark underline underline-offset-2 hover:text-navy">
                Start fresh instead
              </button>
            </div>
          )}
          <div className={sectionClass}>
            <SliderField
              id="current-age"
              label="Your age"
              display={`${form.currentAge}`}
              min={CALCULATOR_AGE_LIMITS.current.min}
              max={CALCULATOR_AGE_LIMITS.current.max}
              step={1}
              value={form.currentAge}
              onChange={changeCurrentAge}
              hint="Slide to adjust."
              badge={carried.has("currentAge") ? carriedBadge : undefined}
            />
            <SliderField
              id="target-age"
              label="Freedom age goal"
              display={`${form.targetFreedomAge}`}
              min={Math.max(
                CALCULATOR_AGE_LIMITS.target.min,
                form.currentAge + 1,
              )}
              max={CALCULATOR_AGE_LIMITS.target.max}
              step={1}
              value={form.targetFreedomAge}
              onChange={changeTargetAge}
              hint="When work becomes a choice."
            />
            <div>
              <NullableMoneyField
                id="known-monthly-spending"
                label="Monthly spending (S$)"
                value={form.knownMonthly}
                onChange={(v) => {
                  setKnownMonthly(v);
                  clearCarried("knownMonthly");
                }}
                hint="Rough is fine. This sets your Freedom Number."
              />
              {carriedMonthlySpending !== null &&
                form.knownMonthly !== carriedMonthlySpending && (
                  <button
                    type="button"
                    onClick={() => {
                      setKnownMonthly(carriedMonthlySpending);
                      setCarried((prev) => new Set(prev).add("knownMonthly"));
                    }}
                    className="mt-2 inline-flex min-h-11 items-center rounded-full border border-emerald bg-emerald/10 px-4 py-2 text-sm font-bold text-emerald-dark hover:bg-emerald/20"
                  >
                    Use carried {formatSGD(carriedMonthlySpending)} a
                    month
                  </button>
                )}
              {carriedMonthlySpending !== null &&
                form.knownMonthly === carriedMonthlySpending && (
                  <p className="mt-2 text-sm text-slate">
                    Using your carried spending — change it if your
                    spending today is different from retirement
                    spending.
                    {carried.has("knownMonthly") && carriedBadge}
                  </p>
                )}
              <SliderField
                id="monthly-spending"
                label="Or slide"
                display={form.knownMonthly === null ? "Not set yet" : formatSGD(form.knownMonthly)}
                min={0} max={30000} step={100}
                value={Math.min(form.knownMonthly ?? 0, 30000)}
                onChange={(v) => setKnownMonthly(v)}
                hint="Up to S$30,000 — type more above."
              />
            </div>
            <fieldset>
              <legend className={labelClass}>Freedom means… <span className="font-normal text-slate">(optional)</span></legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {FREEDOM_ASPIRATIONS.map((a) => (
                  <button key={a.id} type="button" aria-pressed={form.primaryAspiration === a.id}
                    onClick={() => setForm((f) => ({ ...f, primaryAspiration: f.primaryAspiration === a.id ? null : a.id, aspirationSkipped: false }))}
                    className={`rounded-full border px-4 py-2.5 min-h-11 font-display text-sm font-bold pressable ${form.primaryAspiration === a.id ? "border-emerald bg-emerald-dark text-ivory" : "border-sage bg-white text-navy hover:border-emerald/60"}`}>
                    {a.label}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
          <Disclosure title="Household detail" detail="Optional — context only">
            <div className={sectionClass}>
            <CalculatorField
              id="country"
              label="Country of residence"
              description="S$ figures work wherever you are."
            >
              <select
                id="country"
                value={form.country}
                onChange={(e) => set("country", e.target.value)}
                className={inputClass}
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </CalculatorField>
            <div className="grid gap-6 sm:grid-cols-2">
              <CalculatorField id="marital-status" label="Household status">
                <select
                  id="marital-status"
                  value={form.maritalStatus}
                  onChange={(e) => { set("maritalStatus", e.target.value); touchProfile("maritalStatus"); }}
                  className={inputClass}
                >
                  {MARITAL_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </CalculatorField>
              <CalculatorField id="dependants" label="Number of dependants">
                <MoneyInput
                  id="dependants"
                  value={form.dependants}
                  onChange={(v) => {
                    set("dependants", Math.min(10, Math.max(0, Math.round(v))));
                    touchProfile("dependants");
                  }}
                  ariaLabel="Number of dependants"
                />
              </CalculatorField>
            </div>
            <CalculatorField
              id="employment-status"
              label="Employment status"
              optional
            >
              <select
                id="employment-status"
                value={form.employmentStatus}
                onChange={(e) => { set("employmentStatus", e.target.value); touchProfile("employmentStatus"); }}
                className={inputClass}
              >
                {EMPLOYMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </CalculatorField>
            <NullableMoneyField
              id="spouse-income"
              label="Partner income (S$ / year)"
              value={form.spouseRecurringIncomeAnnual}
              onChange={(v) => set("spouseRecurringIncomeAnnual", v)}
              hint="Context only — not scored directly."
            />
            </div>
          </Disclosure>
          <p className="mt-4 text-sm text-slate">
            Short on figures?{" "}
            <button type="button" onClick={loadDemoFigures} className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy">
              See an example result
            </button>
            {demoNoteShown && " — example figures loaded, change any of them."}
          </p>
        </section>
      )}

      {/* Screen 2 — Money in */}
      {step === 2 && (
        <section aria-labelledby="step-2-heading" className="mt-7">
          <h2 id="step-2-heading" data-step-heading tabIndex={-1} className="font-display text-3xl font-extrabold leading-tight text-navy outline-none">
            What comes in?
          </h2>
          <p className="mt-2 text-base text-slate">Two figures do most of the work. The rest is optional.</p>
          <div className="mt-4 flex gap-2" role="group" aria-label="Income period">
            {(["monthly", "annual"] as const).map((p) => (
              <button key={p} type="button" onClick={() => set("incomePeriod", p)} aria-pressed={form.incomePeriod === p}
                className={`rounded-full border px-5 py-3 min-h-11 font-display text-base font-bold ${form.incomePeriod === p ? "border-emerald bg-emerald-dark text-ivory" : "border-sage bg-white text-navy hover:border-emerald/60"}`}>
                Per {p === "monthly" ? "month" : "year"}
              </button>
            ))}
          </div>
          <div className={sectionClass}>
            <NullableMoneyField
              id="income-after-tax"
              label={`Take-home pay (S$ / ${periodLabel})`}
              value={incomeDisplay(form.annualIncomeAfterTax)}
              onChange={(v) =>
                set("annualIncomeAfterTax", incomeFromDisplay(v))
              }
              hint="After tax and CPF."
            />
            <div>
              <NullableMoneyField
                id="monthly-investment-contribution"
                label="You invest (S$ / month)"
                value={form.monthlyInvestmentContribution}
                onChange={(v) => {
                  set("monthlyInvestmentContribution", v);
                  clearCarried("monthlyInvestmentContribution");
                  // Clearing the contribution also clears the carried
                  // surplus behind it, so it cannot reappear in the
                  // Blueprint as savings.
                  if (v === null) setCarriedSurplus(null);
                }}
                hint={
                  carriedSurplus !== null &&
                  carried.has("monthlyInvestmentContribution")
                    ? "Carried monthly surplus — change it to what you actually invest. Blank = we use your surplus instead."
                    : "Blank = we use your surplus instead."
                }
              />
              {carried.has("monthlyInvestmentContribution") && (
                <p className="mt-1 text-sm text-slate">
                  Carried surplus{carriedBadge}
                </p>
              )}
              {results !== null &&
                results.flow.monthlySurplus !== null && (
                  <p className="mt-3 rounded-lg bg-sage/50 px-4 py-3 text-sm leading-relaxed text-navy">
                    Your monthly surplus is{" "}
                    <strong>
                      {formatSGD(results.flow.monthlySurplus)}
                    </strong>{" "}
                    (income{" "}
                    {formatSGD(results.flow.monthlyIncomeAfterTax)} a
                    month − current spending{" "}
                    {formatSGD(results.flow.monthlyCurrentExpenses)} a
                    month). Your surplus is what you{" "}
                    <em>could</em> invest — the contribution above is
                    what you actually do.
                  </p>
                )}
              {results !== null &&
                form.monthlyInvestmentContribution !== null &&
                results.flow.contributionMismatch.explanation !== null && (
                  <p
                    className={`mt-3 rounded-lg border px-4 py-3 text-sm leading-relaxed text-navy ${
                      results.flow.contributionMismatch.status === "match"
                        ? "border-emerald/40 bg-emerald/10"
                        : "border-gold bg-sage/50"
                    }`}
                  >
                    {results.flow.contributionMismatch.explanation}
                  </p>
                )}
            </div>
                        <NullableMoneyField
              id="passive-total"
              label={`Passive income total (S$ / ${periodLabel})`}
              value={incomeDisplay(passiveTotalAnnual)}
              onChange={(v) => setPassiveTotal(incomeFromDisplay(v))}
              hint={
                netRentalAnnual !== null && netRentalAnnual !== 0
                  ? `Dividends, interest, rent — one total is enough. Includes net rent of ${formatSGD(netRentalAnnual)} a year from your properties; editing this total adjusts the rest.`
                  : "Dividends, interest, rent — one total is enough."
              }
            />
          </div>
          <Disclosure title="Split passive income" detail="Optional detail">
            <div className={sectionClass}>
<div>
              <p className={labelClass}>
                Passive income split (S$ / {periodLabel})
              </p>
              <p className={hintClass}>
                Recurring income that does not depend on you working. These
                figures are self-reported — the calculator takes them as
                you enter them and never describes them as verified. Rental
                income is captured with your properties on the Your assets screen, not
                here, so it is never counted twice.
              </p>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <NullableMoneyField
                  id="bank-interest"
                  label={`Bank interest (S$ / ${periodLabel})`}
                  value={incomeDisplay(form.bankInterest)}
                  onChange={(v) => set("bankInterest", incomeFromDisplay(v))}
                />
                <NullableMoneyField
                  id="bond-interest"
                  label={`Bond interest (S$ / ${periodLabel})`}
                  value={incomeDisplay(form.bondInterest)}
                  onChange={(v) => set("bondInterest", incomeFromDisplay(v))}
                />
                <NullableMoneyField
                  id="dividends"
                  label={`Dividends (S$ / ${periodLabel})`}
                  value={incomeDisplay(form.sustainableDividends)}
                  onChange={(v) =>
                    set("sustainableDividends", incomeFromDisplay(v))
                  }
                  hint="Excluding any return-of-capital portion."
                  tooltipTerm="Return of capital"
                  tooltip="Your own capital coming back to you — not income your investments produced. It is tracked separately and excluded from sustainable income."
                />
                <NullableMoneyField
                  id="reit-distributions"
                  label={`REIT distributions (S$ / ${periodLabel})`}
                  value={incomeDisplay(form.sustainableReitDistributions)}
                  onChange={(v) =>
                    set(
                      "sustainableReitDistributions",
                      incomeFromDisplay(v),
                    )
                  }
                  hint="Excluding any return-of-capital portion."
                  tooltipTerm="Return of capital"
                  tooltip="Your own capital coming back to you — not income your investments produced. It is tracked separately and excluded from sustainable income."
                />
                <NullableMoneyField
                  id="other-passive"
                  label={`Other passive income (S$ / ${periodLabel})`}
                  value={incomeDisplay(form.otherRecurringPassiveIncome)}
                  onChange={(v) =>
                    set("otherRecurringPassiveIncome", incomeFromDisplay(v))
                  }
                />
              </div>
            </div>
            <div>
              <p className={labelClass}>
                Distributions (optional detail)
              </p>
              <p className={hintClass}>
                Gross distributions are shown on your results but never
                added to sustainable income. Return of capital is excluded
                from sustainable income — it is your own capital coming
                back, not income it produced.
              </p>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <NullableMoneyField
                  id="gross-distributions"
                  label={`Gross distributions received (S$ / ${periodLabel})`}
                  value={incomeDisplay(form.grossDistributions)}
                  onChange={(v) =>
                    set("grossDistributions", incomeFromDisplay(v))
                  }
                />
                <NullableMoneyField
                  id="return-of-capital"
                  label={`Return-of-capital portion (S$ / ${periodLabel})`}
                  value={incomeDisplay(form.returnOfCapital)}
                  onChange={(v) =>
                    set("returnOfCapital", incomeFromDisplay(v))
                  }
                  tooltipTerm="Return of capital"
                  tooltip="Your own capital coming back to you — not income your investments produced. It is tracked separately and excluded from sustainable income."
                />
              </div>
            </div>
            </div>
          </Disclosure>
        </section>
      )}

      {/* Screen 3 — Your assets */}
      {step === 3 && (
        <section aria-labelledby="step-3-heading" className="mt-7">
          <h2 id="step-3-heading" data-step-heading tabIndex={-1} className="font-display text-3xl font-extrabold leading-tight text-navy outline-none">
            What have you built?
          </h2>
          <p className="mt-2 text-base text-slate">Three totals. Split them later only if you like — totals are what count.</p>
          <div className={sectionClass}>
            <NullableMoneyField id="quick-cash" label="Cash & deposits (S$)" value={liquidTotal}
              onChange={(v) => setQuickTotal("liquid", v)} hint="Bank accounts, fixed deposits. Your cash cushion." />
            <NullableMoneyField id="quick-investments" label="Investments (S$)" value={investmentsTotal}
              onChange={(v) => setQuickTotal("investments", v)} hint="Stocks, ETFs, REITs, bonds, funds — one total." />
            <NullableMoneyField id="quick-cpf" label="CPF total (S$)" value={cpfTotal}
              onChange={(v) => setQuickTotal("cpf", v)} hint="All accounts together. One total is fine — we will not guess the OA / SA / MediSave split. Shown separately, never counted as spendable before retirement." />
            {cpfProvenance === "quick-total-only" && (
              <p className="text-sm text-slate">
                Split not entered — your Blueprint will ask you to
                split this total there. Nothing is assumed to be
                in OA.
              </p>
            )}
          </div>
          <Disclosure title="Split assets, CPF & property" detail="Optional detail">
          <div className={sectionClass}>
            {form.unallocatedAssets !== null &&
              form.unallocatedAssets > 0 && (
                <div className="rounded-xl border border-emerald/40 bg-emerald/5 px-5 py-4">
                  <p className="font-display text-base font-bold text-navy">
                    {formatSGD(form.unallocatedAssets)} from your homepage
                    check — not yet split
                    {carried.has("unallocatedAssets") && carriedBadge}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate">
                    Your homepage check gave one total for investable
                    assets. Split it across the fields below — only the
                    amounts in those fields count toward your results.
                    Money still sitting here isn&apos;t counted yet. Or
                    count it as one figure instead: it goes into Other
                    investments, and you can split it later if you like.
                  </p>
                  <button
                    type="button"
                    onClick={countUnallocatedAsInvestments}
                    className={buttonClasses({ variant: "primary", size: "sm", className: "mt-3 pressable" })}
                  >
                    Count it as one investment figure
                  </button>
                  <p className="mt-2 text-sm text-navy">
                    Allocated so far:{" "}
                    <strong>{formatSGD(allocatedAssets)}</strong> · Still
                    to split:{" "}
                    <strong>
                      {formatSGD(
                        Math.max(
                          0,
                          form.unallocatedAssets - allocatedAssets,
                        ),
                      )}
                    </strong>
                  </p>
                  {allocatedAssets >= form.unallocatedAssets && (
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <p className="text-sm font-bold text-emerald-dark">
                        Fully split — every dollar is now in the fields
                        below.
                      </p>
                      <button
                        type="button"
                        onClick={dismissUnallocated}
                        className="inline-flex min-h-11 items-center rounded-full border border-sage bg-white px-4 py-2 font-display text-sm font-bold text-navy pressable hover:border-emerald-dark"
                      >
                        Done — hide this
                      </button>
                    </div>
                  )}
                </div>
              )}
            <Disclosure
              title="Liquid assets"
              detail={
                liquidTotal === null
                  ? "Tap to add detail"
                  : `${formatSGD(liquidTotal)} total`
              }
            >
              <p className={hintClass}>
                Cash you could spend within days. Liquid assets alone fund
                your emergency reserve.
              </p>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <NullableMoneyField
                  id="cash"
                  label="Cash"
                  value={form.cash}
                  onChange={(v) => set("cash", v)}
                />
                <NullableMoneyField
                  id="savings"
                  label="Savings accounts"
                  value={form.savings}
                  onChange={(v) => set("savings", v)}
                />
                <NullableMoneyField
                  id="fixed-deposits"
                  label="Fixed deposits"
                  value={form.fixedDeposits}
                  onChange={(v) => set("fixedDeposits", v)}
                />
                <NullableMoneyField
                  id="other-liquid"
                  label="Other liquid deposits"
                  value={form.otherLiquidDeposits}
                  onChange={(v) => set("otherLiquidDeposits", v)}
                />
              </div>
            </Disclosure>
            <Disclosure
              title="Listed investments"
              detail={
                investmentsTotal === null
                  ? "Tap to add detail"
                  : `${formatSGD(investmentsTotal)} total`
              }
            >
              <p className={hintClass}>
                At current market value. Together with liquid assets, these
                are your accessible investable assets.
              </p>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <NullableMoneyField
                  id="sg-stocks"
                  label="Singapore stocks"
                  value={form.sgStocks}
                  onChange={(v) => set("sgStocks", v)}
                />
                <NullableMoneyField
                  id="overseas-stocks"
                  label="Overseas stocks"
                  value={form.overseasStocks}
                  onChange={(v) => set("overseasStocks", v)}
                />
                <NullableMoneyField
                  id="etfs"
                  label="ETFs"
                  value={form.etfs}
                  onChange={(v) => set("etfs", v)}
                />
                <NullableMoneyField
                  id="reits"
                  label="REITs"
                  value={form.reits}
                  onChange={(v) => set("reits", v)}
                />
                <NullableMoneyField
                  id="bonds"
                  label="Bonds"
                  value={form.bonds}
                  onChange={(v) => set("bonds", v)}
                />
                <NullableMoneyField
                  id="unit-trusts"
                  label="Unit trusts / funds"
                  value={form.unitTrusts}
                  onChange={(v) => set("unitTrusts", v)}
                />
                <NullableMoneyField
                  id="other-securities"
                  label="Other marketable securities"
                  value={form.otherMarketableSecurities}
                  onChange={(v) => set("otherMarketableSecurities", v)}
                />
              </div>
            </Disclosure>
            <Disclosure
              title="CPF"
              detail={
                cpfTotal === null
                  ? "Tap to add detail"
                  : `${formatSGD(cpfTotal)} total`
              }
            >
              <p className={hintClass}>
                CPF is never counted as accessible capital — it counts
                toward net worth only. CPF LIFE is a future income stream
                from its commencement age, not a lump sum you can spend
                today.
                {form.cpfQuickTotal !== null &&
                  ` You entered one total of ${formatSGD(form.cpfQuickTotal)} with no split — filling in any account below replaces that total with your split.`}
              </p>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <NullableMoneyField
                  id="cpf-oa"
                  label="CPF Ordinary Account (OA)"
                  value={form.cpfOa}
                  onChange={(v) => setCpfSplit("cpfOa", v)}
                />
                <NullableMoneyField
                  id="cpf-sa"
                  label="CPF Special Account (SA)"
                  value={form.cpfSa}
                  onChange={(v) => setCpfSplit("cpfSa", v)}
                />
                <NullableMoneyField
                  id="cpf-ra"
                  label="CPF Retirement Account (RA)"
                  value={form.cpfRa}
                  onChange={(v) => setCpfSplit("cpfRa", v)}
                />
                <NullableMoneyField
                  id="cpf-ma"
                  label="CPF MediSave Account (MA)"
                  value={form.cpfMa}
                  onChange={(v) => setCpfSplit("cpfMa", v)}
                />
                <NullableMoneyField
                  id="cpf-life-payout"
                  label="CPF LIFE payout (S$ / month)"
                  value={form.cpfLifeMonthlyPayout}
                  onChange={(v) => set("cpfLifeMonthlyPayout", v)}
                  hint="Expected monthly payout, self-reported. Counted only from the commencement age below."
                  tooltipTerm="CPF LIFE"
                  tooltip="Singapore's national longevity insurance annuity — a monthly payout for life from your commencement age, usually 65. It counts as sustainable passive income from that age."
                />
                <CalculatorField
                  id="cpf-life-age"
                  label="CPF LIFE commencement age"
                  optional
                  description="Between 65 and 70 in most cases; the calculator accepts 55 to 100."
                >
                  <input
                    id="cpf-life-age"
                    type="number"
                    min={55}
                    max={100}
                    step={1}
                    value={
                      form.cpfLifeCommencementAge === null
                        ? ""
                        : form.cpfLifeCommencementAge
                    }
                    placeholder="Leave blank if not set"
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (raw.trim() === "") {
                        set("cpfLifeCommencementAge", null);
                        return;
                      }
                      const n = Math.round(Number(raw));
                      set(
                        "cpfLifeCommencementAge",
                        Number.isFinite(n)
                          ? Math.min(100, Math.max(55, n))
                          : null,
                      );
                    }}
                    aria-label="CPF LIFE commencement age"
                    className={inputClass}
                  />
                </CalculatorField>
              </div>
            </Disclosure>
            <Disclosure
              title="Property"
              detail={
                propertyEquityTotal === null
                  ? "Tap to add detail"
                  : `${formatSGD(propertyEquityTotal)} equity`
              }
            >
              <p className={hintClass}>
                Your home is not counted toward your Freedom Number — you
                cannot spend it — but its equity counts toward net worth.
                Net rental income is gross rent minus operating expenses;
                mortgage payments are not deducted again, because the
                mortgage is already reflected in the equity and in your
                monthly debt payments.
              </p>
              <div className="mt-4 space-y-5">
                {form.properties.map((p, i) => {
                  const equity =
                    p.marketValue !== null && p.mortgageOutstanding !== null
                      ? p.marketValue - p.mortgageOutstanding
                      : null;
                  const netRental =
                    p.monthlyGrossRent !== null ||
                    p.monthlyOperatingExpenses !== null
                      ? ((p.monthlyGrossRent ?? 0) -
                          (p.monthlyOperatingExpenses ?? 0)) *
                        12
                      : null;
                  return (
                    <div
                      key={p.id}
                      className="rounded-xl border border-sage bg-white px-5 py-4"
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="font-display text-base font-bold text-navy">
                          Property {i + 1}
                        </p>
                        {form.properties.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeProperty(p.id)}
                            className="text-sm font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                          >
                            Remove this property
                          </button>
                        )}
                      </div>
                      <div className="mt-4 grid gap-5 sm:grid-cols-2">
                        <CalculatorField
                          id={`property-type-${p.id}`}
                          label="Type"
                        >
                          <select
                            id={`property-type-${p.id}`}
                            value={p.type}
                            onChange={(e) =>
                              updateProperty(p.id, {
                                type: e.target.value as PropertyType,
                              })
                            }
                            className={inputClass}
                          >
                            <option value="owner-occupied">
                              Owner-occupied
                            </option>
                            <option value="investment">
                              Investment property
                            </option>
                            <option value="other">Other property</option>
                          </select>
                        </CalculatorField>
                        <NullableMoneyField
                          id={`property-value-${p.id}`}
                          label="Current market value"
                          value={p.marketValue}
                          onChange={(v) =>
                            updateProperty(p.id, { marketValue: v })
                          }
                        />
                        <NullableMoneyField
                          id={`property-mortgage-${p.id}`}
                          label="Mortgage outstanding"
                          value={p.mortgageOutstanding}
                          onChange={(v) =>
                            updateProperty(p.id, { mortgageOutstanding: v })
                          }
                        />
                        <NullableMoneyField
                          id={`property-payment-${p.id}`}
                          label="Monthly mortgage payment (S$ / month)"
                          value={p.monthlyMortgagePayment}
                          onChange={(v) =>
                            updateProperty(p.id, {
                              monthlyMortgagePayment: v,
                            })
                          }
                        />
                        <NullableMoneyField
                          id={`property-rent-${p.id}`}
                          label="Monthly gross rent (S$ / month)"
                          value={p.monthlyGrossRent}
                          onChange={(v) =>
                            updateProperty(p.id, { monthlyGrossRent: v })
                          }
                          hint="Leave blank for a home you live in."
                        />
                        <NullableMoneyField
                          id={`property-opex-${p.id}`}
                          label="Monthly operating expenses (S$ / month)"
                          value={p.monthlyOperatingExpenses}
                          onChange={(v) =>
                            updateProperty(p.id, {
                              monthlyOperatingExpenses: v,
                            })
                          }
                          hint="Expenses, maintenance, property tax and other operating costs. Not mortgage payments."
                        />
                      </div>
                      {(equity !== null || netRental !== null) && (
                        <p className="mt-4 rounded-lg bg-sage/50 px-4 py-3 text-sm text-navy">
                          {equity !== null && (
                            <>
                              Equity: <strong>{formatSGD(equity)}</strong>
                            </>
                          )}
                          {equity !== null && netRental !== null && " · "}
                          {netRental !== null && (
                            <>
                              Net rental income:{" "}
                              <strong>{formatSGD(netRental)} a year</strong>
                            </>
                          )}
                        </p>
                      )}
                      <label className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-slate">
                        <input
                          type="checkbox"
                          checked={p.saleEnabled}
                          onChange={(e) =>
                            updateProperty(p.id, {
                              saleEnabled: e.target.checked,
                            })
                          }
                          className="mt-0.5 h-4 w-4 accent-emerald"
                        />
                        <span>
                          <strong className="text-navy">
                            Plan to sell or downsize this property
                          </strong>{" "}
                          — the sale proceeds are modelled only in the
                          projected Freedom Age, at the planned age.
                        </span>
                      </label>
                      {p.saleEnabled && (
                        <div className="mt-4 grid gap-5 sm:grid-cols-3">
                          <NullableMoneyField
                            id={`property-sale-price-${p.id}`}
                            label="Expected sale price"
                            value={p.salePrice}
                            onChange={(v) =>
                              updateProperty(p.id, { salePrice: v })
                            }
                          />
                          <NullableMoneyField
                            id={`property-sale-costs-${p.id}`}
                            label="Transaction costs"
                            value={p.transactionCosts}
                            onChange={(v) =>
                              updateProperty(p.id, { transactionCosts: v })
                            }
                            hint="Agent, legal and stamp duty."
                          />
                          <CalculatorField
                            id={`property-sale-age-${p.id}`}
                            label="Planned sale age"
                            optional
                          >
                            <input
                              id={`property-sale-age-${p.id}`}
                              type="number"
                              min={form.currentAge + 1}
                              max={100}
                              step={1}
                              value={
                                p.plannedAge === null ? "" : p.plannedAge
                              }
                              placeholder="Leave blank if not set"
                              onChange={(e) => {
                                const raw = e.target.value;
                                if (raw.trim() === "") {
                                  updateProperty(p.id, { plannedAge: null });
                                  return;
                                }
                                const n = Math.round(Number(raw));
                                updateProperty(p.id, {
                                  plannedAge: Number.isFinite(n)
                                    ? Math.min(
                                        100,
                                        Math.max(form.currentAge + 1, n),
                                      )
                                    : null,
                                });
                              }}
                              aria-label="Planned sale age"
                              className={inputClass}
                            />
                          </CalculatorField>
                        </div>
                      )}
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={addProperty}
                  className="rounded-full border border-sage bg-white px-5 py-3 min-h-11 font-display text-base font-bold text-navy pressable hover:border-emerald-dark"
                >
                  + Add another property
                </button>
              </div>
            </Disclosure>
            <div>
              <p className={labelClass}>Other assets & liabilities</p>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <NullableMoneyField
                  id="other-assets"
                  label="Other assets"
                  value={form.otherAssets}
                  onChange={(v) => set("otherAssets", v)}
                  hint="Anything else of value not listed above."
                />
                <NullableMoneyField
                  id="other-liabilities"
                  label="Other liabilities"
                  value={form.otherLiabilities}
                  onChange={(v) => set("otherLiabilities", v)}
                  hint="Loans, cards and other debts not tied to a property above. Subtracted from your accessible capital in the score, so borrowing to invest does not raise it. Do not list a property mortgage here as well — it is already netted in the property equity."
                />
                <NullableMoneyField
                  id="monthly-debt"
                  label="Total monthly debt payments (S$ / month)"
                  value={form.monthlyDebtPayments}
                  onChange={(v) => set("monthlyDebtPayments", v)}
                  hint="Mortgage, loans and cards combined, per month. Used to compare debt obligations with recurring household income."
                />
              </div>
            </div>
            <LiveFeedback
              assetsRatio={
                assetsRatio !== null &&
                results !== null &&
                results.accessibleInvestableAssets !== null &&
                results.freedomNumber.value !== null
                  ? {
                      ratio: capDisplayRatio(assetsRatio),
                      accessible: results.accessibleInvestableAssets,
                      freedomNumber: results.freedomNumber.value,
                      withdrawalRate: results.freedomNumber.withdrawalRate,
                    }
                  : null
              }
              hints={
                assetsRatio === null
                  ? [
                      "Add your expected spending after financial freedom on the previous step — or use your current spending — to see how your assets compare with your Freedom Number.",
                    ]
                  : []
              }
            />
          </div>
          </Disclosure>
        </section>
      )}

      {/* Screen 4 — Confirm */}
      {step === 4 && (
        <section aria-labelledby="step-4-heading" className="mt-7">
          <h2 id="step-4-heading" data-step-heading tabIndex={-1} className="font-display text-3xl font-extrabold leading-tight text-navy outline-none">
            Nearly there — confirm
          </h2>
          <p className="mt-2 text-base text-slate">
            Defaults: {formatPct(form.withdrawalRate)} withdrawal · {formatPct(form.nominalReturn)} return · {formatPct(form.inflation)} inflation · plan to {form.longevityAge}. Adjust below only if you disagree.
          </p>
          <div className={sectionClass}>
            <div>
              <NullableMoneyField
                id="retirement-spending"
                label={`Freedom spending (S$ / ${periodLabel})`}
                value={incomeDisplay(form.annualRetirementExpenses)}
                onChange={(v) => {
                  setRetirementTouched(true);
                  set("annualRetirementExpenses", incomeFromDisplay(v));
                  // An edited figure is no longer the homepage figure.
                  clearCarried("annualRetirementExpenses");
                }}
                hint="Defaults to today's spending. Change if freedom looks different."
                badge={
                  carried.has("annualRetirementExpenses")
                    ? carriedBadge
                    : undefined
                }
              />
              {/* Only offered once the visitor has entered their
                  own current spending — never a copy of the
                  S$8,000 example. */}
              {form.annualRetirementExpenses === null &&
                annualCurrentExpenses !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      set("annualRetirementExpenses", annualCurrentExpenses);
                      clearCarried("annualRetirementExpenses");
                    }}
                    className="mt-2 text-sm font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                  >
                    Use current spending (
                    {formatSGD(annualCurrentExpenses)} a year)
                  </button>
                )}
            </div>
            <div>
              <NullableMoneyField
                id="essential-spending"
                label={`Must-pay spending (S$ / ${periodLabel})`}
                value={incomeDisplay(form.annualEssentialExpenses)}
                onChange={(v) =>
                  set("annualEssentialExpenses", incomeFromDisplay(v))
                }
                hint="Housing, food, insurance. Sets your cash-cushion target."
              />
              {form.annualEssentialExpenses === null &&
                annualCurrentExpenses !== null && (
                  <button
                    type="button"
                    onClick={() =>
                      set("annualEssentialExpenses", annualCurrentExpenses)
                    }
                    className="mt-2 text-sm font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                  >
                    Use current spending (
                    {formatSGD(annualCurrentExpenses)} a year)
                  </button>
                )}
            </div>
            {form.annualIncomeAfterTax !== null &&
              annualCurrentExpenses !== null &&
              annualCurrentExpenses >
                form.annualIncomeAfterTax +
                  (form.bankInterest ?? 0) +
                  (form.bondInterest ?? 0) +
                  (form.sustainableDividends ?? 0) +
                  (form.sustainableReitDistributions ?? 0) +
                  (form.otherRecurringPassiveIncome ?? 0) && (
                <p className="rounded-lg border border-gold bg-sage/50 px-4 py-3 text-sm leading-relaxed text-navy">
                  Your spending is higher than your income right now, so
                  nothing is being invested. That is fine to model — the
                  results will show what closing the gap could do.
                </p>
              )}
            <LiveFeedback
              passiveIncomeCoverage={
                passiveIncomeCoverage !== null &&
                results !== null &&
                results.passiveIncome.sustainablePassiveIncome !== null &&
                annualCurrentExpenses !== null
                  ? {
                      ratio: capDisplayRatio(passiveIncomeCoverage),
                      sustainableAnnual:
                        results.passiveIncome.sustainablePassiveIncome,
                      currentAnnual: annualCurrentExpenses,
                    }
                  : null
              }
              essentialShare={
                essentialShare !== null &&
                form.annualEssentialExpenses !== null &&
                annualCurrentExpenses !== null
                  ? {
                      share: capDisplayRatio(essentialShare),
                      essentialAnnual: form.annualEssentialExpenses,
                      currentAnnual: annualCurrentExpenses,
                    }
                  : null
              }
              hints={[
                ...(passiveIncomeCoverage === null
                  ? [
                      "Add passive income and spending to see this.",
                    ]
                  : []),
                ...(essentialShare === null
                  ? [
                      "Add must-pay spending to see the split.",
                    ]
                  : []),
              ]}
            />
            <fieldset>
              <legend className={labelClass}>If work became optional, you would…</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {FLEXIBILITY_SCENARIOS.map((sc) => (
                  <button key={sc.id} type="button" aria-pressed={form.selectedScenario === sc.id}
                    onClick={() => set("selectedScenario", sc.id)}
                    className={`rounded-full border px-4 py-2.5 min-h-11 font-display text-sm font-bold pressable ${form.selectedScenario === sc.id ? "border-emerald bg-emerald-dark text-ivory" : "border-sage bg-white text-navy hover:border-emerald/60"}`}>
                    {FLEXIBILITY_SCENARIO_LABELS[sc.id]}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
          <Disclosure title="Spending by category" detail="Optional — estimate instead">
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Spending estimate method">
              <button type="button" onClick={() => set("expenseMode", "known")} aria-pressed={form.expenseMode === "known"}
                className={`rounded-full border px-5 py-3 min-h-11 font-display text-base font-bold ${form.expenseMode === "known" ? "border-emerald bg-emerald-dark text-ivory" : "border-sage bg-white text-navy hover:border-emerald/60"}`}>
                I know my spending
              </button>
              <button type="button" onClick={() => set("expenseMode", "estimate")} aria-pressed={form.expenseMode === "estimate"}
                className={`rounded-full border px-5 py-3 min-h-11 font-display text-base font-bold ${form.expenseMode === "estimate" ? "border-emerald bg-emerald-dark text-ivory" : "border-sage bg-white text-navy hover:border-emerald/60"}`}>
                Estimate by category
              </button>
            </div>
            <div className={sectionClass}>
            {form.expenseMode === "known" ? (
              <p className="text-sm text-slate">Using your monthly spending from the first screen. Switch to estimate to build it by category.</p>
            ) : false ? (
              <div>
                <NullableMoneyField
                  id="known-monthly-spending"
                  label="Monthly spending (S$)"
                  value={form.knownMonthly}
                  onChange={(v) => set("knownMonthly", v)}
                  hint="Rough is fine. Example: S$8,000."
                />
                <SliderField
                  id="monthly-spending"
                  label="Or slide"
                  display={
                    form.knownMonthly === null
                      ? "Not set yet"
                      : formatSGD(form.knownMonthly)
                  }
                  min={0}
                  max={30000}
                  step={100}
                  value={Math.min(form.knownMonthly ?? 0, 30000)}
                  onChange={(v) => set("knownMonthly", v)}
                  hint="Up to S$30,000 — type more above."
                />
              </div>
            ) : (
              <div>
                <p className={labelClass}>
                  Estimate your spending by category (S$ / month)
                </p>
                <p className={hintClass}>
                  For example, a typical household might spend about
                  S$8,000 a month across these — change every figure to
                  yours, or leave a category blank.
                </p>
                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  {EXPENSE_CATEGORIES.map((c) => (
                    <NullableMoneyField
                      key={c.id}
                      id={`expense-${c.id}`}
                      label={c.label}
                      value={form.categories[c.id] ?? null}
                      onChange={(v) =>
                        set("categories", {
                          ...form.categories,
                          [c.id]: v ?? 0,
                        })
                      }
                    />
                  ))}
                </div>
                <p className="mt-4 rounded-lg bg-sage/50 px-4 py-3 text-sm text-navy">
                  Estimated total:{" "}
                  {estimatedMonthly === null ? (
                    <strong>not set yet</strong>
                  ) : (
                    <>
                      <strong>{formatSGD(estimatedMonthly)} a month</strong>{" "}
                      ({formatSGD(estimatedMonthly * 12)} a year).
                    </>
                  )}
                </p>
              </div>
            )}
            </div>
          </Disclosure>
          <Disclosure title="Assumptions & scenario incomes" detail="Optional detail">
          <div className={sectionClass}>
            <div className="rounded-xl border border-emerald/40 bg-emerald/5 px-5 py-4">
              <p className="font-display text-base font-bold text-navy">
                Not sure what to pick? Use the defaults.
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate">
                4% withdrawal, 6% return a year and 3% inflation — the
                same starting point the calculator uses. You can change
                any of them afterwards.
              </p>
              <button
                type="button"
                onClick={useDefaultAssumptions}
                className={buttonClasses({ variant: "primary", size: "sm", className: "mt-3 pressable" })}
              >
                Use the defaults
              </button>
            </div>
            <div>
              <p className={labelClass}>
                Withdrawal rate (required)
                {carried.has("withdrawalRate") && carriedBadge}
              </p>
              <p className={hintClass}>
                The share of your Freedom Number you would draw each year.
                Your Freedom Number is annual retirement spending divided
                by this rate. For example, 4% means S$40,000 a year from
                every S$1m.
              </p>
              <div
                className="mt-3 flex flex-wrap gap-2"
                role="group"
                aria-label="Withdrawal rate"
              >
                {WITHDRAWAL_RATE_OPTIONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      set("withdrawalRate", r);
                      // An edited rate is no longer the homepage figure.
                      clearCarried("withdrawalRate");
                      setCarriedWithdrawalRateRaw(null);
                    }}
                    aria-pressed={form.withdrawalRate === r}
                    className={`rounded-full border px-5 py-3 min-h-11 font-display text-base font-bold ${
                      form.withdrawalRate === r
                        ? "border-emerald bg-emerald-dark text-ivory"
                        : "border-sage bg-white text-navy hover:border-emerald/60"
                    }`}
                  >
                    {formatPct(r)}
                  </button>
                ))}
              </div>
            </div>
            <SliderField
              id="nominal-return"
              label="Investment return (per year)"
              display={formatPct(form.nominalReturn)}
              min={ASSUMPTION_LIMITS.returnBefore.min}
              max={ASSUMPTION_LIMITS.returnBefore.max}
              step={0.001}
              value={form.nominalReturn}
              onChange={(v) => {
                set("nominalReturn", v);
                clearCarried("nominalReturn");
              }}
              hint="The return before adjusting for inflation. For example, 6% a year means S$60,000 of growth on S$1m before prices rise."
              tooltipTerm="Nominal return"
              tooltip="The return before adjusting for inflation. The projection converts it to a real return using your inflation assumption."
              badge={carried.has("nominalReturn") ? carriedBadge : undefined}
            />
            <CalculatorField
              id="exact-nominal-return"
              label="Exact nominal return"
              badge={carried.has("nominalReturn") ? carriedBadge : undefined}
            >
              <div className="flex items-center gap-2">
                <div className="w-36">
                  <MoneyInput
                    value={form.nominalReturn}
                    onChange={(v) => {
                      set(
                        "nominalReturn",
                        Math.min(
                          ASSUMPTION_LIMITS.returnBefore.max,
                          Math.max(
                            ASSUMPTION_LIMITS.returnBefore.min,
                            v,
                          ),
                        ),
                      );
                      clearCarried("nominalReturn");
                    }}
                    ariaLabel="Exact nominal return, percent"
                    toDisplay={(v) => Number((v * 100).toFixed(2))}
                    fromDisplay={(v) => v / 100}
                    min={0}
                  />
                </div>
                <span className="text-sm text-slate">% a year</span>
              </div>
            </CalculatorField>
            <SliderField
              id="inflation"
              label="Inflation (per year)"
              display={formatPct(form.inflation)}
              min={ASSUMPTION_LIMITS.inflation.min}
              max={ASSUMPTION_LIMITS.inflation.max}
              step={0.001}
              value={form.inflation}
              onChange={(v) => {
                set("inflation", v);
                clearCarried("inflation");
              }}
              hint="For example, 3% a year means prices roughly double in about 24 years."
              tooltipTerm="Inflation"
              tooltip="How much prices rise each year. The projection works in today's dollars, so inflation lowers the real return your money earns."
              badge={carried.has("inflation") ? carriedBadge : undefined}
            />
            <p className="rounded-lg bg-sage/50 px-4 py-3 text-sm leading-relaxed text-navy">
              Your assumed <strong>real return is {formatPct(realReturn)} a
              year</strong> — that is, ({formatPct(form.nominalReturn)}{" "}
              nominal return) adjusted for {formatPct(form.inflation)}{" "}
              inflation: (1 + nominal) ÷ (1 + inflation) − 1. The
              projection uses this real return, in today&apos;s dollars.
            </p>
            {(carried.has("withdrawalRate") ||
              carried.has("nominalReturn") ||
              carried.has("inflation")) && (
              <div className="rounded-xl border border-emerald/40 bg-emerald/5 px-5 py-4">
                <p className="font-display text-base font-bold text-navy">
                  Assumptions from your homepage check
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate">
                  {carriedAssumptionSummary} came from your homepage
                  check. The calculator&apos;s defaults are 4%
                  withdrawal, 6% return and 3% inflation.
                </p>
                <button
                  type="button"
                  onClick={resetCarriedAssumptions}
                  className="mt-3 rounded-full border border-sage bg-white px-5 py-3 min-h-11 font-display text-base font-bold text-navy pressable hover:border-emerald-dark"
                >
                  Use the calculator defaults instead
                </button>
              </div>
            )}
            <SliderField
              id="longevity"
              label="Plan until age"
              display={`${form.longevityAge}`}
              min={Math.max(
                CALCULATOR_AGE_LIMITS.longevity.min,
                form.targetFreedomAge + 1,
              )}
              max={CALCULATOR_AGE_LIMITS.longevity.max}
              step={1}
              value={form.longevityAge}
              onChange={changeLongevityAge}
              hint="The age your money needs to last until."
            />
            <div>
              <p className={labelClass}>Lifestyle flexibility</p>
              <p className={hintClass}>
                For each way of working, enter the recurring income you
                expect each year. Choose one scenario as the basis for
                your flexibility score. Leave a scenario blank if you have
                no figure for it.
              </p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={fillTypicalScenarios}
                  className="rounded-full border border-sage bg-white px-5 py-3 min-h-11 font-display text-base font-bold text-navy pressable hover:border-emerald-dark"
                >
                  Fill in typical values
                </button>
                <p className="mt-2 text-sm text-slate">
                  Fills empty fields only: full-time and self-employment
                  from your annual income, part-time at half of it, career
                  break and complete retirement from spouse income (or
                  S$0). Change any figure afterwards.
                </p>
              </div>
              <div className="mt-4 space-y-5">
                {FLEXIBILITY_SCENARIOS.map((s) => {
                  const id = s.id as FlexibilityScenarioId;
                  return (
                    <div
                      key={id}
                      className="rounded-xl border border-sage bg-white px-5 py-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="font-display text-base font-bold text-navy">
                          {s.label}
                        </p>
                        <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-navy">
                          <input
                            type="radio"
                            name="selected-scenario"
                            checked={form.selectedScenario === id}
                            onChange={() => set("selectedScenario", id)}
                            className="h-4 w-4 accent-emerald"
                          />
                          Use for my flexibility score
                        </label>
                      </div>
                      <div className="mt-3">
                        <NullableMoneyField
                          id={`scenario-${id}`}
                          label="Expected income (S$ / year)"
                          value={form.scenarioIncomes[id] ?? null}
                          onChange={(v) =>
                            set("scenarioIncomes", {
                              ...form.scenarioIncomes,
                              [id]: v,
                            })
                          }
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <p className="rounded-lg bg-sage/50 px-4 py-3 text-sm leading-relaxed text-navy">
              Based on your income and spending, you are investing about{" "}
              <strong>
                {results?.annualNetInvestment !== null &&
                results?.annualNetInvestment !== undefined
                  ? formatSGD(results.annualNetInvestment)
                  : "—"}{" "}
                a year
              </strong>{" "}
              while working. If that looks wrong, go back and check your
              income and spending.
            </p>
          </div>
          </Disclosure>
        </section>
      )}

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
            data-step-heading
            tabIndex={-1}
            className="font-display text-3xl font-extrabold leading-tight text-navy outline-none"
          >
            Your illustrative results
          </h2>
          {form.primaryAspiration !== null && (
            <p className="mt-3 text-sm leading-relaxed text-slate">
              Your freedom aspiration:{" "}
              <strong className="text-navy">
                {aspirationLabel(form.primaryAspiration)}
              </strong>
              {form.secondaryAspiration !== null && (
                <>
                  {" "}
                  and{" "}
                  <strong className="text-navy">
                    {aspirationLabel(form.secondaryAspiration)}
                  </strong>
                </>
              )}
              .{" "}
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
              >
                Change it
              </button>
            </p>
          )}
          {form.primaryAspiration === null && form.aspirationSkipped && (
            <p className="mt-3 text-sm leading-relaxed text-slate">
              You skipped the “what does freedom mean to you” question —
              it doesn&apos;t change your score.{" "}
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
              >
                Add it now
              </button>
            </p>
          )}
          {demoNoteShown && (
            <p className="mt-3 rounded-lg border border-gold bg-sage/50 px-4 py-3 text-sm leading-relaxed text-navy">
              These results use the <strong>example figures</strong> — an
              affluent investor in their early 50s. Change any figure in
              the steps above to see your own position.
            </p>
          )}

          {results === null && (
            <div className="mt-6 rounded-xl border border-gold bg-sage/50 px-5 py-4">
              <p className="font-display text-lg font-bold text-navy">
                We could not calculate a score from these inputs
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate">
                {validationErrors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setStep(1)}
                className={buttonClasses({ variant: "primary", size: "sm", className: "mt-4 pressable" })}
              >
                Go back and fix your inputs
              </button>
            </div>
          )}

          {results !== null && (
            <>
              {/* Value first: the four answers before score detail,
                  methodology or disclaimers. Same engine values. */}
              {results.score.provisional && (
                <div role="alert" className="mt-6 rounded-panel border-2 border-gold bg-gold/15 px-5 py-5">
                  <p className="font-display text-xl font-extrabold leading-snug text-navy">
                    Incomplete score — this does not mean you are behind.
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-navy">
                    Some information is still missing
                    {results.score.missingInputs.length > 0 && (
                      <> ({results.score.missingInputs.map(humanizeMissing).join(", ")})</>
                    )}, so parts of your score could not be calculated.
                    Those parts count as 0 for now and their weight is
                    not shared out to the rest — that alone can make the
                    total look low. Treat it as{" "}
                    <strong>incomplete, not a verdict</strong> on where
                    you stand. Assessment completeness:{" "}
                    {results.score.completeness.completenessPercent}%.
                    Complete the missing inputs below and the score
                    will move — up or down.
                  </p>
                </div>
              )}
              <section aria-labelledby="four-answers-heading" className="mt-6">
                <h3 id="four-answers-heading" className="font-display text-xl font-extrabold text-navy">
                  Your four answers
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-panel bg-white/70 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate">
                      Am I financially on track?
                    </p>
                    <p className="mt-1 font-display text-lg font-extrabold leading-snug text-navy">
                      {results.score.provisional
                        ? "Not assessed yet — score incomplete"
                        : results.fiStatus.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate">
                      {results.score.provisional
                        ? "Complete the missing inputs before reading this as on track or behind."
                        : results.score.band.description}
                    </p>
                  </div>
                  <div className="rounded-panel bg-white/70 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate">
                      What is my biggest weakness?
                    </p>
                    <p className="mt-1 font-display text-lg font-extrabold leading-snug text-navy">
                      {results.score.weakest !== null
                        ? `${results.score.weakest.label} (${displayDimensionScore(results.score.weakest.score ?? 0)} / 100)`
                        : "Not assessed yet"}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate">
                      {results.score.provisional
                        ? "Weakest of the parts assessed so far — a missing part could change this."
                        : "Your biggest opportunity to improve the score."}
                    </p>
                  </div>
                  <div className="rounded-panel bg-white/70 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate">
                      When could I stop working?
                    </p>
                    <p className="mt-1 font-display text-lg font-extrabold leading-snug text-navy">
                      {results.projectedFreedomAge.status === "already-covered"
                        ? `Already covered at age ${form.currentAge}`
                        : projectedAge !== null
                          ? `Around age ${projectedAge}`
                          : "Not yet projected"}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate">
                      {freedomYear !== null
                        ? `Around ${freedomYear}, under your assumptions.`
                        : "Add retirement spending and assets to project a date."}
                    </p>
                  </div>
                  <div className="rounded-panel bg-sage/50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate">
                      What should I do next?
                    </p>
                    <p className="mt-1 font-display text-lg font-extrabold leading-snug text-navy">
                      {results.score.missingInputs.length > 0
                        ? `Complete: ${humanizeMissing(results.score.missingInputs[0])}`
                        : results.score.weakest !== null
                          ? `Work on ${results.score.weakest.label}, then build your Blueprint`
                          : "Build your Freedom Blueprint"}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate">
                      {results.score.missingInputs.length > 0
                        ? "Finishing your inputs comes before any verdict or plan."
                        : "Step 3 turns this score into a dated, illustrative educational action plan — not personalised financial advice."}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate">
                  Score detail, methodology and disclaimers follow —
                  the answers above come first.
                </p>
              </section>

              {/* A — Overall score */}
              <div className="mt-6 overflow-hidden rounded-panel bg-navy px-5 py-8 text-center text-ivory shadow-card sm:px-8">
                <p className="text-xs font-bold uppercase tracking-eyebrow text-ivory/70">
                  Your Freedom Score
                </p>
                <div className="mt-6">
                  <ScoreRing
                    score={results.score.total}
                    bandLabel={results.score.band.label}
                  >
                    <p className="font-display text-6xl font-extrabold leading-none text-ivory">
                      <AnimatedNumber
                        value={results.score.total}
                        easing="ease-out"
                        duration={600}
                        startOnView={false}
                        className="animated-number"
                      />
                      <span className="text-2xl text-ivory/70"> / 100</span>
                    </p>
                    <p className="mt-2 max-w-[10rem] text-sm font-bold leading-snug text-ivory">
                      {results.score.band.label}
                    </p>
                  </ScoreRing>
                </div>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ivory/80">
                  {results.score.band.description}
                </p>
                {results.freedomNumber.value !== null &&
                results.accessibleInvestableAssets !== null &&
                assetsRatio !== null ? (
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ivory/80">
                    Your assets would cover about{" "}
                    <strong className="text-ivory">
                      {formatCoverage(assetsRatio)}
                    </strong>{" "}
                    of the{" "}
                    <strong className="text-ivory">
                      {formatSGD(results.freedomNumber.value)}
                    </strong>{" "}
                    you&apos;d need.
                  </p>
                ) : (
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ivory/80">
                    Add your retirement spending on the Confirm screen to see the
                    amount you&apos;d need — and how much of it your
                    assets already cover.{" "}
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className="font-bold text-ivory underline underline-offset-2 hover:text-gold"
                    >
                      Go to the Confirm screen →
                    </button>
                  </p>
                )}
                {results.score.provisional && (
                  <p className="mx-auto mt-4 max-w-md rounded-lg bg-ivory/10 px-4 py-3 text-sm leading-relaxed text-ivory">
                    <strong>Incomplete score — not a verdict.</strong>{" "}
                    See the banner above your four answers. Assessment
                    completeness:{" "}
                    {results.score.completeness.completenessPercent}%.
                  </p>
                )}
                <p className="mt-4 text-sm text-ivory/70">
                  Calculated {calcDate ?? "today"} · based on the figures
                  and assumptions you entered
                </p>
                {results.score.weakest !== null && (
                  <p className="mx-auto mt-4 max-w-md rounded-lg bg-ivory/10 px-4 py-3 text-sm leading-relaxed text-ivory">
                    Your biggest opportunity:{" "}
                    <strong>{results.score.weakest.label}</strong> (
                    {displayDimensionScore(results.score.weakest.score ?? 0)} / 100)
                  </p>
                )}
                {results.score.strongest !== null && (
                  <p className="mx-auto mt-4 max-w-md rounded-lg bg-ivory/10 px-4 py-3 text-sm leading-relaxed text-ivory">
                    Your strongest dimension:{" "}
                    <strong>{results.score.strongest.label}</strong> (
                    {displayDimensionScore(results.score.strongest.score ?? 0)} / 100)
                  </p>
                )}
              </div>

              {/* Dashboard summary — same engine values, scannable first */}
              <div
                aria-label="Key results"
                className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4"
              >
                <div className="rounded-panel bg-white/70 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate">
                    Freedom Number
                  </p>
                  <p className="mt-1 whitespace-nowrap font-display text-[clamp(1rem,5vw,1.25rem)] font-extrabold leading-tight text-navy tabular-nums sm:text-2xl">
                    {results.freedomNumber.value !== null
                      ? formatSGDOrDash(results.freedomNumber.value)
                      : "Not set yet"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate">
                    {results.freedomNumber.value !== null ? (
                      <>
                        At{" "}
                        {formatPct(results.freedomNumber.withdrawalRate)}{" "}
                        withdrawal rate
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setStep(4)}
                        className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                      >
                        Add retirement spending on the Confirm screen →
                      </button>
                    )}
                  </p>
                </div>
                <div className="rounded-panel bg-white/70 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate">
                    Projected Freedom Age
                  </p>
                  <p className="mt-1 whitespace-nowrap font-display text-[clamp(1rem,5vw,1.25rem)] font-extrabold leading-tight text-navy tabular-nums sm:text-2xl">
                    {results.projectedFreedomAge.status ===
                    "already-covered"
                      ? `Age ${form.currentAge}`
                      : projectedAge !== null
                        ? `Age ${projectedAge}`
                        : "Not yet projected"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate">
                    {freedomYear !== null
                      ? `Around ${freedomYear}, under your assumptions`
                      : "Under your assumptions"}
                  </p>
                </div>
                <div className="rounded-panel bg-white/70 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate">
                    FI progress
                  </p>
                  <p className="mt-1 whitespace-nowrap font-display text-[clamp(1rem,5vw,1.25rem)] font-extrabold leading-tight text-navy tabular-nums sm:text-2xl">
                    {results.fiStatus.freedomRatio !== null
                      ? formatCoverage(results.fiStatus.freedomRatio)
                      : "Not set yet"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate">
                    {results.fiStatus.freedomRatio !== null ? (
                      "Accessible assets vs Freedom Number"
                    ) : form.annualRetirementExpenses === null ? (
                      <button
                        type="button"
                        onClick={() => setStep(4)}
                        className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                      >
                        Add retirement spending on the Confirm screen →
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                      >
                        Add your assets on the Your assets screen →
                      </button>
                    )}
                  </p>
                </div>
                <div className="rounded-panel bg-sage/50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate">
                    Freedom Gap
                  </p>
                  <p className="mt-1 whitespace-nowrap font-display text-[clamp(1rem,5vw,1.25rem)] font-extrabold leading-tight text-navy tabular-nums sm:text-2xl">
                    {results.freedomNumber.value !== null &&
                    results.accessibleInvestableAssets !== null
                      ? results.freedomNumber.value -
                          results.accessibleInvestableAssets >
                        0
                        ? formatSGD(results.freedomNumber.value - results.accessibleInvestableAssets)
                        : "Covered"
                      : "Not calculable yet"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate">
                    {results.freedomNumber.value !== null &&
                    results.accessibleInvestableAssets !== null ? (
                      results.freedomNumber.value -
                        results.accessibleInvestableAssets >
                      0
                        ? "Short — Freedom Number minus accessible assets"
                        : "Freedom Number minus accessible assets"
                    ) : form.annualRetirementExpenses === null ? (
                      <button
                        type="button"
                        onClick={() => setStep(4)}
                        className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                      >
                        Add retirement spending on the Confirm screen →
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                      >
                        Add your assets on the Your assets screen →
                      </button>
                    )}
                  </p>
                </div>
              </div>

              {/* Compact primary CTA (mobile audit finding 1):
                  directly under the headline tiles, so the next
                  step is not several screens below the score.
                  The navy Step 3 end card stays as the repeat. */}
              <div className="mt-5 rounded-panel border border-sage bg-white/70 p-5 text-center sm:flex sm:items-center sm:justify-between sm:gap-6 sm:text-left">
                <div>
                  <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
                    Step 2 done · Next, Step 3 of 3 — Freedom Blueprint
                  </p>
                  <p className="mt-1 font-display text-lg font-extrabold text-navy">
                    Turn your score into a dated action plan
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate">
                    Your freedom age · the lever that moves it most ·
                    what changes if life does.
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate">
                    Free · about 5–8 minutes · your answers carry
                    forward — check them, don&apos;t re-enter them · no
                    email asked.
                    {results.score.provisional &&
                      " Your score is provisional — anything you left blank stays blank in your Blueprint, not S$0."}
                    {demoNoteShown &&
                      " These are example figures, not your own."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSeeFullPlan("compact")}
                  className={buttonClasses({ variant: "primary", size: "lg", className: "mt-4 min-h-[52px] w-full whitespace-nowrap sm:mt-0 sm:w-auto sm:shrink-0" })}
                >
                  Build my Freedom Blueprint — Step 3
                </button>
              </div>
              {planNoteShown && demoNoteShown && !demoCarryConfirmed && (
                <div className="mt-3 rounded-lg border border-gold bg-sage/50 px-4 py-3 text-sm leading-relaxed text-navy">
                  <p>
                    <strong>These are example figures</strong>, not
                    your own. Carry them into a Blueprint only to
                    see how it works — or go back and enter your
                    own figures first.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDemoCarryConfirmed(true);
                        handleSeeFullPlan("compact", true);
                      }}
                      className="inline-flex min-h-11 items-center rounded-full bg-emerald-dark px-4 py-2 font-bold text-white"
                    >
                      I understand — carry the example anyway
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex min-h-11 items-center rounded-full border border-sage bg-white px-4 py-2 font-bold text-navy"
                    >
                      Enter my own figures
                    </button>
                  </div>
                </div>
              )}
              {planNoteShown && !(demoNoteShown && !demoCarryConfirmed) && (
                <p className="mt-3 rounded-lg bg-sage/50 px-4 py-3 text-sm leading-relaxed text-navy">
                  We couldn&apos;t save your answers on this device, so
                  they won&apos;t carry forward — you can still{" "}
                  <Link
                    href="/tools/freedom-blueprint"
                    className="font-bold underline underline-offset-2"
                  >
                    start your Freedom Blueprint
                  </Link>{" "}
                  and enter them there.
                </p>
              )}

              <p className="mt-5 text-center text-sm text-slate">
                Educational estimate — not financial advice.
              </p>
              <FreedomScoreDisclaimer collapsible includeEducationalNote />

              {/* Group A insights: biggest controllable lever,
                  what-if sliders (projected age / Freedom Number
                  only — the score stays on base figures) and
                  ranked next actions, below the verdict dashboard
                  and above the detail disclosures. Keyed on the
                  engine inputs so editing inputs resets the sliders. */}
              <FullResultInsightsA
                key={JSON.stringify(engineInputs)}
                inputs={engineInputs}
                result={results}
              />

              <Disclosure
                title="Current Freedom Status"
                detail={results.fiStatus.label}
                className="mt-8"
              >
              {/* A0 — Current Freedom Status (from assets, never from flow) */}
              <div className="mt-10 border-t border-sage/70 pt-8 first:mt-2 first:border-0 first:pt-0">
                <h3 className="font-display text-xl font-extrabold text-navy">
                  Current Freedom Status
                </h3>
                <p className="mt-2 font-display text-2xl font-extrabold text-navy">
                  {results.fiStatus.label}
                </p>
                {results.fiStatus.freedomRatio !== null && (
                  <p className="mt-1 text-sm leading-relaxed text-slate">
                    Freedom Ratio{" "}
                    {formatFreedomRatio(results.fiStatus.freedomRatio)} — your
                    accessible investable assets are{" "}
                    {formatCoverage(results.fiStatus.freedomRatio)} of
                    your Freedom Number.
                  </p>
                )}
                <div className="mt-4">
                  <ResultsBar
                    label="FI progress"
                    ratio={capDisplayRatio(results.fiStatus.freedomRatio)}
                    caption="of your Freedom Number"
                  />
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate">
                  {results.fiStatus.reason}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate">
                  This status is assessed from your accessible assets
                  against your Freedom Number only — never from your
                  savings rate or your surplus. A high savings rate or a
                  large surplus alone never counts as financial
                  independence, and missing assets are never counted as
                  zero.
                </p>
                {results.fiStatus.status ===
                  "insufficient-information" && (
                  <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {results.accessibleInvestableAssets === null && (
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                      >
                        Add your assets on the Your assets screen →
                      </button>
                    )}
                    {form.annualRetirementExpenses === null && (
                      <button
                        type="button"
                        onClick={() => setStep(4)}
                        className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                      >
                        Add retirement spending on the Confirm screen →
                      </button>
                    )}
                  </p>
                )}
              </div>

              {/* B0 — Financial independence profile (six classifications) */}
              <FiProfileSection
                plain
                fiProfile={results.fiProfile}
                annualRetirementExpenses={form.annualRetirementExpenses}
                sustainablePassiveIncome={
                  results.passiveIncome.sustainablePassiveIncome
                }
                targetFreedomAge={form.targetFreedomAge}
              />

              </Disclosure>

              {/* Missing-data panel */}
              {results.score.missingInputs.length > 0 && (
                <div className="mt-4 rounded-xl border border-gold bg-sage/50 px-5 py-4">
                  <h3 className="font-display text-xl font-extrabold text-navy">
                    Complete your score
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate">
                    These inputs are still missing, so your score is
                    incomplete — not evidence you are behind. Completing
                    them will move your score — up or down. Missing parts
                    count as 0 today and their weight is not shared out
                    to the rest, but a completed part can also reveal a
                    weakness, such as debts you had not entered.
                  </p>
                  <ul className="mt-3 space-y-2">
                    {results.score.missingInputs.map((m) => {
                      const target = stepForMissingInput(m);
                      return (
                        <li
                          key={m}
                          className="flex flex-wrap items-center justify-between gap-2 text-sm text-navy"
                        >
                          <span>{humanizeMissing(m)}</span>
                          <button
                            type="button"
                            onClick={() => setStep(target)}
                            className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                          >
                            Complete in Step {target} →
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <Disclosure
                title="Score breakdown"
                detail={`${results.score.total} / 100 across five dimensions`}
                className="mt-2"
              >
              {/* B — Five dimensions */}
              <div className="mt-10 border-t border-sage/70 pt-8 first:mt-2 first:border-0 first:pt-0">
                <h3 className="font-display text-xl font-extrabold text-navy">
                  Your score breakdown
                </h3>
                <p className="mt-1 text-sm text-slate">
                  Each dimension is scored 0–100 and weighted into your
                  total. Expand any dimension to see how it was calculated.
                </p>
                <ul className="mt-4 space-y-5">
                  {results.dimensions.map((d: DimensionResult) => (
                    <li key={d.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <span className="font-display text-base font-bold text-navy">
                          {d.label}
                          {d.status === "provisional" && (
                            <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-xs font-bold text-navy">
                              Not Assessed
                            </span>
                          )}
                          {d.status === "not-applicable" && (
                            <span className="ml-2 rounded-full bg-sage/60 px-2 py-0.5 text-xs font-bold text-navy">
                              Not applicable
                            </span>
                          )}
                          {results.score.weakest !== null &&
                            d.id === results.score.weakest.id && (
                              <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-xs font-bold text-navy">
                                Biggest opportunity
                              </span>
                            )}
                          {results.score.strongest !== null &&
                            d.id === results.score.strongest.id && (
                              <span className="ml-2 rounded-full bg-emerald/10 px-2 py-0.5 text-xs font-bold text-emerald-dark">
                                Strongest
                              </span>
                            )}
                        </span>
                        <span className="text-sm text-slate">
                          {Math.round(d.weight * 100)}% weight ·{" "}
                          {d.score === null
                            ? "not assessed · 0 pts"
                            : `${displayDimensionScore(d.score)} / 100 · ${(d.score * d.weight).toFixed(1)} pts`}
                        </span>
                      </div>
                      {DIMENSION_WEIGHT_PLAIN[d.id] !== undefined && (
                        <p className="mt-1 text-sm leading-relaxed text-slate">
                          {DIMENSION_WEIGHT_PLAIN[d.id]}
                        </p>
                      )}
                      <div
                        className="mt-2 h-2.5 overflow-hidden rounded-full bg-sage/60"
                        role="progressbar"
                        aria-valuenow={displayDimensionScore(d.score ?? 0)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${d.label} score`}
                      >
                        <div
                          className={`h-full rounded-full ${
                            results.score.weakest !== null &&
                            d.id === results.score.weakest.id
                              ? "bg-gold"
                              : "bg-emerald"
                          }`}
                          style={{ width: `${d.score ?? 0}%` }}
                        />
                      </div>
                      <details className="mt-2 text-sm leading-relaxed text-slate">
                        <summary className="flex min-h-11 cursor-pointer items-center rounded-lg font-bold text-emerald-dark hover:text-navy">
                          How this is calculated
                        </summary>
                        <p className="mt-2">{DIMENSION_FORMULAS[d.id]}</p>
                        <p className="mt-1">
                          Weighted contribution:{" "}
                          {d.score === null
                            ? "0 points — not assessed yet"
                            : `${d.score.toFixed(2)} × ${d.weight} = ${(d.score * d.weight).toFixed(1)} points of ${Math.round(d.weight * 100)} maximum`}
                          . Missing dimensions contribute 0 and their weight
                          is never redistributed.
                        </p>
                        {d.id === "financial-progress" && (
                          <p className="mt-1">
                            Accessible investable assets{" "}
                            {formatSGD(results.accessibleInvestableAssets)} ÷
                            Freedom Number{" "}
                            {formatSGD(results.freedomNumber.value)} ={" "}
                            {results.freedomNumber.value !== null &&
                            results.accessibleInvestableAssets !== null
                              ? formatCoverage(
                                  results.accessibleInvestableAssets /
                                    results.freedomNumber.value,
                                )
                              : "—"}
                            .
                          </p>
                        )}
                        {d.id === "passive-income" && (
                          <p className="mt-1">
                            Sustainable passive income{" "}
                            {formatSGD(
                              results.passiveIncome.sustainablePassiveIncome,
                            )}{" "}
                            a year ÷ retirement spending{" "}
                            {formatSGD(form.annualRetirementExpenses)} a year
                            = lifestyle coverage{" "}
                            {formatCoverage(results.lifestyleCoverage)}.
                          </p>
                        )}
                        {d.id === "resilience" && (
                          <p className="mt-1">
                            Liquid assets {formatSGD(results.liquidAssets)} ÷
                            monthly essential spending{" "}
                            {formatSGD(
                              form.annualEssentialExpenses !== null
                                ? form.annualEssentialExpenses / 12
                                : null,
                            )}{" "}
                            = {formatMonths(results.emergencyFundMonths)} of
                            cover (target 12 months).
                          </p>
                        )}
                        {d.id === "accumulation" && (
                          <p className="mt-1">
                            Savings rate{" "}
                            {results.savingsRate !== null
                              ? formatPct(results.savingsRate)
                              : "—"}{" "}
                            = (income{" "}
                            {formatSGD(form.annualIncomeAfterTax)} − current
                            spending {formatSGD(annualCurrentExpenses)}) ÷
                            income {formatSGD(form.annualIncomeAfterTax)}.
                            Reference rate 50%.
                          </p>
                        )}
                        {d.id === "flexibility" && (
                          <p className="mt-1">
                            Selected scenario:{" "}
                            {
                              FLEXIBILITY_SCENARIO_LABELS[
                                form.selectedScenario
                              ]
                            }{" "}
                            — passive income{" "}
                            {formatSGD(
                              results.passiveIncome.sustainablePassiveIncome,
                            )}{" "}
                            + scenario income{" "}
                            {formatSGD(
                              form.scenarioIncomes[form.selectedScenario] ??
                                null,
                            )}{" "}
                            ÷ retirement spending{" "}
                            {formatSGD(form.annualRetirementExpenses)}.
                          </p>
                        )}
                        {d.reason !== null && (
                          <p className="mt-1">{d.reason}</p>
                        )}
                        {d.missingInputs.length > 0 && (
                          <p className="mt-1">
                            Missing:{" "}
                            {d.missingInputs.map(humanizeMissing).join(", ")}.
                          </p>
                        )}
                      </details>
                    </li>
                  ))}
                </ul>
              </div>

              </Disclosure>

              <Disclosure
                title="Projections & scenarios"
                detail={
                  projectedAge !== null
                    ? `Projected Freedom Age ${projectedAge}`
                    : "Charts and what-if scenarios"
                }
              >
              {/* Charts — Your projections in charts */}
              <div className="mt-10 border-t border-sage/70 pt-8 first:mt-2 first:border-0 first:pt-0">
                <h3 className="font-display text-xl font-extrabold text-navy">
                  Your projections in charts
                </h3>
                <p className="mt-1 text-sm text-slate">
                  These charts draw your own figures and assumptions — they
                  show one path under those assumptions, not a forecast.
                </p>
                {/* Chart A — Projected wealth accumulation (open) */}
                {results.projectedWealthSeries.length > 0 &&
                results.freedomNumber.value !== null ? (
                  <FreedomChart
                    series={results.projectedWealthSeries}
                    freedomNumber={results.freedomNumber.value}
                    currentAge={form.currentAge}
                    targetFreedomAge={form.targetFreedomAge}
                    freedomAge={results.projectedFreedomAge.age}
                  />
                ) : (
                  <div className="mt-4">
                    <p className="font-bold text-navy">
                      Not calculable yet
                    </p>
                    <p className="mt-1 text-sm text-slate">
                      {results.freedomNumber.value === null
                        ? "Add your retirement spending on the Confirm screen to draw this chart."
                        : "Add your assets on the Your assets screen to draw this chart."}
                    </p>
                  </div>
                )}
                {/* Chart B — Passive income vs monthly expenses */}
                <details className="mt-4 text-sm leading-relaxed text-slate">
                  <summary className="flex min-h-11 cursor-pointer items-center rounded-lg font-bold text-emerald-dark hover:text-navy">
                    Passive income vs monthly expenses
                  </summary>
                  <div className="mt-3">
                    {monthlyPassiveIncome !== null &&
                    monthlyRetirementExpenses !== null &&
                    results.lifestyleCoverage !== null ? (
                      <PassiveIncomeChart
                        monthlyPassiveIncome={monthlyPassiveIncome}
                        monthlyExpenses={monthlyRetirementExpenses}
                        coverage={results.lifestyleCoverage}
                        essentialCoverage={results.essentialCoverage}
                      />
                    ) : (
                      <div>
                        <p className="font-bold text-navy">
                          Not calculable yet
                        </p>
                        <p className="mt-1 text-sm text-slate">
                          {monthlyPassiveIncome === null
                            ? "Add your passive income on the Money in screen to draw this chart."
                            : "Add your retirement spending on the Confirm screen to draw this chart."}
                        </p>
                      </div>
                    )}
                  </div>
                </details>
                {/* Chart C — Capital progress */}
                <details className="mt-4 text-sm leading-relaxed text-slate">
                  <summary className="flex min-h-11 cursor-pointer items-center rounded-lg font-bold text-emerald-dark hover:text-navy">
                    Capital progress — assets vs your Freedom Number
                  </summary>
                  <div className="mt-3">
                    {results.accessibleInvestableAssets !== null &&
                    results.freedomNumber.value !== null ? (
                      <CapitalProgressChart
                        accessibleAssets={results.accessibleInvestableAssets}
                        freedomNumber={results.freedomNumber.value}
                        freedomRatio={results.fiStatus.freedomRatio}
                      />
                    ) : (
                      <div>
                        <p className="font-bold text-navy">
                          Not calculable yet
                        </p>
                        <p className="mt-1 text-sm text-slate">
                          {results.accessibleInvestableAssets === null
                            ? "Add your assets on the Your assets screen to draw this chart."
                            : "Add your retirement spending on the Confirm screen to draw this chart."}
                        </p>
                      </div>
                    )}
                  </div>
                </details>
              </div>

              {/* WP3 — Scenario comparison: Base Case vs Scenario A vs Scenario B */}
              <ScenarioComparison
                plain
                baseResult={results}
                scenarioAResult={scenarioAResult}
                scenarioBResult={scenarioBResult}
                baseInputs={engineInputs}
                scenarioA={scenarioA}
                scenarioB={scenarioB}
                onScenarioAChange={setScenarioA}
                onScenarioBChange={setScenarioB}
                scenarioAClamped={scenarioAApplied.clamped}
                scenarioBClamped={scenarioBApplied.clamped}
              />

              </Disclosure>

              <Disclosure
                title="What your score is saying"
                detail={
                  results.score.weakest !== null
                    ? `Biggest opportunity: ${results.score.weakest.label}`
                    : "Strengths, gaps and completeness"
                }
                defaultOpen
              >
              {/* E — What your score is saying (strengths / gap / opportunity) */}
              <ResultsInsights
                plain
                result={results}
                keyFactors={keyFactors}
                nextSteps={nextSteps}
              />

              {/* B3 — Assessment completeness: definitive or provisional? */}
              <div className="mt-10 border-t border-sage/70 pt-8 first:mt-2 first:border-0 first:pt-0">
                <h3 className="font-display text-xl font-extrabold text-navy">
                  Assessment completeness — is your score definitive?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate">
                  Assessment completeness:{" "}
                  <strong className="text-navy">
                    {results.score.completeness.completenessPercent}%
                  </strong>{" "}
                  —{" "}
                  {results.score.completeness.requiredDimensions.length -
                    results.score.completeness.missingRequiredDimensions
                      .length}{" "}
                  of{" "}
                  {results.score.completeness.requiredDimensions.length}{" "}
                  required dimensions complete.
                </p>
                {results.score.definitive ? (
                  <p className="mt-2 text-sm leading-relaxed text-slate">
                    <strong className="text-navy">
                      Definitive score.
                    </strong>{" "}
                    Every dimension required for a definitive score is
                    complete, so this total is final for the figures you
                    entered.
                    {results.score.completeness
                      .supplementaryIncompleteDimensions.length > 0 && (
                      <>
                        {" "}
                        These dimensions are still incomplete or not
                        applicable, but they do not block a definitive
                        score:{" "}
                        {results.score.completeness.supplementaryIncompleteDimensions
                          .map(
                            (id) =>
                              results.dimensions.find((d) => d.id === id)
                                ?.label ?? id,
                          )
                          .join(", ")}
                        . Their weights were not redistributed — a
                        not-applicable dimension caps the total instead
                        of being re-weighted onto the others.
                      </>
                    )}
                  </p>
                ) : (
                  <p className="mt-2 text-sm leading-relaxed text-slate">
                    <strong className="text-navy">
                      Incomplete (provisional) score — not final, and
                      not a verdict that you are behind.
                    </strong>{" "}
                    A partial weighted score is never presented as final:
                    the total above will move as the missing information
                    is completed. For a definitive
                    score, these required dimensions still need
                    completing:{" "}
                    {results.score.completeness.missingRequiredDimensions
                      .map(
                        (id) =>
                          results.dimensions.find((d) => d.id === id)
                            ?.label ?? id,
                      )
                      .join(", ")}
                    .
                  </p>
                )}
                <ul className="mt-4 space-y-3">
                  {results.dimensions.map((d) => (
                    <li
                      key={d.id}
                      className="flex flex-wrap items-baseline justify-between gap-2 border-b border-sage/60 pb-3 last:border-0 last:pb-0"
                    >
                      <span className="text-sm text-navy">
                        <strong className="font-display text-base">
                          {d.label}
                        </strong>{" "}
                        <span className="text-slate">
                          {d.completeness === "complete"
                            ? "— complete"
                            : d.completeness === "not-applicable"
                              ? "— not applicable"
                              : "— not assessed"}
                        </span>
                        {d.completeness === "incomplete" &&
                          d.missingInputs.length > 0 && (
                            <span className="block text-slate">
                              Missing:{" "}
                              {d.missingInputs
                                .map(humanizeMissing)
                                .join(", ")}
                              .{" "}
                              <button
                                type="button"
                                onClick={() =>
                                  setStep(
                                    stepForMissingInput(d.missingInputs[0]),
                                  )
                                }
                                className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                              >
                                Complete in Step{" "}
                                {stepForMissingInput(d.missingInputs[0])} →
                              </button>
                            </span>
                          )}
                        {d.completeness === "not-applicable" &&
                          d.reason !== null && (
                            <span className="block text-slate">
                              {d.reason}
                            </span>
                          )}
                      </span>
                      <span className="text-sm text-slate">
                        {d.score === null
                          ? "not assessed · 0 pts"
                          : `${displayDimensionScore(d.score)} / 100 · ${(d.score * d.weight).toFixed(1)} pts`}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm leading-relaxed text-slate">
                  Required for a definitive score: Financial Progress,
                  Passive Income and Resilience always; Accumulation when
                  you have income to save from (not applicable — never
                  zero — when income is exactly zero); Flexibility only
                  when you provided income for your selected scenario.
                  Missing dimensions contribute 0 points and their
                  weights are never redistributed.
                </p>
              </div>

              </Disclosure>

              <Disclosure
                title="Your financial position"
                detail="Assets, income, cash flow and resilience"
              >
              {/* C — Financial position */}
              <div className="mt-10 border-t border-sage/70 pt-8 first:mt-2 first:border-0 first:pt-0">
                <h3 className="font-display text-xl font-extrabold text-navy">
                  Your financial position
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate">
                  Accessible capital is what can fund freedom. CPF and
                  property equity are real wealth, but restricted or
                  illiquid — they are shown separately and never mixed into
                  accessible capital.
                </p>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex flex-wrap justify-between gap-2 border-b border-sage/60 pb-3">
                    <dt className="font-bold text-navy">Total net worth</dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {formatSGD(results.netWorth.totalNetWorth)}
                    </dd>
                    {!results.netWorth.complete && (
                      <dd className="w-full text-slate">
                        {results.netWorth.bound === "lower-bound"
                          ? "A lower bound — adding the missing assets can only raise it. Not provided: "
                          : results.netWorth.bound === "upper-bound"
                            ? "An upper bound — adding the missing liabilities can only lower it. Not provided: "
                            : "Some components are missing on both sides, so this could move either way. Not provided: "}
                        {results.netWorth.missingComponents
                          .map(humanizeMissing)
                          .join(", ")}.
                      </dd>
                    )}
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-b border-sage/60 pb-3">
                    <dt className="font-bold text-navy">
                      Accessible investable assets
                    </dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {formatSGDOrDash(results.accessibleInvestableAssets)}
                    </dd>
                    <dd className="w-full text-slate">
                      Liquid assets{" "}
                      {formatSGDOrDash(results.liquidAssets)} + listed
                      investments{" "}
                      {formatSGDOrDash(results.listedInvestments)}.
                      {results.netWorth.otherLiabilities !== null &&
                      results.netWorth.otherLiabilities > 0 ? (
                        <>
                          {" "}
                          Net of other liabilities:{" "}
                          <strong className="text-navy">
                            {formatSGDOrDash(
                              results.netAccessibleInvestableAssets,
                            )}
                          </strong>{" "}
                          — the capital your score and Freedom Status use.
                        </>
                      ) : !results.otherLiabilitiesProvided ? (
                        <>
                          {" "}
                          Other liabilities were not provided, so this is
                          before any non-property debt.
                        </>
                      ) : null}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-b border-sage/60 pb-3">
                    <dt className="font-bold text-navy">
                      CPF balances (restricted)
                    </dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {formatSGDOrDash(results.cpf.total)}
                    </dd>
                    <dd className="w-full text-slate">
                      OA {formatSGDOrDash(results.cpf.oa)} · SA{" "}
                      {formatSGDOrDash(results.cpf.sa)} · RA{" "}
                      {formatSGDOrDash(results.cpf.ra)} · MA{" "}
                      {formatSGDOrDash(results.cpf.ma)}
                      {results.cpf.lifeAnnualPayout !== null &&
                        ` · CPF LIFE ${formatSGD(results.cpf.lifeAnnualPayout)} a year from age ${results.cpf.lifeCommencementAge ?? "—"}`}
                      . Never counted as accessible capital.
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-b border-sage/60 pb-3">
                    <dt className="font-bold text-navy">Property equity</dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {formatSGDOrDash(results.propertyEquity.total)}
                    </dd>
                    <dd className="w-full text-slate">
                      Owner-occupied{" "}
                      {formatSGDOrDash(results.propertyEquity.ownerOccupied)}{" "}
                      · investment{" "}
                      {formatSGDOrDash(results.propertyEquity.investment)} ·
                      other {formatSGDOrDash(results.propertyEquity.other)}.
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-b border-sage/60 pb-3">
                    <dt className="font-bold text-navy">Freedom Number</dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {formatSGDOrDash(results.freedomNumber.value)}
                    </dd>
                    <dd className="w-full text-slate">
                      {form.annualRetirementExpenses !== null
                        ? `Retirement spending ${formatSGD(form.annualRetirementExpenses)} a year ÷ ${formatPct(results.freedomNumber.withdrawalRate)} withdrawal rate. The rate is an assumption, not a guarantee — a lower rate gives a larger number.`
                        : "Annual retirement spending was not provided, so there is no Freedom Number yet. The withdrawal rate is an assumption, not a guarantee — a lower rate gives a larger number."}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="font-bold text-navy">
                      Freedom Gap
                    </dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {results.freedomNumber.value !== null &&
                      results.accessibleInvestableAssets !== null
                        ? results.freedomNumber.value -
                            results.accessibleInvestableAssets >
                          0
                          ? `${formatSGD(results.freedomNumber.value - results.accessibleInvestableAssets)} short`
                          : `Covered — ${formatSGD(results.accessibleInvestableAssets - results.freedomNumber.value)} surplus`
                        : "Not calculable yet"}
                    </dd>
                    <dd className="w-full text-slate">
                      {results.freedomNumber.value !== null &&
                      results.accessibleInvestableAssets !== null
                        ? "Freedom Number minus accessible investable assets. Passive income is not netted out of the Freedom Number — it is recognised in the passive-income and flexibility dimensions instead."
                        : results.accessibleInvestableAssets === null
                          ? "The Freedom Gap cannot be calculated until your accessible investable assets are provided — a missing balance is never treated as zero, so the gap is not shown as the full Freedom Number. Add your cash and investments on the Your assets screen."
                          : "The Freedom Gap cannot be calculated until your retirement spending is provided, so there is no Freedom Number yet. Add it on the Confirm screen."}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* D — Income coverage */}
              <div className="mt-10 border-t border-sage/70 pt-8 first:mt-2 first:border-0 first:pt-0">
                <h3 className="font-display text-xl font-extrabold text-navy">
                  Income coverage
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate">
                  All income figures are self-reported — entered by you, and
                  never described as verified.
                </p>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex flex-wrap justify-between gap-2 border-b border-sage/60 pb-3">
                    <dt className="font-bold text-navy">
                      Sustainable passive income
                    </dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {formatSGDOrDash(
                        results.passiveIncome.sustainablePassiveIncome,
                      )}{" "}
                      <span className="text-sm font-bold text-slate">
                        a year
                      </span>
                    </dd>
                    <dd className="w-full text-slate">
                      Bank interest{" "}
                      {formatSGDOrDash(results.passiveIncome.bankInterest)} ·
                      bond interest{" "}
                      {formatSGDOrDash(results.passiveIncome.bondInterest)} ·
                      dividends{" "}
                      {formatSGDOrDash(
                        results.passiveIncome.sustainableDividends,
                      )}{" "}
                      · REIT distributions{" "}
                      {formatSGDOrDash(
                        results.passiveIncome.sustainableReitDistributions,
                      )}{" "}
                      · net rental{" "}
                      {hasRentalInput
                        ? `${formatSGDOrDash(results.passiveIncome.netRentalIncome)} a year`
                        : "—"}{" "}
                      · other recurring{" "}
                      {formatSGDOrDash(
                        results.passiveIncome.otherRecurringPassiveIncome,
                      )}{" "}
                      a year.
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-b border-sage/60 pb-3">
                    <dt className="font-bold text-navy">
                      Essential coverage
                    </dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {formatCoverage(results.essentialCoverage)}
                    </dd>
                    <dd className="w-full text-slate">
                      {form.annualEssentialExpenses !== null
                        ? `Sustainable passive income covers ${formatCoverage(results.essentialCoverage)} of essential spending (${formatSGD(form.annualEssentialExpenses)} a year).`
                        : "Annual essential spending was not provided, so essential coverage cannot be calculated yet."}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-b border-sage/60 pb-3">
                    <dt className="font-bold text-navy">
                      Lifestyle coverage
                    </dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {formatCoverage(results.lifestyleCoverage)}
                    </dd>
                    <dd className="w-full text-slate">
                      {form.annualRetirementExpenses !== null
                        ? `Sustainable passive income covers ${formatCoverage(results.lifestyleCoverage)} of retirement spending (${formatSGD(form.annualRetirementExpenses)} a year).`
                        : "Annual retirement spending was not provided, so lifestyle coverage cannot be calculated yet."}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="font-bold text-navy">
                      Gross distributions / return of capital
                    </dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {formatSGDOrDash(results.passiveIncome.grossDistributions)}
                      {" / "}
                      {formatSGDOrDash(results.passiveIncome.returnOfCapital)}
                    </dd>
                    <dd className="w-full text-slate">
                      Gross distributions are tracked, never added to
                      sustainable income. Return of capital is excluded
                      from sustainable income — it is your own capital
                      coming back.
                    </dd>
                  </div>
                </dl>
                <div className="mt-4">
                  <ResultsBar
                    label="Lifestyle coverage"
                    ratio={capDisplayRatio(results.lifestyleCoverage)}
                    caption="of annual retirement spending"
                  />
                </div>
              </div>

              {/* D2 — Cash flow: surplus, savings rate, what you invest */}
              <div className="mt-10 border-t border-sage/70 pt-8 first:mt-2 first:border-0 first:pt-0">
                <h3 className="font-display text-xl font-extrabold text-navy">
                  Monthly cash flow — surplus, savings rate and what you
                  invest
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate">
                  Your surplus is what you could invest; your monthly
                  investment contribution is what you actually do. The
                  two are separate figures — the projected Freedom Age
                  invests the contribution when it is provided, and the
                  surplus only when it is not.
                </p>
                {results.flow.assetsMissingMessage !== null && (
                  <p className="mt-3 rounded-lg border border-gold bg-sage/50 px-4 py-3 text-sm leading-relaxed text-navy">
                    {results.flow.assetsMissingMessage}
                  </p>
                )}
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex flex-wrap justify-between gap-2 border-b border-sage/60 pb-3">
                    <dt className="font-bold text-navy">
                      Monthly surplus
                    </dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {formatSGDOrDash(results.flow.monthlySurplus)}
                    </dd>
                    <dd className="w-full text-slate">
                      {results.flow.monthlySurplus !== null
                        ? `Monthly income ${formatSGD(results.flow.monthlyIncomeAfterTax)} less monthly current spending ${formatSGD(results.flow.monthlyCurrentExpenses)}.`
                        : "Provide annual income after tax and current spending to see your monthly surplus."}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-b border-sage/60 pb-3">
                    <dt className="font-bold text-navy">
                      Annual surplus
                    </dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {formatSGDOrDash(results.flow.annualSurplus)}
                    </dd>
                    <dd className="w-full text-slate">
                      {results.flow.annualSurplus !== null
                        ? "Your monthly surplus × 12 — the amount you could add to your assets each year."
                        : "Provide annual income after tax and current spending to see your annual surplus."}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-b border-sage/60 pb-3">
                    <dt className="font-bold text-navy">Savings rate</dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {results.savingsRate !== null
                        ? formatPct(results.savingsRate)
                        : "—"}
                    </dd>
                    <dd className="w-full text-slate">
                      {results.savingsRate !== null
                        ? `Surplus ÷ income × 100%: (${formatSGD(form.annualIncomeAfterTax)} − ${formatSGD(annualCurrentExpenses)}) ÷ ${formatSGD(form.annualIncomeAfterTax)}. Shown here on its own — it describes how fast you accumulate, not whether you are financially independent. Your Current Freedom Status above is assessed from assets only.`
                        : "Provide annual income after tax and current spending to see your savings rate."}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-b border-sage/60 pb-3">
                    <dt className="font-bold text-navy">
                      Monthly investment contribution
                    </dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {formatSGDOrDash(
                        results.flow.monthlyInvestmentContribution,
                      )}
                    </dd>
                    <dd className="w-full text-slate">
                      {results.flow.monthlyInvestmentContribution !==
                      null
                        ? `${formatSGD(results.flow.annualInvestmentContribution)} a year — this is the amount the projected Freedom Age invests each year.`
                        : "Not provided — the projected Freedom Age uses your surplus (income less spending) instead. Add it on the Money in screen."}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="font-bold text-navy">
                      Contribution vs surplus
                    </dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {results.flow.contributionMismatch.status === "match"
                        ? "Matches"
                        : results.flow.contributionMismatch.status ===
                            "investing-more-than-surplus"
                          ? "More than surplus"
                          : results.flow.contributionMismatch.status ===
                              "part-of-surplus-not-invested"
                            ? "Part of surplus"
                            : "—"}
                    </dd>
                    <dd className="w-full text-slate">
                      {results.flow.contributionMismatch.explanation ??
                        "Provide a monthly investment contribution on the Money in screen to compare it with your surplus."}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* E — Resilience */}
              <div className="mt-10 border-t border-sage/70 pt-8 first:mt-2 first:border-0 first:pt-0">
                <h3 className="font-display text-xl font-extrabold text-navy">
                  Resilience
                </h3>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex flex-wrap justify-between gap-2 border-b border-sage/60 pb-3">
                    <dt className="font-bold text-navy">
                      Emergency fund
                    </dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {formatMonths(results.emergencyFundMonths)}
                    </dd>
                    <dd className="w-full text-slate">
                      {results.liquidAssets !== null &&
                      form.annualEssentialExpenses !== null
                        ? `Liquid assets ${formatSGD(results.liquidAssets)} cover ${formatMonths(results.emergencyFundMonths)} of essential spending. The reference used here is 12 months — liquid assets only, never stocks or CPF.`
                        : "Provide liquid assets and essential spending to see how many months your cash would cover. The reference used here is 12 months — liquid assets only, never stocks or CPF."}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-b border-sage/60 pb-3">
                    <dt className="font-bold text-navy">
                      Monthly essential expenses
                    </dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {formatSGDOrDash(
                        form.annualEssentialExpenses !== null
                          ? form.annualEssentialExpenses / 12
                          : null,
                      )}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-b border-sage/60 pb-3">
                    <dt className="font-bold text-navy">
                      Monthly debt obligations
                    </dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {formatSGDOrDash(
                        results.debtObligation.monthlyDebtPayments,
                      )}
                    </dd>
                    <dd className="w-full text-slate">
                      {results.debtObligation.ratio !== null
                        ? `That is ${formatPct(results.debtObligation.ratio)} of monthly recurring household income (${formatSGD(results.debtObligation.monthlyRecurringHouseholdIncome)} a month).`
                        : (results.debtObligation.reason ??
                          "Monthly debt payments or recurring income were not provided.")}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="font-bold text-navy">
                      Liquid reserve position
                    </dt>
                    <dd className="font-display text-lg font-extrabold text-navy">
                      {results.liquidAssets !== null &&
                      form.annualEssentialExpenses !== null &&
                      form.annualEssentialExpenses > 0
                        ? formatCoverage(
                            results.liquidAssets /
                              form.annualEssentialExpenses,
                          )
                        : "—"}
                    </dd>
                    <dd className="w-full text-slate">
                      Liquid assets as a share of one year of essential
                      spending (100% = 12 months of cover).
                    </dd>
                  </div>
                </dl>
              </div>

              </Disclosure>

              <Disclosure
                title="Freedom Age & flexibility"
                detail={
                  projectedAge !== null
                    ? `Age ${projectedAge}${freedomYear !== null ? ` · around ${freedomYear}` : ""}`
                    : "Timing and lifestyle flexibility"
                }
              >
              {/* F — Projected Freedom Age */}
              <div className="mt-10 border-t border-sage/70 pt-8 first:mt-2 first:border-0 first:pt-0">
                <h3 className="font-display text-xl font-extrabold text-navy">
                  Projected Freedom Age
                </h3>
                <p className="mt-2 font-display text-2xl font-extrabold text-navy">
                  {results.projectedFreedomAge.status === "already-covered"
                    ? `Already covered — age ${form.currentAge}`
                    : results.projectedFreedomAge.status === "projected"
                      ? `Age ${projectedAge}${freedomYear !== null ? ` · ${freedomYear}` : ""}`
                      : "Not yet projected"}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate">
                  {results.projectedFreedomAge.reason}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate">
                  The projection is a year-by-year simulation in
                  today&apos;s dollars: your accessible capital grows at the
                  assumed real return, your annual saving is added each
                  year, CPF LIFE payouts join from their commencement age,
                  and any planned property sale adds its proceeds at the
                  planned age. It is one deterministic path at your assumed
                  return — not a forecast.
                </p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate">
                  <li>
                    Starting accessible capital:{" "}
                    {formatSGD(
                      results.projectedFreedomAge.assumptions
                        .startingAccessibleCapital,
                    )}
                  </li>
                  <li>
                    Freedom Number:{" "}
                    {formatSGD(
                      results.projectedFreedomAge.assumptions.freedomNumber,
                    )}
                  </li>
                  <li>
                    Real return:{" "}
                    {results.projectedFreedomAge.assumptions.realReturn !==
                    null
                      ? formatPct(
                          results.projectedFreedomAge.assumptions.realReturn,
                        )
                      : "—"}{" "}
                    a year (nominal {formatPct(form.nominalReturn)} less
                    inflation {formatPct(form.inflation)})
                  </li>
                  <li>
                    Annual amount invested at the start:{" "}
                    {formatSGD(
                      results.projectedFreedomAge.assumptions
                        .annualNetInvestmentAtStart,
                    )}
                  </li>
                  <li>
                    CPF LIFE:{" "}
                    {results.projectedFreedomAge.assumptions
                      .cpfLifeAnnualPayout !== null
                      ? `${formatSGD(results.projectedFreedomAge.assumptions.cpfLifeAnnualPayout)} a year from age ${results.projectedFreedomAge.assumptions.cpfLifeCommencementAge ?? "—"}`
                      : "no payout entered"}
                  </li>
                  <li>
                    Planned property sales:{" "}
                    {results.projectedFreedomAge.assumptions
                      .plannedSaleProceeds.length > 0
                      ? results.projectedFreedomAge.assumptions.plannedSaleProceeds
                          .map(
                            (s) => `age ${s.age}: ${formatSGD(s.amount)}`,
                          )
                          .join("; ")
                      : "none"}
                  </li>
                  <li>
                    Projection runs from age {form.currentAge} to age{" "}
                    {Math.min(form.longevityAge, 100)} — reaching your
                    Freedom Number at the longevity age itself counts.
                  </li>
                </ul>
                <p className="mt-3 text-sm leading-relaxed text-slate">
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                  >
                    Change the return, inflation or withdrawal-rate
                    assumptions on the Confirm screen →
                  </button>
                </p>
              </div>

              {/* Flexibility scenarios */}
              <div className="mt-10 border-t border-sage/70 pt-8 first:mt-2 first:border-0 first:pt-0">
                <h3 className="font-display text-xl font-extrabold text-navy">
                  Lifestyle flexibility — five scenarios
                </h3>
                <p className="mt-1 text-sm text-slate">
                  Each scenario pairs your sustainable passive income with
                  the recurring income you expect under that way of working.
                  These are coverage figures, never a probability of
                  success.
                </p>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-sage text-slate">
                        <th scope="col" className="py-2 pr-3 font-bold">
                          Scenario
                        </th>
                        <th scope="col" className="py-2 pr-3 font-bold">
                          Recurring income
                        </th>
                        <th scope="col" className="py-2 pr-3 font-bold">
                          Annual cash flow
                        </th>
                        <th scope="col" className="py-2 pr-3 font-bold">
                          Essentials covered
                        </th>
                        <th scope="col" className="py-2 font-bold">
                          Lifestyle covered
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.flexibility.scenarios.map((s) => (
                        <tr
                          key={s.id}
                          className={`border-b border-sage/60 last:border-0 ${
                            s.id === results.flexibility.selectedScenario
                              ? "font-bold text-navy"
                              : "text-slate"
                          }`}
                        >
                          <td className="py-2.5 pr-3">
                            {s.label}
                            {s.id === results.flexibility.selectedScenario && (
                              <span className="ml-2 rounded-full bg-emerald/10 px-2 py-0.5 text-xs font-bold text-emerald-dark">
                                Selected
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 pr-3">
                            {formatSGDOrDash(s.scenarioRecurringIncome)} a year
                          </td>
                          <td className="py-2.5 pr-3">
                            {formatSGDOrDash(s.scenarioCashFlow)} a year
                          </td>
                          <td className="py-2.5 pr-3">
                            {s.essentialCovered === null
                              ? "—"
                              : s.essentialCovered
                                ? "Yes"
                                : "No"}
                          </td>
                          <td className="py-2.5">
                            {s.lifestyleCovered === null
                              ? "—"
                              : s.lifestyleCovered
                                ? "Yes"
                                : "No"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-sm text-slate">
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                  >
                    Edit scenario incomes on the Confirm screen →
                  </button>
                </p>
              </div>

              </Disclosure>

              <Disclosure
                title="What could move your score"
                detail="Three educational next steps"
              >
              {/* G — Next steps */}
              <div className="mt-10 border-t border-sage/70 pt-8 first:mt-2 first:border-0 first:pt-0">
                <h3 className="font-display text-xl font-extrabold text-navy">
                  What could move your score
                </h3>
                <p className="mt-1 text-sm text-slate">
                  Drawn from your three weakest dimensions. These are
                  educational observations about the figures — not
                  recommendations to buy any product.
                </p>
                <ol className="mt-4 space-y-5">
                  {nextSteps.map((a, i) => {
                    const links = resultsMoveLinksFor(a.dimensionId);
                    return (
                      <li key={a.title} className="flex gap-4">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-dark font-display text-base font-extrabold text-ivory">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <p className="font-display text-base font-bold text-navy">
                            {a.title}
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-slate">
                            {a.detail}
                          </p>
                          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                            <Link
                              href={links.pillarHref}
                              className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                            >
                              {links.pillarLabel} →
                            </Link>
                            {links.resources.map((r) => (
                              <Link
                                key={r.href}
                                href={r.href}
                                className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                              >
                                {r.label} →
                              </Link>
                            ))}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              </Disclosure>

              <Disclosure
                title="Assumptions & sensitivity"
                detail={`${formatPct(form.withdrawalRate)} withdrawal · ${formatPct(realReturn)} real return`}
              >
              {/* Assumptions on the result page */}
              <div className="mt-10 border-t border-sage/70 pt-8 first:mt-2 first:border-0 first:pt-0">
                <h3 className="font-display text-xl font-extrabold text-navy">
                  What these figures assume
                </h3>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate">
                  <li>
                    Withdrawal rate {formatPct(form.withdrawalRate)} — an
                    assumption, not a guarantee. A lower rate gives a larger
                    Freedom Number.{" "}
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                    >
                      Edit on the Confirm screen
                    </button>
                  </li>
                  <li>
                    Nominal return {formatPct(form.nominalReturn)} a year,
                    inflation {formatPct(form.inflation)} a year — a real
                    return of {formatPct(realReturn)} a year. Figures are
                    shown in today&apos;s dollars.{" "}
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                    >
                      Edit on the Confirm screen
                    </button>
                  </li>
                  <li>
                    Retirement spending{" "}
                    {form.annualRetirementExpenses !== null
                      ? `${formatSGD(form.annualRetirementExpenses)} a year`
                      : "not provided"}
                    ; essential spending{" "}
                    {form.annualEssentialExpenses !== null
                      ? `${formatSGD(form.annualEssentialExpenses)} a year`
                      : "not provided"}
                    ; current spending {formatSGD(annualCurrentExpenses)} a
                    year.{" "}
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                    >
                      Edit on the Confirm screen
                    </button>
                  </li>
                  <li>
                    Annual income after tax{" "}
                    {form.annualIncomeAfterTax !== null
                      ? formatSGD(form.annualIncomeAfterTax)
                      : "not provided"}
                    ; sustainable passive income{" "}
                    {results.passiveIncome.sustainablePassiveIncome !== null
                      ? `${formatSGD(results.passiveIncome.sustainablePassiveIncome)} a year`
                      : "not provided"}{" "}
                    (self-reported).{" "}
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                    >
                      Edit on the Money in screen
                    </button>
                  </li>
                  <li>
                    CPF is counted toward net worth only, never as
                    accessible capital. CPF LIFE is a future income stream
                    from its commencement age; balances and payout are never
                    counted twice.{" "}
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                    >
                      Edit on the Your assets screen
                    </button>
                  </li>
                  <li>
                    Owner-occupied property equity is excluded from
                    accessible capital. Investment property equity counts
                    toward net worth; net rental income counts toward
                    passive income; a planned sale is modelled only in the
                    projected Freedom Age.
                  </li>
                  <li>
                    Projection period: age {form.currentAge} to{" "}
                    {Math.min(form.longevityAge, 100)} (reaching the
                    Freedom Number at the longevity age itself counts).
                    The projection does not
                    model tax, changing income streams over time (other
                    than CPF LIFE commencement and planned property
                    sales), estate planning, or market volatility.{" "}
                    <Link
                      href="/freedom-score-methodology"
                      className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
                    >
                      Read the full methodology
                    </Link>
                  </li>
                </ul>
                <p className="mt-4 text-sm leading-relaxed text-slate">
                  <Link
                    href="/tools/fire"
                    className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
                  >
                    Compare with the simpler FIRE calculator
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
              </div>

              {/* Sensitivity — how the figures move when assumptions change */}
              <div className="mt-10 border-t border-sage/70 pt-8 first:mt-2 first:border-0 first:pt-0">
                <h3 className="font-display text-xl font-extrabold text-navy">
                  Sensitivity — how the figures move
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate">
                  Recomputed live from the figures you entered, with one
                  assumption changed at a time — the same engine, no
                  fixed illustrations. A lower withdrawal rate asks for
                  more capital for the same spending; a higher real return
                  reaches the Freedom Number sooner.
                </p>
                {sensitivity !== null && (
                  <>
                    <h4 className="mt-4 font-display text-base font-bold text-navy">
                      Freedom Number at each withdrawal rate
                    </h4>
                    <div className="mt-2 overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-sage text-slate">
                            <th scope="col" className="py-2 pr-3 font-bold">
                              Withdrawal rate
                            </th>
                            <th scope="col" className="py-2 font-bold">
                              Freedom Number
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {sensitivity.freedomNumbers.map((row) => (
                            <tr
                              key={row.rate}
                              className={`border-b border-sage/60 last:border-0 ${
                                row.current
                                  ? "font-bold text-navy"
                                  : "text-slate"
                              }`}
                            >
                              <td className="py-2.5 pr-3">
                                {formatPct(row.rate)}
                                {row.current && (
                                  <span className="ml-2 rounded-full bg-emerald/10 px-2 py-0.5 text-xs font-bold text-emerald-dark">
                                    Yours
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5">
                                {formatSGDOrDash(row.value)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <h4 className="mt-4 font-display text-base font-bold text-navy">
                      Projected Freedom Age at different real returns
                    </h4>
                    <div className="mt-2 overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-sage text-slate">
                            <th scope="col" className="py-2 pr-3 font-bold">
                              Real return
                            </th>
                            <th scope="col" className="py-2 font-bold">
                              Projected Freedom Age
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {sensitivity.projectedAges.map((row) => (
                            <tr
                              key={row.delta}
                              className={`border-b border-sage/60 last:border-0 ${
                                row.delta === 0
                                  ? "font-bold text-navy"
                                  : "text-slate"
                              }`}
                            >
                              <td className="py-2.5 pr-3">
                                {formatPct(row.realReturn)}
                                {row.delta === 0 && (
                                  <span className="ml-2 rounded-full bg-emerald/10 px-2 py-0.5 text-xs font-bold text-emerald-dark">
                                    Yours
                                  </span>
                                )}
                                {row.delta !== 0 && (
                                  <span className="ml-2 text-xs">
                                    ({row.delta > 0 ? "+1pp" : "−1pp"})
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5">
                                {row.status === "already-covered"
                                  ? `Already covered — age ${row.age ?? form.currentAge}`
                                  : row.status === "projected"
                                    ? `Age ${row.age}`
                                    : "Not yet projected"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
                <p className="mt-3 text-sm leading-relaxed text-slate">
                  To change these assumptions for your own score,{" "}
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="inline-flex min-h-11 items-center text-left font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                  >
                    edit them on the Confirm screen →
                  </button>{" "}
                  <Link
                    href="/freedom-score-methodology"
                    className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
                  >
                    Read the full methodology
                  </Link>
                </p>
              </div>

              </Disclosure>

              {/* Lead-gen CTA — Step 3, the one primary next action
                  after the result (2026-12-13: job-first label,
                  time and value stated; progress framing). */}
              <div className="mt-4 rounded-card bg-navy px-6 py-8 text-center text-ivory">
                <p className="text-xs font-bold uppercase tracking-eyebrow text-gold">
                  Step 2 done · Next, Step 3 of 3 — Freedom Blueprint
                </p>
                <h3 className="mt-3 font-display text-xl font-extrabold text-ivory">
                  Turn your score into a dated action plan
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ivory/80">
                  Your freedom age · the lever that moves it most ·
                  what changes if life does.
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ivory/80">
                  Free · about 5–8 minutes, 8 short steps — your
                  answers carry forward on this device, so check
                  them, don&apos;t re-enter them. No email asked.
                </p>
                <button
                  type="button"
                  onClick={() => handleSeeFullPlan("end")}
                  className={buttonClasses({ variant: "primary", size: "lg", className: "mt-5 min-h-[52px] w-full whitespace-nowrap sm:w-auto" })}
                >
                  Build my Freedom Blueprint — Step 3
                </button>
                {planNoteShown && demoNoteShown && !demoCarryConfirmed && (
                  <p className="mx-auto mt-4 max-w-md rounded-lg bg-ivory/10 px-4 py-3 text-sm leading-relaxed text-ivory">
                    These are <strong>example figures</strong>, not
                    your own — confirm in the box under your score
                    above before carrying them into a Blueprint, or
                    enter your own figures first.
                  </p>
                )}
                {planNoteShown && !(demoNoteShown && !demoCarryConfirmed) && (
                  <p className="mx-auto mt-4 max-w-md rounded-lg bg-ivory/10 px-4 py-3 text-sm leading-relaxed text-ivory">
                    We couldn&apos;t save your answers on this device, so they
                    won&apos;t carry forward — you can still{" "}
                    <Link
                      href="/tools/freedom-blueprint"
                      className="font-bold underline underline-offset-2"
                    >
                      start your Freedom Blueprint
                    </Link>{" "}
                    and enter them there.
                  </p>
                )}
              </div>


              <Disclosure
                title="Save or share your results"
                detail="Download, copy or clear your figures"
                className="mt-6"
              >
              {/* Shareable result photo, then the text export card */}
              <FreedomScoreShare
                result={results}
                nominalReturn={form.nominalReturn}
                inflation={form.inflation}
              />
              {/* Take your plan with you — export card */}
              <ExportCard
                plain
                buildExport={buildFreedomExport}
                onClearAll={resetAll}
                calculatorType="simple"
              />
              </Disclosure>
            </>
          )}
        </section>
      )}

      {/* Navigation */}
      <div className="mt-10 flex gap-3">
        {step !== 1 && (
          <button
            type="button"
            onClick={() => goBack()}
            className="min-h-12 shrink-0 rounded-full border border-sage bg-white px-5 py-3 font-display text-base font-bold text-navy pressable hover:border-navy sm:px-7 sm:py-3.5"
          >
            <ChevronLeftIcon className="mr-2 inline-block align-[-3px]" />
            Back
          </button>
        )}
        {step !== "results" ? (
          <button
            type="button"
            onClick={() =>
              goTo(step === 4 ? "results" : ((step + 1) as Step))
            }
            className={buttonClasses({ variant: "primary", size: "md", className: "min-h-12 flex-1 pressable sm:ml-auto sm:flex-none sm:px-7 sm:py-3.5" })}
          >
            {step === 4 ? "See my Freedom Score" : "Continue"}
            <ChevronRightIcon className="ml-2 inline-block align-[-3px]" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStep(1)}
            className={buttonClasses({ variant: "primary", size: "md", className: "min-h-12 flex-1 pressable sm:ml-auto sm:flex-none sm:px-7 sm:py-3.5" })}
          >
            <ResetIcon className="mr-2 inline-block align-[-3px]" />
            Edit your answers
          </button>
        )}
      </div>
      {step !== "results" && (
        <>
          <p className="mt-6 text-center text-sm text-slate">
            Educational estimate — not financial advice.
          </p>
          <FreedomScoreDisclaimer collapsible includeEducationalNote />
        </>
      )}
    </div>
  );
}
