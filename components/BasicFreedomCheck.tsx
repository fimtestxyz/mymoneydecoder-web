"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MoneyInput from "@/components/MoneyInput";
import { BASIC_FREEDOM_RESULT_EVENT } from "@/components/MobileCheckBar";
import BasicFreedomCheckShare from "@/components/BasicFreedomCheckShare";
import PrivacyPill from "@/components/PrivacyPill";
import { BasicResultInsightsA } from "@/components/ResultInsightsA";
import CalculatorField from "@/components/calculator/CalculatorField";
import Disclosure from "@/components/calculator/Disclosure";
import MethodologyBox from "@/components/calculator/MethodologyBox";
import ResultsBar from "@/components/calculator/ResultsBar";
import {
  formatSgd as formatSgdRaw,
  formatWithdrawalRate,
} from "@/lib/freedom-number";
import {
  BASIC_FREEDOM_CHECK_TYPE,
  BASIC_FREEDOM_CHECK_VERSION,
  trackBasicFreedomCheckBlueprintClick,
  trackCalculatorView,
  trackFreedomCheckAssumptionsExpanded,
  trackFreedomCheckComplete,
  trackFreedomCheckFirstInput,
  trackFreedomCheckFundingSelected,
  trackFreedomCheckInputsComplete,
  trackFreedomCheckLifestyleSelected,
  trackFreedomCheckPathwayView,
  trackFreedomCheckResultView,
  trackFreedomCheckStart,
  trackFullFreedomScoreClick,
} from "@/lib/analytics";
import {
  BASIC_FREEDOM_CHECK_AGE_MAX,
  BASIC_FREEDOM_CHECK_AGE_MIN,
  BASIC_FREEDOM_CHECK_DEFAULTS,
  BASIC_FREEDOM_CHECK_RETIREMENT_AGE,
  calculateBasicFreedomCheck,
  validateBasicFreedomCheckInput,
  type BasicFreedomCheckField,
  type BasicFreedomCheckInput,
  type BasicFreedomCheckResult,
} from "@/lib/basic-freedom-check";
import {
  freedomFiStatusV2,
  type FreedomFiStatus,
  type WithdrawalRate,
} from "@/lib/freedom-score-v2";
import { buildBasicFreedomCheckCarryForwardPayload } from "@/lib/blueprint-questionnaire/carryforward";
import {
  buildFreedomScoreCarryForwardPayload,
  peekFreedomScoreCarryForward,
  clearBfcSessionResult,
  writeBfcSessionResult,
  writeFreedomScoreCarryForward,
} from "@/lib/freedom-score-carryforward";
import {
  CARRYFORWARD_KEY,
  writeStorage,
} from "@/lib/blueprint-questionnaire/storage";
import type { FundingApproach } from "@/lib/blueprint-questionnaire/types";
import { TOKENS } from "@/lib/tokens";
import { buttonClasses } from "@/lib/button-classes";

/** S$ amount; a value rounding to zero never shows "S$-0". */
function formatSgd(value: number): string {
  return formatSgdRaw(Math.round(value) === 0 ? 0 : value);
}

/**
 * FI progress as a whole percent, capped at 99% until the ratio
 * reaches 1 — 99.96% must not round up to a "100%" not yet reached.
 */
function progressPercent(ratio: number): number {
  const capped = ratio < 1 ? Math.min(ratio, 0.99) : Math.min(ratio, 1);
  return Math.round(capped * 100);
}

const INPUT_CLASS =
  "w-full rounded-lg border border-sage bg-white px-4 py-3.5 text-lg text-navy focus:border-emerald-dark focus:outline-none";

/** Labels for the incompleteness summary: the error names the field. */
const FIELD_LABELS: Record<BasicFreedomCheckField, string> = {
  age: "Your age",
  monthlySavingsSurplus: "Left over each month",
  investableAssets: "Money you can invest",
  monthlyRetirementExpenses: "Your month, once work is optional",
  withdrawalRate: "Taken out each year",
  annualReturn: "Investment return",
  inflation: "Inflation",
};

/** The four main inputs (not the three assumptions): the fields the
    Part 16 "all four inputs completed" event counts (decision 9). */
type BasicInputField =
  | "age"
  | "monthlySavingsSurplus"
  | "investableAssets"
  | "monthlyRetirementExpenses";

/**
 * On-device storage for the check's inputs (Final Requirements §2:
 * preserve inputs when users navigate backwards). sessionStorage only
 * — it clears when the tab closes — and nothing is ever sent to a
 * server. The stored shape is the four inputs plus the three
 * assumptions; results are not stored, they are recalculated.
 */
const STORAGE_KEY = "mmd-basic-freedom-check-v1";

type StoredBasicFreedomCheck = {
  age: number;
  monthlySavingsSurplus: number;
  investableAssets: number;
  monthlyRetirementExpenses: number;
  withdrawalRate: number;
  annualReturn: number;
  inflation: number;
};

function readStoredInputs(): Partial<StoredBasicFreedomCheck> {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw === null) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return {};
    const record = parsed as Record<string, unknown>;
    const finiteNumber = (value: unknown): number | undefined =>
      typeof value === "number" && Number.isFinite(value) ? value : undefined;
    const stored: Partial<StoredBasicFreedomCheck> = {};
    const age = finiteNumber(record.age);
    if (age !== undefined && age >= BASIC_FREEDOM_CHECK_AGE_MIN && age <= BASIC_FREEDOM_CHECK_AGE_MAX)
      stored.age = age;
    const surplus = finiteNumber(record.monthlySavingsSurplus);
    if (surplus !== undefined && surplus >= 0)
      stored.monthlySavingsSurplus = surplus;
    const assets = finiteNumber(record.investableAssets);
    if (assets !== undefined && assets >= 0) stored.investableAssets = assets;
    const expenses = finiteNumber(record.monthlyRetirementExpenses);
    if (expenses !== undefined && expenses >= 0)
      stored.monthlyRetirementExpenses = expenses;
    const withdrawalRate = finiteNumber(record.withdrawalRate);
    if (withdrawalRate !== undefined && withdrawalRate > 0 && withdrawalRate <= 0.2)
      stored.withdrawalRate = withdrawalRate;
    const annualReturn = finiteNumber(record.annualReturn);
    if (annualReturn !== undefined && annualReturn >= 0 && annualReturn <= 0.3)
      stored.annualReturn = annualReturn;
    const inflation = finiteNumber(record.inflation);
    if (inflation !== undefined && inflation >= 0 && inflation <= 0.2)
      stored.inflation = inflation;
    return stored;
  } catch {
    return {};
  }
}

function describedByFor(
  id: string,
  hasDescription: boolean,
  hasError: boolean,
): string | undefined {
  const parts = [
    hasDescription ? `${id}-description` : null,
    hasError ? `${id}-error` : null,
  ].filter((part): part is string => part !== null);
  return parts.length > 0 ? parts.join(" ") : undefined;
}

function MoneyField({
  id,
  label,
  description,
  tooltipTerm,
  tooltip,
  value,
  onChange,
  error,
}: {
  id: string;
  label: string;
  /** No description line is rendered for the Basic Freedom Check
      fields: every field already has a tooltip explaining it, so the
      extra row under the label was redundant. The prop stays
      optional so the helper still works if one is ever passed. */
  description?: string;
  tooltipTerm: string;
  tooltip: ReactNode;
  value: number;
  onChange: (value: number) => void;
  error?: string;
}) {
  // Same S$ prefix row as the other calculators (see Net Worth's
  // MoneyField): the input itself gets the description id directly,
  // because CalculatorField's cloneElement only reaches the wrapper
  // div for a component child.
  return (
    <CalculatorField
      id={id}
      label={label}
      description={description}
      tooltipTerm={tooltipTerm}
      tooltip={tooltip}
      error={error}
    >
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="shrink-0 text-lg font-bold text-navy"
          >
            S$
          </span>
          <MoneyInput
            id={id}
            value={value}
            onChange={onChange}
            ariaLabel={label}
            className="relative min-w-0 flex-1"
            ariaDescribedBy={describedByFor(
              id,
              description !== undefined,
              error !== undefined,
            )}
            ariaInvalid={error !== undefined}
          />
        </div>
    </CalculatorField>
  );
}

function PercentField({
  id,
  label,
  description,
  tooltipTerm,
  tooltip,
  value,
  onChange,
  error,
}: {
  id: string;
  label: string;
  /** No description line — see MoneyField above. */
  description?: string;
  tooltipTerm: string;
  tooltip: ReactNode;
  /** The rate as a fraction, e.g. 0.035 for 3.5%. */
  value: number;
  onChange: (value: number) => void;
  error?: string;
}) {
  return (
    <CalculatorField
      id={id}
      label={label}
      description={description}
      tooltipTerm={tooltipTerm}
      tooltip={tooltip}
      error={error}
    >
      <div className="flex items-center gap-2">
        <MoneyInput
          id={id}
          value={value}
          onChange={onChange}
          ariaLabel={`${label}, percent`}
          ariaDescribedBy={describedByFor(
            id,
            description !== undefined,
            error !== undefined,
          )}
          ariaInvalid={error !== undefined}
          // Round to two decimals: 0.035 * 100 is 3.5000000000000004
          // in binary floating point, and the raw product would show
          // in the input. The stored value stays the exact fraction.
          // (Same idiom as formatWithdrawalRate in lib/freedom-number.)
          toDisplay={(v) => Number((v * 100).toFixed(2))}
          fromDisplay={(v) => v / 100}
        />
        <span aria-hidden="true" className="text-lg font-bold text-navy">
          %
        </span>
      </div>
    </CalculatorField>
  );
}

/**
 * Spec status labels (Free Basic Freedom Score redesign, decision 3):
 * the spec's wording, not the engine's ("Building Towards Financial
 * Independence" / "Approaching Financial Independence" /
 * "Financial Independence Achieved"). The thresholds behind them are
 * the engine's — freedomFiStatusV2 applies ratio >= 1 and >= 0.5 —
 * so only the displayed words differ, never the cut-points.
 */
const FREEDOM_STATUS_LABELS: Record<FreedomFiStatus["status"], string> = {
  achieved: "Financial Freedom Achieved.",
  approaching: "Approaching Financial Freedom.",
  building: "Building Financial Freedom.",
  "insufficient-information": "Not enough figures yet",
};

/**
 * Key financial insight (spec Part 7C): one concise explanation of
 * the most important factor influencing the result, derived strictly
 * from the calculation outputs and the snapshot inputs — no generic
 * statements, no invented figures. The lever it names is the one the
 * numbers point at: assets already covering the number; a S$0
 * surplus (nothing new is being added); assets already at least
 * half the number; or, when the projection never reaches the
 * number by age 100, the surplus and the assumed return.
 */
function keyInsightFor(
  result: BasicFreedomCheckResult,
  snapshot: BasicFreedomCheckInput,
): string {
  const ratio = result.fiProgressRatio;
  if (ratio !== null && ratio >= 1) {
    return "What you have already covers your estimated number. What matters next: keep putting money aside, and keep the guesses honest.";
  }
  if (snapshot.monthlySavingsSurplus === 0) {
    return "You are putting aside S$0 a month, so nothing new is being added. Only growth is working. What you put aside each month is your biggest lever.";
  }
  if (ratio !== null && ratio >= 0.5) {
    return `Your existing assets cover ${progressPercent(ratio)}% of your estimated Freedom Number — more than half the target — so your assets are the main driver, with your ${formatSgd(snapshot.monthlySavingsSurplus)} monthly surplus closing the rest.`;
  }
  if (result.projectedFreedom === null) {
    return `On these figures your wealth does not reach your Freedom Number by age 100 — your ${formatSgd(snapshot.monthlySavingsSurplus)} monthly surplus and your assumed return are the levers that would change that.`;
  }
  const years = Math.round(result.projectedFreedom.monthsToFreedom / 12);
  const percent = ratio === null ? 0 : progressPercent(ratio);
  return `Your assets cover only ${percent}% of your Freedom Number, so the ${formatSgd(snapshot.monthlySavingsSurplus)} you save each month — and the ${years} ${years === 1 ? "year" : "years"} it has to grow — is what closes the gap.`;
}

/**
 * Pathways (spec Part 9): four educational descriptions of what
 * financial freedom can mean. These are MyMoneyDecoder's own
 * descriptions, not standardised classifications — and funding
 * method (Part 10) is a separate choice from desired lifestyle
 * (Part 11), so the three sections below stay distinct.
 */
const PATHWAYS: {
  title: string;
  description: string;
  focus: string;
}[] = [
  {
    title: "Traditional Portfolio FIRE",
    description:
      "Build a portfolio large enough to fund your lifestyle from planned withdrawals in retirement.",
    focus: "Portfolio size and sustainable withdrawals.",
  },
  {
    title: "Passive Income FIRE",
    description:
      "Build income-producing assets — dividends, REITs, bonds, rental and other income assets — that cover your expenses.",
    focus: "Sustainable income covering expenses.",
  },
  {
    title: "Hybrid FIRE",
    description:
      "Combine passive income with portfolio withdrawals, and possibly employment or business income, for a more flexible path.",
    focus: "Multiple sources and flexibility.",
  },
  {
    title: "Flexible Work FIRE",
    description:
      "Reach the security to reduce your hours, consult, or run a business on your own terms.",
    focus: "Security, plus work and lifestyle flexibility.",
  },
];

/**
 * Funding-approach options (spec Part 10): an educational preference,
 * never an input — selecting one changes no figure.
 */
const FUNDING_OPTIONS: {
  value: FundingApproach;
  label: string;
  description: string;
}[] = [
  {
    value: "portfolio",
    label: "Portfolio withdrawals",
    description: "Draw from your investment portfolio to fund your lifestyle.",
  },
  {
    value: "passive-income",
    label: "Passive income",
    description: "Live from recurring income — dividends, interest, rental.",
  },
  {
    value: "hybrid",
    label: "Hybrid",
    description:
      "A mix of withdrawals, passive income and possibly work income.",
  },
  {
    value: "flexible-work",
    label: "Flexible work",
    description:
      "Work less, or on your own terms, with wealth as a safety net.",
  },
];

/**
 * Desired-lifestyle options (spec Part 11): a personal choice, never
 * an input — selecting one changes no figure. The values match the
 * Blueprint questionnaire's RETIREMENT_LIFESTYLES entries exactly,
 * so the choice carries forward and pre-selects there (decision 7).
 */
const LIFESTYLE_OPTIONS: {
  value: "Lean" | "Comfortable" | "Affluent";
  label: string;
  description: string;
}[] = [
  {
    value: "Lean",
    label: "Lean",
    description: "A simple life — about S$5,000 a month.",
  },
  {
    value: "Comfortable",
    label: "Comfortable",
    description: "Maintain your current lifestyle.",
  },
  {
    value: "Affluent",
    label: "Affluent",
    description: "More flexibility, travel and spending — towards S$20,000 a month.",
  },
];

/**
 * Basic Freedom Check — the homepage's interactive first step
 * (Website Enhancement spec §3.3, Homepage Final Requirements §2–§3,
 * "Complete Free Basic Freedom Score" redesign, Phase 1).
 *
 * A simplified introductory calculator: four inputs and three editable
 * assumptions estimate one indicative Freedom Number. It is presented
 * as the Free Basic Freedom Score — "Basic" is the whole distinction:
 * it estimates one indicative number from four inputs, while the full
 * Freedom Score (the five-dimension engine, untouched) assesses a
 * position across five dimensions. The two must never be confused:
 * this check produces no 0–100 score, and the full calculator is
 * linked from the results as the more complete picture. Figures are
 * saved on this device only, in session storage (cleared when the tab
 * closes), so they survive going back a page; they are never sent
 * anywhere or passed to analytics. Ten Part 16 analytics events
 * fire from this component (Free Basic Freedom Score redesign
 * Phase 5): calculator_view (the existing generic helper, with the
 * "basic-freedom-check" type — decision 9's default; type and
 * version identify the tool only), freedom_check_first_input,
 * freedom_check_inputs_complete, freedom_check_assumptions_expanded
 * and freedom_check_pathway_view (all zero parameters),
 * freedom_check_start and freedom_check_complete (Website
 * Enhancement spec §6.4, also zero parameters),
 * freedom_check_funding_selected and
 * freedom_check_lifestyle_selected (which carry the selected
 * educational preference only), and freedom_blueprint_click from the
 * Blueprint CTA. freedom_check_result_view (§6.4) also fires, once
 * per calculation, as before. No figure, age, amount or identifier
 * ever leaves the page with any of them.
 */
export default function BasicFreedomCheck() {
  const [age, setAge] = useState(0);
  const [monthlySavingsSurplus, setMonthlySavingsSurplus] = useState(0);
  const [investableAssets, setInvestableAssets] = useState(0);
  const [monthlyRetirementExpenses, setMonthlyRetirementExpenses] =
    useState(0);
  const [withdrawalRate, setWithdrawalRate] = useState<number>(
    BASIC_FREEDOM_CHECK_DEFAULTS.withdrawalRate,
  );
  const [annualReturn, setAnnualReturn] = useState<number>(
    BASIC_FREEDOM_CHECK_DEFAULTS.annualReturn,
  );
  const [inflation, setInflation] = useState<number>(
    BASIC_FREEDOM_CHECK_DEFAULTS.inflation,
  );
  const [errors, setErrors] = useState<
    Partial<Record<BasicFreedomCheckField, string>>
  >({});
  // Plain-language summary of why the Freedom Number could not be
  // calculated, shown above the Calculate button (role="alert").
  // Set on submit only: on invalid inputs it names each missing or
  // invalid field; when the calculation runs but the Freedom Number
  // is uncalculable (lifestyle expenses of S$0) it carries the
  // engine's reason. Cleared when the visitor edits an input or a
  // calculation succeeds.
  const [submitError, setSubmitError] = useState<string[] | null>(null);
  // The calculation and the inputs it was run with, together: results
  // must always render the snapshot, never the live inputs — editing
  // an input after calculating must not silently change the figures
  // shown until Recalculate is pressed.
  const [calculation, setCalculation] = useState<{
    input: BasicFreedomCheckInput;
    result: BasicFreedomCheckResult;
  } | null>(null);
  const result = calculation?.result ?? null;
  const snapshot = calculation?.input ?? null;
  // Freedom Status (spec Part 7B, decision 3): read from the
  // existing engine helper freedomFiStatusV2 — never reimplemented
  // here, so the >= 1 / >= 0.5 thresholds are the engine's own.
  // The helper takes a WithdrawalRate (the full calculator's fixed
  // 2.5% / 3% / 3.5% / 4% options); the check's rate is a free
  // user-editable number, so it is cast — safe because the helper
  // uses the rate only arithmetically (annual expenses / rate) to
  // rebuild the Freedom Number, exactly as this engine does.
  // The helper must NOT be called when the Freedom Number is
  // uncalculable (monthly expenses S$0): it would treat a S$0
  // target as already covered. That state stays
  // "Insufficient Information", per the spec.
  const fiStatus: FreedomFiStatus | null =
    result !== null && snapshot !== null && result.freedomNumber !== null
      ? freedomFiStatusV2(
          snapshot.investableAssets,
          result.annualRetirementExpenses,
          snapshot.withdrawalRate as WithdrawalRate,
        )
      : null;
  const freedomStatusLabel =
    fiStatus !== null
      ? FREEDOM_STATUS_LABELS[fiStatus.status]
      : FREEDOM_STATUS_LABELS["insufficient-information"];
  const [calculated, setCalculated] = useState(false);
  const [stale, setStale] = useState(false);
  // freedom_check_start fires once per page load, on the first
  // Calculate / Recalculate click (the calculation action — spec
  // §6.4). The ref, not the `calculated` state, is the guard: a
  // failed validation still counts as a start, and a later
  // successful calculation must not re-fire it.
  const startFired = useRef(false);
  // First-input + inputs-complete (redesign Phase 5, spec Part 16,
  // decision 9): "all four inputs completed" means all four inputted
  // during this visit. A field counts once it has been typed into —
  // including a typed 0, because zero surplus / zero assets are
  // legitimate inputs. Values restored from sessionStorage do not
  // count, and each event fires at most once per page load.
  const firstInputFired = useRef(false);
  const inputsCompleteFired = useRef(false);
  const touchedInputs = useRef(new Set<BasicInputField>());
  function noteInput(field: BasicInputField) {
    if (!firstInputFired.current) {
      firstInputFired.current = true;
      trackFreedomCheckFirstInput();
    }
    touchedInputs.current.add(field);
    if (
      !inputsCompleteFired.current &&
      touchedInputs.current.size === 4
    ) {
      inputsCompleteFired.current = true;
      trackFreedomCheckInputsComplete();
    }
  }
  // Assumptions-expanded (redesign Phase 5, spec Part 16): fires
  // once per page load, on the first MANUAL opening of the panel.
  // The auto-open on submit (an assumption field failing validation)
  // is not a visitor expansion, so it does not fire the event.
  const assumptionsExpandedFired = useRef(false);
  // Advanced assumptions are collapsed by default (Free Basic
  // Freedom Score redesign Phase 2, spec Part 4 — this deliberately
  // reverses the PR #20 visible single row). The three assumption
  // values live in state above, so collapsing only hides the fields;
  // nothing is reset. The panel auto-opens on submit when an
  // assumption field fails validation, so an error never points at
  // a hidden field.
  const [assumptionsOpen, setAssumptionsOpen] = useState(false);
  // Busy state + duplicate-submission guard (redesign Phase 2, spec
  // Part 5). The calculation is synchronous, so this is a re-entry
  // guard — the button is disabled and aria-busy while a submit is
  // in flight (e.g. a double-Enter) — not a visible spinner: no
  // artificial delay is introduced and no output changes.
  const [calculating, setCalculating] = useState(false);
  const submittingRef = useRef(false);
  const router = useRouter();
  // Pathway selections (redesign Phase 4, spec Parts 10–11):
  // optional educational preferences, stored in component state
  // only. They never change the score or any figure — there is no
  // calculation input here — and they reach the Blueprint only when
  // the visitor clicks through (see handleBlueprintClick).
  const [fundingApproach, setFundingApproach] =
    useState<FundingApproach | null>(null);
  const [lifestyle, setLifestyle] = useState<
    "Lean" | "Comfortable" | "Affluent" | null
  >(null);
  // Shown when the on-device write for the Blueprint carry-forward
  // fails (e.g. private mode): stay here and say so — never navigate
  // with nothing carried forward.
  const [blueprintNoteShown, setBlueprintNoteShown] = useState(false);
  // Shown when the on-device write for the full Freedom Score
  // carry-forward fails or cannot be verified (carry-forward fix,
  // PR #38 follow-up): stay here and say so — never navigate with
  // nothing carried forward.
  const [fullScoreNoteShown, setFullScoreNoteShown] = useState(false);

  // Restore saved inputs on mount (Final Requirements §2). The
  // hydrated flag keeps the save effect below from overwriting the
  // stored values with the initial zeros before the restore lands.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const stored = readStoredInputs();
    if (stored.age !== undefined) setAge(stored.age);
    if (stored.monthlySavingsSurplus !== undefined)
      setMonthlySavingsSurplus(stored.monthlySavingsSurplus);
    if (stored.investableAssets !== undefined)
      setInvestableAssets(stored.investableAssets);
    if (stored.monthlyRetirementExpenses !== undefined)
      setMonthlyRetirementExpenses(stored.monthlyRetirementExpenses);
    if (stored.withdrawalRate !== undefined)
      setWithdrawalRate(stored.withdrawalRate);
    if (stored.annualReturn !== undefined) setAnnualReturn(stored.annualReturn);
    if (stored.inflation !== undefined) setInflation(stored.inflation);
    setHydrated(true);
  }, []);

  // Persist inputs on this device only (sessionStorage), after the
  // restore above. Results are not stored — recalculate to see them.
  useEffect(() => {
    if (!hydrated) return;
    try {
      const stored: StoredBasicFreedomCheck = {
        age,
        monthlySavingsSurplus,
        investableAssets,
        monthlyRetirementExpenses,
        withdrawalRate,
        annualReturn,
        inflation,
      };
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {
      // Storage unavailable (e.g. private mode) — the check still works.
    }
  }, [
    hydrated,
    age,
    monthlySavingsSurplus,
    investableAssets,
    monthlyRetirementExpenses,
    withdrawalRate,
    annualReturn,
    inflation,
  ]);

  // calculator_view (redesign Phase 5, spec Part 16, decision 9's
  // default — the existing generic helper, not a new event): fired
  // once per mount with the "basic-freedom-check" type. The ref
  // guards against a second fire on a remount; type and version
  // identify the tool only, never the visitor or any figure.
  const viewFired = useRef(false);
  useEffect(() => {
    if (viewFired.current) return;
    viewFired.current = true;
    trackCalculatorView({
      calculator_type: BASIC_FREEDOM_CHECK_TYPE,
      calculator_version: BASIC_FREEDOM_CHECK_VERSION,
    });
  }, []);

  // freedom_check_result_view fires once per successful
  // calculation, when its results render. Each Recalculate creates
  // a new calculation object, so the effect runs once per run.
  useEffect(() => {
    if (calculation !== null) {
      trackFreedomCheckResultView();
      // A result now exists: the homepage MobileCheckBar hides so
      // it stops competing with the result's own next-step CTA
      // (mobile audit finding 11).
      window.dispatchEvent(new Event(BASIC_FREEDOM_RESULT_EVENT));
    }
  }, [calculation]);

  // freedom_check_pathway_view fires once per calculation whose
  // Freedom Number exists, when the pathway section renders —
  // mirroring freedom_check_result_view above. Render-based, not
  // viewport-based: it records that the section was shown with the
  // results, the same way result_view records the results rendering.
  useEffect(() => {
    if (
      calculation !== null &&
      calculation.result.freedomNumber !== null
    ) {
      trackFreedomCheckPathwayView();
    }
  }, [calculation]);

  function markStale() {
    if (calculation !== null) setStale(true);
    // Edited inputs invalidate the session snapshot: journey-strip
    // clicks must not carry the previous calculation (P1).
    clearBfcSessionResult();
    setSubmitError(null);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Duplicate-submission guard: ignore a submit while one is
    // already in flight. The calculation below is synchronous, so
    // this only bites on re-entrant submits (e.g. double-Enter);
    // the flag is cleared on every exit path below.
    if (submittingRef.current) return;
    submittingRef.current = true;
    setCalculating(true);
    if (!startFired.current) {
      startFired.current = true;
      trackFreedomCheckStart();
    }
    const input: BasicFreedomCheckInput = {
      age,
      monthlySavingsSurplus,
      investableAssets,
      monthlyRetirementExpenses,
      withdrawalRate,
      annualReturn,
      inflation,
    };
    const validationErrors = validateBasicFreedomCheckInput(input);
    setErrors(validationErrors);
    const errorFields = Object.keys(
      validationErrors,
    ) as BasicFreedomCheckField[];
    if (errorFields.length > 0) {
      // Open the assumptions panel when one of its fields failed
      // validation, so the error never points at a hidden field.
      if (
        errorFields.includes("withdrawalRate") ||
        errorFields.includes("annualReturn") ||
        errorFields.includes("inflation")
      ) {
        setAssumptionsOpen(true);
      }
      // Name each field and why it blocks the calculation, so the
      // visitor knows exactly what is incomplete — a bare
      // per-field message under the input is easy to miss.
      setSubmitError(
        errorFields.map(
          (field) => `${FIELD_LABELS[field]} — ${validationErrors[field]}`,
        ),
      );
      setCalculation(null);
      clearBfcSessionResult();
      submittingRef.current = false;
      setCalculating(false);
      return;
    }
    const calculated = calculateBasicFreedomCheck(input);
    setCalculation({ input, result: calculated });
    // Session result snapshot (PR B): proves a result exists in
    // this tab so the journey strip / homepage stepper Step 2/3
    // clicks can write the real carry payload. Inputs alone
    // cannot prove that — they persist before any calculation.
    const sessionFreedomNumber = calculated.freedomNumber;
    if (sessionFreedomNumber === null) clearBfcSessionResult();
    if (sessionFreedomNumber !== null) {
      const wroteSession = writeBfcSessionResult({
        age: input.age,
        investableAssets: input.investableAssets,
        monthlySurplus: input.monthlySavingsSurplus,
        monthlyExpenses: input.monthlyRetirementExpenses,
        withdrawalRate: input.withdrawalRate,
        annualReturn: input.annualReturn,
        inflation: input.inflation,
        ...(calculated.fiProgressRatio !== null
          ? {
              basicFreeResults: {
                freedomNumber: sessionFreedomNumber,
                fiProgress: calculated.fiProgressRatio,
                projectedWealthAt65: calculated.projectedWealthNominal,
                projectedFreedomAge:
                  calculated.projectedFreedom !== null
                    ? `Around age ${Math.round(calculated.projectedFreedom.ageAtFreedom)}`
                    : "Not yet projected",
              },
            }
          : {}),
      });
      if (!wroteSession) clearBfcSessionResult();
    }
    setCalculated(true);
    setStale(false);
    setSubmitError(
      calculated.freedomNumber === null
        ? [calculated.cannotCalculateReason ?? "Your Freedom Number could not be calculated."]
        : null,
    );
    trackFreedomCheckComplete();
    // Mobile: results render below the form, so bring the headline
    // into view — otherwise tapping submit looks like nothing
    // happened. Respect reduced-motion.
    window.setTimeout(() => {
      document
        .getElementById("basic-freedom-results")
        ?.scrollIntoView({
          behavior: window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches
            ? "auto"
            : "smooth",
          block: "start",
        });
    }, 60);
    submittingRef.current = false;
    setCalculating(false);
  }

  // Carry forward to the Blueprint (redesign Phase 4, spec Part 12,
  // decision 8): write the snapshot inputs — never the live edited
  // inputs — plus the three assumptions and any pathway selections,
  // then navigate. The monthly surplus carries too (PR B),
  // labelled as surplus to check in the Blueprint; the single expenses
  // total is not carried as categories either. If the write fails,
  // stay here and say so — never navigate with nothing carried.
  function handleBlueprintClick() {
    if (
      stale ||
      result === null ||
      snapshot === null ||
      result.freedomNumber === null
    ) {
      return;
    }
    const payload = buildBasicFreedomCheckCarryForwardPayload({
      currentAge: snapshot.age,
      investableAssets: snapshot.investableAssets,
      monthlyRetirementExpenses: snapshot.monthlyRetirementExpenses,
      monthlySurplus: snapshot.monthlySavingsSurplus,
      withdrawalRate: snapshot.withdrawalRate,
      annualReturn: snapshot.annualReturn,
      inflation: snapshot.inflation,
      ...(fundingApproach !== null ? { fundingApproach } : {}),
      ...(lifestyle !== null ? { lifestyle } : {}),
      basicFreeResults: {
        freedomNumber: result.freedomNumber,
        projectedFreedomAge:
          result.projectedFreedom !== null
            ? Math.round(result.projectedFreedom.ageAtFreedom)
            : null,
        fiProgressRatio: result.fiProgressRatio,
      },
    });
    if (writeStorage(CARRYFORWARD_KEY, JSON.stringify(payload))) {
      // freedom_blueprint_click fires only when the carry-forward
      // write succeeded and the navigation follows — it measures the
      // completed click-through, not a click that led nowhere.
      trackBasicFreedomCheckBlueprintClick({
        location: "basic-freedom-check-pathway",
      });
      router.push("/tools/freedom-blueprint");
    } else {
      setBlueprintNoteShown(true);
    }
  }

  // Freedom Score 2.0 Phase 2 carry-forward: write the BFC figures to
  // sessionStorage so the full calculator can prepopulate them. The
  // navigation is gated on a verified write — the payload is written
  // and read back before navigating — so the calculator can never
  // open on its defaults with nothing carried and no error (the
  // flaky 1-of-3 failure the PR #38 live check found: the plain link
  // navigated whether or not the write had happened, and the
  // one-shot reader cannot tell "no payload" from "lost payload").
  // This follows the Blueprint click above: write, verify, then
  // navigate with router.push; on failure, stay here and say so. No
  // financial values are put in the URL or sent to analytics.
  function handleFullFreedomScoreClick() {
    if (!stale && snapshot !== null && result !== null) {
      const payload = buildFreedomScoreCarryForwardPayload({
        age: snapshot.age,
        investableAssets: snapshot.investableAssets,
        monthlyRetirementExpenses: snapshot.monthlyRetirementExpenses,
        monthlySurplus: snapshot.monthlySavingsSurplus,
        withdrawalRate: snapshot.withdrawalRate,
        annualReturn: snapshot.annualReturn,
        inflation: snapshot.inflation,
        ...(result.freedomNumber !== null &&
        result.fiProgressRatio !== null
          ? {
              basicFreeResults: {
                freedomNumber: result.freedomNumber,
                fiProgress: result.fiProgressRatio,
                projectedWealthAt65: result.projectedWealthNominal,
                projectedFreedomAge:
                  result.projectedFreedom !== null
                    ? `Around age ${Math.round(result.projectedFreedom.ageAtFreedom)}`
                    : "Not yet projected",
              },
            }
          : {}),
      });
      const written = writeFreedomScoreCarryForward(payload);
      // Read-back verification: the stored payload must parse and
      // match what was written — a key that is present but corrupt
      // (or a write that silently failed) must not navigate.
      const stored = written ? peekFreedomScoreCarryForward() : null;
      const verified =
        stored !== null &&
        stored.age === payload.age &&
        stored.investableAssets?.total === payload.investableAssets.total;
      if (verified) {
        // The event measures the completed click-through, not a click
        // that led nowhere — same rule as the Blueprint click above.
        trackFullFreedomScoreClick({
          location: "basic-freedom-check-results",
        });
        router.push("/tools/freedom-calculator");
        return;
      }
    }
    setFullScoreNoteShown(true);
  }

  return (
    <section
      id="basic-freedom-check"
      aria-labelledby="basic-freedom-check-heading"
      className="scroll-mt-24 bg-ivory"
    >
      {/* Spec anchor alias: /#basic-check lands here; the older
          #basic-freedom-check section id above still works. */}
      <span id="basic-check" aria-hidden="true" className="block scroll-mt-24" />
      <div className="mx-auto max-w-container-reading px-4 py-section sm:px-6 sm:py-section-lg">
        {/* One quiet card, generous whitespace (Apple-like
            simplification, as in the Full Freedom Score tool): the
            nested sage layer is gone and secondary explanation
            sits in collapsed disclosures below. The content keeps
            its existing indentation to keep this diff small. */}
        <div className="rounded-[28px] bg-white px-5 py-10 shadow-card sm:px-10 sm:py-section">
          <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
            Step 1 of 3 · Basic Freedom Check · See your number
          </p>
          <h2
            id="basic-freedom-check-heading"
            className="mt-4 font-display text-4xl font-normal leading-tight tracking-tight text-navy sm:text-5xl"
          >
            How close are you already?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-slate">
            Four rough figures. That is all it takes to see your
            Freedom Number — the lump sum that could cover your
            month — and how close you are.
          </p>
          <p className="mt-4 text-sm text-slate">
            Your figures stay in this tab until you close it.
            Analytics records usage and the funding or lifestyle
            options you pick, never exact figures. For learning
            only, not financial advice.
          </p>
          <div className="mt-4 flex justify-center">
            <PrivacyPill />
          </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mt-12">
              <h3 className="font-display text-xl font-extrabold text-navy">
                Your starting point
              </h3>
              <p className="mt-1 text-sm text-slate">
                All four are needed. Rough figures are fine.
              </p>
              {/* Single column on phones, 2×2 from sm up. The 2×2-on-mobile
                  layout (PR #20) left a 7-digit value invisible on
                  iPhone: in a ~131px column the S$ prefix, the gap and
                  the 44px clear button's reserved space left only ~29px
                  for the digits. Single-column below sm gives the value
                  ~177px of room, so "1,000,000" fits with room to
                  spare. Desktop/tablet 2×2 unchanged. No description
                  lines under the labels — each field's tooltip already
                  explains it. */}
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
                <CalculatorField
                  id="bfc-age"
                  label="Your age"
                  description="Today. We look ahead from here to age 65."
                  tooltipTerm="Your age"
                  tooltip="Your age today. The projection runs from now until age 65."
                  error={errors.age}
                >
                  <input
                    id="bfc-age"
                    type="number"
                    inputMode="numeric"
                    min={BASIC_FREEDOM_CHECK_AGE_MIN}
                    max={BASIC_FREEDOM_CHECK_AGE_MAX}
                    value={age === 0 ? "" : age}
                    onChange={(event) => {
                      setAge(
                        Number.parseInt(event.target.value, 10) || 0,
                      );
                      noteInput("age");
                      markStale();
                    }}
                    aria-label="Your age"
                    aria-describedby={describedByFor(
                      "bfc-age",
                      false,
                      errors.age !== undefined,
                    )}
                    aria-invalid={errors.age !== undefined}
                    placeholder="e.g. 40"
                    className={INPUT_CLASS}
                  />
                </CalculatorField>
                <MoneyField
                  id="bfc-assets"
                  label="Money you can invest"
                  description="Savings and investments, minus card and loan debts. Leave out CPF and the home you live in — CPF is counted later, in your action plan."
                  tooltipTerm="Investable assets"
                  tooltip="Include existing investments and other assets intended to fund financial independence, minus loans, cards and other non-property debts. Do not include CPF (it is locked for now and counted in the Full Freedom Score and Blueprint), your primary residence or its mortgage, and do not include mortgage cash reserves unless you choose to count them."
                  value={investableAssets}
                  onChange={(value) => {
                    setInvestableAssets(value);
                    noteInput("investableAssets");
                    markStale();
                  }}
                  error={errors.investableAssets}
                />
                <MoneyField
                  id="bfc-surplus"
                  label="Left over each month"
                  description="Income minus spending. What you could put aside or invest."
                  tooltipTerm="Monthly savings surplus"
                  tooltip="Your monthly income less your monthly spending — what you could invest. This is not your salary or your total monthly income."
                  value={monthlySavingsSurplus}
                  onChange={(value) => {
                    setMonthlySavingsSurplus(value);
                    noteInput("monthlySavingsSurplus");
                    markStale();
                  }}
                  error={errors.monthlySavingsSurplus}
                />
                <MoneyField
                  id="bfc-expenses"
                  label="Your month, once work is optional"
                  description="What one month would cost you then. This sets your number."
                  tooltipTerm="Monthly lifestyle expenses"
                  tooltip="Your estimated monthly expenses once work is optional. This sets your Freedom Number."
                  value={monthlyRetirementExpenses}
                  onChange={(value) => {
                    setMonthlyRetirementExpenses(value);
                    noteInput("monthlyRetirementExpenses");
                    markStale();
                  }}
                  error={errors.monthlyRetirementExpenses}
                />
              </div>
            </div>

            {/* Advanced assumptions, collapsed by default (Free Basic
                Freedom Score redesign Phase 2, spec Part 4 — this
                deliberately reverses the PR #20 visible single row).
                A button with aria-expanded toggles the panel; when
                expanded the fields stack in a single column on
                mobile and sit three-across from sm up. The panel is
                visually secondary to the four inputs: a subdued
                bordered box, no eyebrow, smaller heading. Defaults,
                editability, tooltips and the float-display behaviour
                are unchanged; collapsing only hides the fields. */}
            <div className="mt-10 border-t border-sage/80">
              <button
                type="button"
                aria-expanded={assumptionsOpen}
                aria-controls="bfc-assumptions-panel"
                onClick={() => {
                  // freedom_check_assumptions_expanded fires once per
                  // page load, on the first MANUAL opening. The
                  // auto-open on submit (validation failure) is not a
                  // visitor expansion and does not fire it.
                  if (
                    !assumptionsOpen &&
                    !assumptionsExpandedFired.current
                  ) {
                    assumptionsExpandedFired.current = true;
                    trackFreedomCheckAssumptionsExpanded();
                  }
                  setAssumptionsOpen((open) => !open);
                }}
                className="flex min-h-14 w-full items-center justify-between gap-4 rounded-lg py-3 text-left outline-none focus-visible:ring-4 focus-visible:ring-gold/40"
              >
                <span className="min-w-0">
                  <span className="block font-display text-lg font-extrabold leading-snug text-navy">
                    The guesses behind the maths{" "}
                    <span className="font-normal text-slate">(optional)</span>
                  </span>
                  <span className="mt-0.5 block text-sm leading-snug text-slate">
                    Take out {formatWithdrawalRate(withdrawalRate)} a
                    year · growth {formatWithdrawalRate(annualReturn)} a
                    year · prices up {formatWithdrawalRate(inflation)} a
                    year
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage/50 text-navy transition-transform duration-200 ${assumptionsOpen ? "rotate-180" : ""}`}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    className="h-5 w-5"
                  >
                    <path
                      d="M5 7.5 10 12.5 15 7.5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>
              {assumptionsOpen && (
                <div id="bfc-assumptions-panel" className="pb-7 pt-1">
                  <p className="text-sm leading-relaxed text-slate">
                    These are example guesses, not promises. Change any
                    of them and the answer changes with it.
                  </p>
                  {/* Single column on mobile when expanded; three
                      across from sm up. No description lines — the
                      tooltips explain each assumption. */}
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
                    <PercentField
                      id="bfc-withdrawal-rate"
                      label="Taken out each year"
                      description="Share of your savings you would spend each year."
                      tooltipTerm="Withdrawal rate"
                      tooltip="The share of your Freedom Number you would draw each year in retirement. An assumption you choose — not a guaranteed sustainable rate. A lower rate gives a larger Freedom Number."
                      value={withdrawalRate}
                      onChange={(value) => {
                        setWithdrawalRate(value);
                        markStale();
                      }}
                      error={errors.withdrawalRate}
                    />
                    <PercentField
                      id="bfc-annual-return"
                      label="Growth each year"
                      description="How fast your money might grow. An example, not a forecast."
                      tooltipTerm="Investment return"
                      tooltip="The annual return used to project your wealth. An assumption, not a forecast — markets do not grow in a straight line."
                      value={annualReturn}
                      onChange={(value) => {
                        setAnnualReturn(value);
                        markStale();
                      }}
                      error={errors.annualReturn}
                    />
                    <PercentField
                      id="bfc-inflation"
                      label="Prices rising each year"
                      description="Inflation: how fast prices go up, shrinking what money buys."
                      tooltipTerm="Inflation"
                      tooltip="The annual rise in prices. Inflation reduces what future dollars can buy, so the projection is shown both in nominal dollars and in today's dollars."
                      value={inflation}
                      onChange={(value) => {
                        setInflation(value);
                        markStale();
                      }}
                      error={errors.inflation}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8">
              {submitError !== null && (
                <div
                  role="alert"
                  className="mb-6 rounded-xl border border-gold/60 bg-ivory p-5"
                >
                  <p className="font-display text-base font-bold text-navy">
                    We can&apos;t work out your number yet
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate">
                    {submitError.map((message) => (
                      <li key={message}>{message}</li>
                    ))}
                  </ul>
                </div>
              )}
              {/* Full-width primary CTA (Free Basic Freedom Score
                  redesign Phase 2, spec Part 5): the label adopts
                  the "Basic Freedom Score" naming (decision 1);
                  "Recalculate" stays for the recalculate state. The
                  button is disabled and aria-busy while a submit is
                  in flight. Below it, the free line and the privacy
                  reassurance — the same verified claim already stated
                  in the inputs section, in short form: figures are
                  saved on this device only and never sent anywhere. */}
              <button
                type="submit"
                disabled={calculating}
                aria-busy={calculating}
                className={buttonClasses({ variant: "primary", size: "hero", fullWidth: true })}
              >
                {calculating
                  ? "Calculating…"
                  : calculated
                    ? "Recalculate"
                    : "See my Freedom Number"}
              </button>
              <p className="mt-1 text-center text-sm leading-relaxed text-slate">
                Your figures stay in this tab until you close it — never sent to us.
              </p>
              {stale && result !== null && (
                <p className="mt-3 text-center text-sm font-medium text-navy" role="status">
                  Your inputs have changed — recalculate to update your
                  results.
                </p>
              )}
            </div>

            <Disclosure
              title="About this check"
              detail="Educational only · how your figures and analytics are handled"
              className="mt-8"
            >
              <div className="space-y-4 text-sm leading-relaxed text-slate">
                <p>
                  This is a simplified first look — the Basic Freedom
                  Check. It estimates one indicative number — your
                  Freedom Number — from four inputs and three
                  assumptions; your Full Freedom Score assesses your
                  position across five dimensions.
                </p>
                <p>
                  All four are required. Your figures are kept only
                  in this tab while it is open, so they are still
                  here if you go back a page, and they clear when
                  you close the tab — the figures themselves are
                  never sent to us and never included in analytics.
                  Analytics records usage events, such as the check
                  being started and finished and any funding or
                  lifestyle option you pick, with no figures
                  attached. Accepting analytics cookies ties that
                  record to a cookie identifier; if you decline,
                  Google may still receive limited cookieless
                  signals, and Vercel Analytics records page views
                  either way.
                </p>
                <p>
                  One exception: if you continue from here to your
                  Full Freedom Score or Freedom Blueprint, your answers
                  are carried forward in your browser so you do not
                  re-enter them. The Full Freedom Score carry-forward
                  stays in this tab and is used once; answers saved
                  for your Freedom Blueprint stay on this device until
                  you clear them there.
                </p>
              </div>
            </Disclosure>
          </form>

          {result !== null && snapshot !== null && (
            <div id="basic-freedom-results" aria-live="polite" className="mt-10 scroll-mt-24 border-t border-sage/80 pt-8 sm:mt-14 sm:pt-12">
              <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
                Your results
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-navy tabular-nums">
                Your estimated Freedom Number
              </h2>
              <p className="mt-2 text-sm text-slate">
                An estimate for learning. Not a plan, and not advice.
              </p>
              <div className="mt-5 sm:mt-10">
                {result.freedomNumber === null ? (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
                      Where you stand
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold text-navy">
                      Insufficient Information
                    </p>
                    <p
                      role="status"
                      className="mt-2 text-base leading-relaxed text-navy"
                    >
                      {result.cannotCalculateReason}
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Hierarchy (mobile audit finding 7): the
                        Freedom Number block leads — the heading
                        promises the number, so it is the first
                        thing under it — then the compact primary
                        CTA (finding 1), then the FI-progress ring,
                        Freedom Status and key insight. The ring is
                        a progress visual, never a score: the check
                        produces no 0–100 score (decision 2), and the
                        ring still shows FI progress %, not a score.
                        Stacked on mobile so the status text is never
                        squeezed beside the ring; side by side from
                        sm up. Same engine values throughout. */}
                    <dl className="grid gap-6 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-10">
                    <div className="sm:col-span-2">
                      <dt className="font-display text-base font-bold text-navy">
                        Your Freedom Number, estimated
                      </dt>
                      <dd className="mt-1 whitespace-nowrap font-display text-[clamp(1.75rem,9vw,2.5rem)] font-extrabold leading-none tracking-tight text-navy tabular-nums sm:text-6xl">
                        {formatSgd(result.freedomNumber)}
                      </dd>
                      <dd className="mt-2 text-sm leading-relaxed text-slate">
                        Based on spending{" "}
                        {formatSgd(result.annualRetirementExpenses)} a
                        year, taking out{" "}
                        {formatWithdrawalRate(snapshot.withdrawalRate)} of
                        your savings each year.
                      </dd>
                      <dd className="mt-1 text-xs leading-relaxed text-slate">
                        Assumes {formatWithdrawalRate(snapshot.annualReturn)}{" "}
                        growth and {formatWithdrawalRate(snapshot.inflation)}{" "}
                        inflation a year.
                      </dd>
                    </div>
                    <div className="border-t border-sage/80 pt-6">
                      <dt className="font-display text-base font-bold text-navy">
                        Money you can invest today
                      </dt>
                      <dd className="mt-1 font-display text-3xl font-extrabold tracking-tight text-navy tabular-nums">
                        {formatSgd(snapshot.investableAssets)}
                      </dd>
                    </div>
                    <div className="border-t border-sage/80 pt-6">
                      <dt className="font-display text-base font-bold text-navy">
                        Still to find, estimated
                      </dt>
                      <dd className="mt-1 font-display text-3xl font-extrabold tracking-tight text-navy tabular-nums">
                        {(result.wealthGap ?? 0) < 1
                          ? "S$0"
                          : formatSgd(result.wealthGap ?? 0)}
                      </dd>
                      <dd className="mt-2 text-sm leading-relaxed text-slate">
                        {(result.wealthGap ?? 0) < 1
                          ? "Your existing assets already cover your estimated Freedom Number."
                          : "How much more you would need today to reach your number, before any future growth."}
                      </dd>
                    </div>
                  </dl>
                    {/* Compact primary CTA (mobile audit findings
                        1 + 7): directly under the headline numbers,
                        Full Freedom Score first. The navy end card
                        below stays as the repeat after the detail;
                        both use the same carry-forward handler. */}
                    <div className="mt-6 rounded-panel border border-sage bg-white/70 p-5 text-center sm:flex sm:items-center sm:justify-between sm:gap-6 sm:text-left">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
                          Next step
                        </p>
                        <p className="mt-1 font-display text-lg font-extrabold text-navy">
                          Score yourself
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-slate">
                          About 2 minutes · your figures carry over ·
                          no email asked.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleFullFreedomScoreClick}
                        className={buttonClasses({ variant: "primary", size: "lg", className: "mt-4 min-h-[52px] w-full whitespace-nowrap sm:mt-0 sm:w-auto sm:shrink-0" })}
                      >
                        Get your Full Freedom Score
                      </button>
                    </div>
                    {fullScoreNoteShown && (
                      <p className="mt-3 rounded-lg bg-sage/50 px-4 py-3 text-sm leading-relaxed text-navy">
                        We couldn&apos;t save your figures on this device,
                        so they won&apos;t carry forward —{" "}
                        <Link
                          href="/tools/freedom-calculator"
                          className="font-bold text-emerald-dark underline underline-offset-2 hover:text-navy"
                        >
                          open the Full Freedom Score
                        </Link>{" "}
                        and enter them there, or try again.
                      </p>
                    )}
                    {result.fiProgressRatio !== null && (
                      <div className="mt-8 sm:mt-10">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                        <svg
                          width="120"
                          height="120"
                          viewBox="0 0 120 120"
                          role="img"
                          aria-label={`FI progress ${progressPercent(
                            result.fiProgressRatio,
                          )}% of your Freedom Number`}
                          className="shrink-0"
                        >
                          <circle
                            cx="60"
                            cy="60"
                            r="48"
                            fill="none"
                            stroke={TOKENS.sage}
                            strokeWidth="12"
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r="48"
                            fill="none"
                            stroke={TOKENS.emerald}
                            strokeWidth="12"
                            strokeLinecap="round"
                            strokeDasharray={2 * Math.PI * 48}
                            strokeDashoffset={
                              2 *
                              Math.PI *
                              48 *
                              (1 -
                                Math.min(1, result.fiProgressRatio))
                            }
                            transform="rotate(-90 60 60)"
                          />
                          <text
                            x="60"
                            y="58"
                            textAnchor="middle"
                            fill={TOKENS.navy}
                            fontSize="24"
                            fontWeight="800"
                          >
                            {progressPercent(result.fiProgressRatio)}
                            %
                          </text>
                          {/* Ring-caption fix (redesign Phase 4, from
                              the Phase 3 live check): at 11px the caption
                              slightly overlapped the ring stroke. At 10px
                              and y=76 it clears the stroke with room. */}
                          <text
                            x="60"
                            y="76"
                            textAnchor="middle"
                            fill={TOKENS.slate}
                            fontSize="10"
                          >
                            of your number
                          </text>
                        </svg>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
                            Where you stand
                          </p>
                          <p className="mt-1 font-display text-3xl font-extrabold tracking-tight text-navy tabular-nums">
                            {freedomStatusLabel}
                          </p>
                          {fiStatus !== null && (
                            <p className="mt-2 text-sm leading-relaxed text-slate">
                              {fiStatus.reason}
                            </p>
                          )}
                        </div>
                      </div>
                      <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate sm:mt-6">
                        {keyInsightFor(result, snapshot)}
                      </p>
                      </div>
                    )}
                  </>
                )}

                {/* Group A insights: biggest controllable lever,
                    what-if sliders and ranked next actions, below
                    the verdict and above the detail disclosures.
                    Keyed on the snapshot so a recalculation resets
                    the sliders to the new base result. */}
                {result.freedomNumber !== null && (
                  <BasicResultInsightsA
                    key={JSON.stringify(snapshot)}
                    input={snapshot}
                    result={result}
                  />
                )}

                <Disclosure
                  title="Projection details"
                  detail={
                    // At 65 or older there is no projection to 65:
                    // the figure is current assets, labelled as such.
                    snapshot.age >= BASIC_FREEDOM_CHECK_RETIREMENT_AGE
                      ? result.projectedFreedom !== null &&
                        result.projectedFreedom.monthsToFreedom === 0
                        ? `Already covered · ${formatSgd(snapshot.investableAssets)} today`
                        : result.projectedFreedom !== null
                          ? `Around age ${Math.round(result.projectedFreedom.ageAtFreedom)} · ${formatSgd(snapshot.investableAssets)} today`
                          : `${formatSgd(snapshot.investableAssets)} today`
                      : result.projectedFreedom !== null
                        ? result.projectedFreedom.monthsToFreedom === 0
                          ? `Already covered · ${formatSgd(result.projectedWealthNominal)} at ${BASIC_FREEDOM_CHECK_RETIREMENT_AGE}, nominal`
                          : `Around age ${Math.round(result.projectedFreedom.ageAtFreedom)} (today's dollars) · ${formatSgd(result.projectedWealthNominal)} at ${BASIC_FREEDOM_CHECK_RETIREMENT_AGE}, nominal`
                        : `${formatSgd(result.projectedWealthNominal)} at ${BASIC_FREEDOM_CHECK_RETIREMENT_AGE}, nominal`
                  }
                  className="mt-12"
                >
                {result.freedomNumber !== null &&
                  result.fiProgressRatio !== null && (
                    <div className="mb-10">
                      <ResultsBar
                        label="How close you are"
                        ratio={
                          result.fiProgressRatio < 1
                            ? Math.min(result.fiProgressRatio, 0.99)
                            : 1
                        }
                        caption="of your estimated number"
                      />
                      {result.fiProgressRatio >= 1 && (
                        <p className="mt-2 text-sm leading-relaxed text-slate">
                          You have already passed your indicative Freedom
                          Number.
                        </p>
                      )}
                    </div>
                  )}
                <div>
                  {snapshot.age >= BASIC_FREEDOM_CHECK_RETIREMENT_AGE ? (
                    <>
                      <p className="font-display text-base font-bold text-navy">
                        Money you can invest today
                      </p>
                      <p className="mt-1 font-display text-3xl font-extrabold tracking-tight text-navy tabular-nums">
                        {formatSgd(snapshot.investableAssets)}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-slate">
                        You are already {snapshot.age}, so there is no
                        projection to age{" "}
                        {BASIC_FREEDOM_CHECK_RETIREMENT_AGE} to show — this
                        is your current figure, not a future projection.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-display text-base font-bold text-navy">
                        Your projected wealth at age{" "}
                        {BASIC_FREEDOM_CHECK_RETIREMENT_AGE}
                      </p>
                      <p className="mt-1 font-display text-3xl font-extrabold tracking-tight text-navy tabular-nums">
                        {formatSgd(result.projectedWealthNominal)}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-slate">
                        This projection is nominal — it shows the dollar
                        figure at age {BASIC_FREEDOM_CHECK_RETIREMENT_AGE},
                        not what those dollars will buy. At{" "}
                        {formatWithdrawalRate(snapshot.inflation)} inflation,
                        the same wealth would be worth about{" "}
                        {formatSgd(result.projectedWealthTodayDollars)} in
                        today&apos;s dollars. It assumes your monthly savings
                        surplus stays the same and your wealth grows at{" "}
                        {formatWithdrawalRate(snapshot.annualReturn)} a year,
                        compounded monthly — an illustration, not a forecast,
                        and not a guaranteed retirement date.
                      </p>
                    </>
                  )}
                </div>

                <div className="mt-10">
                  <p className="font-display text-base font-bold text-navy">
                    Age you could reach your number, estimated
                  </p>
                  {result.projectedFreedom !== null ? (
                    result.projectedFreedom.monthsToFreedom === 0 ? (
                      <p className="mt-2 text-base leading-relaxed text-slate">
                        Your existing assets already cover your estimated
                        Freedom Number on these figures.
                      </p>
                    ) : (
                      <>
                        <p className="mt-1 font-display text-3xl font-extrabold tracking-tight text-navy tabular-nums">
                          Around age{" "}
                          {Math.round(result.projectedFreedom.ageAtFreedom)}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-slate">
                          About{" "}
                          {Math.round(
                            result.projectedFreedom.monthsToFreedom / 12,
                          )}{" "}
                          {Math.round(
                            result.projectedFreedom.monthsToFreedom / 12,
                          ) === 1
                            ? "year"
                            : "years"}{" "}
                          from now, if your wealth grows at{" "}
                          {formatWithdrawalRate(snapshot.annualReturn)} a year
                          before inflation ({formatWithdrawalRate(snapshot.inflation)}{" "}
                          a year — this age is worked out in today&apos;s
                          dollars, so higher inflation pushes it later) and
                          you keep saving{" "}
                          {formatSgd(snapshot.monthlySavingsSurplus)} a month.
                          An illustration of one path at your assumed return
                          — not a guaranteed date.
                        </p>
                      </>
                    )
                  ) : (
                    <p className="mt-2 text-sm leading-relaxed text-slate">
                      The check cannot project an age for reaching your
                      Freedom Number on these figures — either the target is
                      not reached by age 100 at your assumed return, or your
                      Freedom Number could not be calculated. This is an
                      illustration, not a guaranteed date.
                    </p>
                  )}
                </div>

                <div className="mt-10">
                  <p className="font-display text-base font-bold text-navy">
                    Key assumptions
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate">
                    <li>
                      Withdrawal rate:{" "}
                      {formatWithdrawalRate(snapshot.withdrawalRate)}{" "}
                      {snapshot.withdrawalRate === 0.04
                        ? "— the 4% rule: "
                        : "— compare the 4% rule: "}
                      <a
                        href="https://www.financialplanningassociation.org/sites/default/files/2021-04/MAR04%20Determining%20Withdrawal%20Rates%20Using%20Historical%20Data.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
                      >
                        Bengen 1994
                      </a>{" "}
                      ·{" "}
                      <a
                        href="https://www.aaii.com/files/pdf/6794_retirement-savings-choosing-a-withdrawal-rate-that-is-sustainable.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
                      >
                        Trinity 1998
                      </a>{" "}
                      ·{" "}
                      <a
                        href="https://www.morningstar.com/content/cs-assets/v3/assets/blt9415ea4cc4157833/bltb73b87c5d0c70ead/The_State_of_Retirement_Income_2025.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
                      >
                        Morningstar 2025
                      </a>
                    </li>
                    <li>
                      Annual investment return:{" "}
                      {formatWithdrawalRate(snapshot.annualReturn)}{" "}
                      — your long-run assumption, not a forecast
                    </li>
                    <li>
                      Inflation: {formatWithdrawalRate(snapshot.inflation)}{" "}
                      — your long-run assumption; Singapore CPI history:{" "}
                      <a
                        href="https://www.singstat.gov.sg/find-data/explore-data-themes/economy-prices/consumer-price-index/latest-news-data"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
                      >
                        SingStat CPI
                      </a>
                    </li>
                    <li>
                      {snapshot.age >= BASIC_FREEDOM_CHECK_RETIREMENT_AGE
                        ? `Projection horizon: already age ${snapshot.age} — no projection to age ${BASIC_FREEDOM_CHECK_RETIREMENT_AGE}`
                        : `Projection horizon: age ${snapshot.age} to age ${BASIC_FREEDOM_CHECK_RETIREMENT_AGE} (${result.projectionYears} ${result.projectionYears === 1 ? "year" : "years"})`}
                    </li>
                  </ul>
                </div>
                </Disclosure>
              </div>

              {/* Share / save as a photo — only when there is a
                  Freedom Number to share. The image is drawn in the
                  browser with Canvas 2D and never leaves the device. */}
              {result.freedomNumber !== null && (
                <BasicFreedomCheckShare result={result} snapshot={snapshot} />
              )}

              <Disclosure
                title="How this check is worked out"
                detail="Method and limits — educational only, not advice"
              >
              <p className="mb-6 text-sm leading-relaxed text-slate">
                An estimate from the figures and assumptions above — for
                education, not a plan and not advice. Change any input or
                assumption and recalculate.
              </p>
              <MethodologyBox
                plain
                title="How this check is worked out"
                method={[
                  "Your annual lifestyle expenses are your desired monthly lifestyle expenses × 12.",
                  "Your indicative Freedom Number is your annual lifestyle expenses ÷ your withdrawal rate — the wealth the check uses as your target.",
                  "Your estimated wealth gap is your Freedom Number minus your existing investable assets — S$0 when your assets already cover it.",
                  "Your FI progress is your existing investable assets ÷ your Freedom Number. The bar caps at 100%; the figure itself is preserved uncapped.",
                  "Your projected wealth compounds your existing assets and your monthly savings surplus monthly at your assumed annual return, from now until age 65. The projection is nominal; the today's-dollars figure deflates it by your inflation assumption.",
                  "Your illustrative age to financial independence is found month by month in today's dollars: the check grows your assets and monthly surplus at your assumed return adjusted for inflation until the projected wealth first reaches your Freedom Number, capped at age 100. Higher inflation pushes the age later. It is one deterministic path, not a guaranteed date.",
                ]}
                limits={[
                  "It is a simplified introductory check, not the Freedom Score — it does not assess the five dimensions of financial freedom.",
                  "It does not model tax, market volatility, changing income or spending, or CPF. The projected wealth is one deterministic path at your assumed return — an illustration, not a forecast.",
                  "It is general education, not financial advice, and not a recommendation to buy or sell any product.",
                ]}
                methodologyHref="/freedom-score-methodology"
              />
              <p className="mt-4 text-sm leading-relaxed text-slate">
                A note on comparing tools: this check compounds monthly,
                projects wealth in nominal dollars to age 65, and works
                out the illustrative freedom age in today&apos;s dollars,
                while the Freedom Number planner projects year by
                year in today&apos;s dollars — so the same inputs can
                give different projected ages. That is the models
                differing, not a mistake.
              </p>
            </Disclosure>

              {/* Educational disclosure (redesign Phase 3, spec
                  Part 8): what the check measures — and what it does
                  not. Shown with the results, before the CTA card.
                  Copy reworded per decisions 1 and 10: "Basic
                  Freedom Score" throughout, never bare "Freedom
                  Score" for the free tool. It states plainly that
                  the check is primarily a portfolio-funded
                  retirement framework (expense-based Freedom Number
                  + withdrawal rate) and explains the passive-income
                  distinction, without implying the check assesses
                  passive-income sustainability — it does not. */}
              <Disclosure
                title="What this measures"
                detail="A portfolio-funded retirement framework"
              >
                <h3 className="sr-only">
                  What does the Basic Freedom Check measure?
                </h3>
                <p className="leading-relaxed text-slate">
                  The Basic Freedom Check provides an initial
                  assessment of your financial independence position
                  using our standard financial planning framework. It
                  is primarily a portfolio-funded retirement
                  framework: it estimates the wealth needed to fund
                  your lifestyle expenses from portfolio withdrawals,
                  using your expense-based Freedom Number and your
                  chosen withdrawal rate.
                </p>
                <p className="mt-3 leading-relaxed text-slate">
                  There are different ways to achieve financial
                  freedom. Some people rely primarily on investment
                  portfolio withdrawals, while others build recurring
                  passive income through dividends, interest, rental
                  income or a combination of income sources. Your
                  preferred lifestyle and funding strategy will
                  influence the financial independence plan that is
                  right for you.
                </p>
              </Disclosure>

              {/* Pathway (redesign Phase 4, spec Parts 9–12): shown
                  only once a Freedom Number exists — pathway discovery
                  comes AFTER the score result. The four cards are
                  educational descriptions, not choices; the choices
                  are the funding approach and lifestyle below. None
                  of this changes the score or any figure above. */}
              {result.freedomNumber !== null && (
                <>
                  <Disclosure
                    title="Choose your path"
                    detail="Pathways, funding and lifestyle — optional"
                  >
                  <div>
                    <h3 className="font-display text-xl font-extrabold text-navy">
                      What Does Financial Freedom Mean to You?
                    </h3>
                    <p className="mt-3 leading-relaxed text-slate">
                      There is more than one way to achieve financial
                      freedom. Choose the approach that best reflects the
                      life you want.
                    </p>
                    <div className="mt-6 grid gap-x-8 gap-y-8 sm:grid-cols-2">
                      {PATHWAYS.map((pathway) => (
                        <div
                          key={pathway.title}
                          className="border-t border-sage/80 pt-5"
                        >
                          <p className="font-display text-lg font-extrabold text-navy">
                            {pathway.title}
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-slate">
                            {pathway.description}
                          </p>
                          <p className="mt-3 text-sm leading-relaxed text-slate">
                            <span className="font-bold text-navy">
                              Focus:{" "}
                            </span>
                            {pathway.focus}
                          </p>
                        </div>
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-slate">
                      These are MyMoneyDecoder&apos;s educational
                      descriptions — not standardised classifications.
                      How you fund your lifestyle and the lifestyle you
                      want are two different choices, made below.
                    </p>
                  </div>

                  <div className="mt-12">
                    <h3 className="font-display text-xl font-extrabold text-navy">
                      How Do You Want to Fund Your Lifestyle?
                    </h3>
                    <p className="mt-3 leading-relaxed text-slate">
                      Pick the approach that feels closest — this is an
                      educational preference, not a calculation input,
                      and it does not change your Freedom Number or
                      any figure above.
                    </p>
                    <div
                      className="mt-6 grid gap-4 sm:grid-cols-2"
                      role="group"
                      aria-label="Funding approach"
                    >
                      {FUNDING_OPTIONS.map((option) => {
                        const selected = fundingApproach === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => {
                              // freedom_check_funding_selected fires on
                              // every selection (carrying the chosen
                              // approach); clearing fires nothing.
                              if (!selected) {
                                trackFreedomCheckFundingSelected({
                                  funding_approach: option.value,
                                });
                              }
                              setFundingApproach(
                                selected ? null : option.value,
                              );
                            }}
                            className={`rounded-card border px-5 py-4 text-left transition-colors ${
                              selected
                                ? "border-emerald bg-emerald/10 text-navy"
                                : "border-sage bg-white text-navy hover:border-navy"
                            }`}
                          >
                            <span className="font-display text-base font-bold">
                              {option.label}
                            </span>
                            <span className="mt-1 block text-sm font-normal leading-relaxed text-slate">
                              {option.description}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-12">
                    <h3 className="font-display text-xl font-extrabold text-navy">
                      What Lifestyle Do You Want Your Wealth to Support?
                    </h3>
                    <p className="mt-3 leading-relaxed text-slate">
                      Your lifestyle is a personal choice — it shapes the
                      freedom target that is right for you. Choosing one
                      here does not change your Freedom Number or
                      its projections.
                    </p>
                    <div
                      className="mt-6 grid gap-4 sm:grid-cols-3"
                      role="group"
                      aria-label="Desired lifestyle"
                    >
                      {LIFESTYLE_OPTIONS.map((option) => {
                        const selected = lifestyle === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => {
                              // freedom_check_lifestyle_selected fires
                              // on every selection (carrying the chosen
                              // lifestyle); clearing fires nothing.
                              if (!selected) {
                                trackFreedomCheckLifestyleSelected({
                                  lifestyle: option.value,
                                });
                              }
                              setLifestyle(selected ? null : option.value);
                            }}
                            className={`rounded-card border px-5 py-4 text-left transition-colors ${
                              selected
                                ? "border-emerald bg-emerald/10 text-navy"
                                : "border-sage bg-white text-navy hover:border-navy"
                            }`}
                          >
                            <span className="font-display text-base font-bold">
                              {option.label}
                            </span>
                            <span className="mt-1 block text-sm font-normal leading-relaxed text-slate">
                              {option.description}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  </Disclosure>

                  {/* Conversion hierarchy (2026-12-13): Step 2 is the
                      primary next action after a result; Step 3 is
                      secondary below. Previously Step 2 was an
                      outline button and Step 3 the big navy block,
                      asking for the largest commitment first. */}
                  <div className="mt-12 rounded-[28px] bg-navy px-6 py-10 text-center text-ivory sm:px-10 sm:py-12">
                    <p className="text-xs font-bold uppercase tracking-eyebrow text-gold">
                      Your number, scored
                    </p>
                    <h3 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ivory">
                      Score yourself
                    </h3>
                    <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ivory/80">
                      You have your number. Now one score from 0 to
                      100: how close you are, what is strong, what is
                      missing — and the one lever that moves it most.
                      About 2 minutes, your figures carry over, no
                      email asked.
                    </p>
                    <div className="mt-6">
                      <button
                        type="button"
                        onClick={handleFullFreedomScoreClick}
                        className={buttonClasses({ variant: "gold", size: "lg", className: "min-h-[52px] w-full whitespace-nowrap sm:w-auto" })}
                      >
                        Get your Full Freedom Score
                      </button>
                      <p className="mt-3 text-sm text-ivory/70">
                        Not now?{" "}
                        <Link
                          href="/articles"
                          className="inline-flex min-h-[44px] items-center font-semibold text-gold hover:text-ivory"
                        >
                          Read the articles →
                        </Link>
                      </p>
                    </div>
                    {fullScoreNoteShown && (
                      <p className="mx-auto mt-4 max-w-md rounded-lg bg-sage/50 px-4 py-3 text-sm leading-relaxed text-navy">
                        We couldn&apos;t save your figures on this device,
                        so they won&apos;t carry forward —{" "}
                        <Link
                          href="/tools/freedom-calculator"
                          className="font-bold text-gold underline underline-offset-2 hover:text-ivory"
                        >
                          open the Full Freedom Score
                        </Link>{" "}
                        and enter them there, or try again.
                      </p>
                    )}
                  </div>
                </>
              )}

              <div className="mt-8 rounded-card border border-sage bg-ivory px-6 py-8 text-center sm:px-10">
                <h3 className="font-display text-2xl font-extrabold tracking-tight text-navy">
                  Freedom Blueprint
                </h3>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate">
                  The Freedom Blueprint turns your number into an illustrative educational action plan: what to do first, and what
                  changes if life does. About 5–8 minutes, 8 short
                  steps. You can start here directly — your figures
                  above carry forward either way.
                </p>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate">
                  Your age, investable assets, monthly spending,
                  monthly surplus and assumptions carry forward,
                  along with any funding or lifestyle choice
                  above — so you don&apos;t re-enter them. Check
                  the surplus in your plan: it is what is left
                  over each month, not yet a savings plan.
                </p>
                <button
                  type="button"
                  onClick={handleBlueprintClick}
                  disabled={result.freedomNumber === null}
                  aria-describedby={
                    result.freedomNumber === null
                      ? "bfc-step3-unavailable"
                      : undefined
                  }
                  className={buttonClasses({ variant: "outline", size: "lg", className: "mt-6 disabled:cursor-not-allowed disabled:opacity-50" })}
                >
                  See my Freedom Blueprint
                </button>
                {result.freedomNumber === null && (
                  <p
                    id="bfc-step3-unavailable"
                    className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate"
                  >
                    Add a monthly amount above S$0 for &ldquo;Your
                    month, once work is optional&rdquo; and recalculate
                    first — without it there is no Freedom Number to
                    carry into your action plan.
                  </p>
                )}
                {blueprintNoteShown && (
                  <p className="mx-auto mt-4 max-w-md rounded-lg bg-white px-4 py-3 text-sm leading-relaxed text-navy">
                    We couldn&apos;t save your answers on this device,
                    so they won&apos;t carry forward — you can still
                    start your plan and enter them there.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

