/**
 * Client storage for the Blueprint questionnaire.
 *
 * First localStorage use in this repo (no existing key convention —
 * see PHASE2-MAPPING.md §3.3). Two namespaced keys:
 *
 * - `mmd-blueprint-carryforward-v1`: written once by the free
 *   calculator's "Continue to your Blueprint" offer, read once by
 *   the questionnaire on entry. The questionnaire owns the data
 *   after that and never re-reads the key.
 * - `mmd-blueprint-draft-v1`: the questionnaire draft, saved on
 *   every change so a refresh does not lose progress; cleared on
 *   submit for generation (Phase 3) and by the explicit "delete my
 *   draft" / "start fresh" controls.
 *
 * Everything here is defensive: storage may be unavailable (private
 * mode, disabled cookies) and payloads are untrusted input — a
 * corrupt or wrong-shaped payload reads as `null`, never a crash.
 * No financial data goes in URLs, logs, or analytics — only these
 * two browser-local keys.
 */

import { emptyQuestionnaireState } from "./mapping";
import {
  defaultPersonDraft,
  type PersonDraft,
  type QuestionnaireState,
} from "./types";

export const CARRYFORWARD_KEY = "mmd-blueprint-carryforward-v1";
export const DRAFT_KEY = "mmd-blueprint-draft-v1";

export function readStorage(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* Storage unavailable — nothing to remove. */
  }
}

/** Parse a stored JSON payload, or `null` when it is missing/corrupt/not an object. */
export function parseStoredJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed !== null && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v);
const isMoney = (v: unknown): boolean =>
  v === null || (typeof v === "number" && Number.isFinite(v));
const isAgeOrNull = isMoney;
const isFiniteNumber = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);
const isString = (v: unknown): v is string => typeof v === "string";
const oneOf =
  (allowed: readonly string[]) =>
  (v: unknown): boolean =>
    typeof v === "string" && allowed.includes(v);

const OWNERS = ["person-1", "person-2", "shared"] as const;
const LIQUIDITIES = ["liquid", "illiquid", "locked"] as const;
const RELIABILITIES = ["actual", "estimated", "future"] as const;

function sanitizePerson(raw: unknown): PersonDraft | null {
  if (!isRecord(raw)) return null;
  const moneyFields = [
    "employmentIncomeMonthly",
    "otherActiveIncomeMonthly",
    "businessIncomeMonthly",
    "cpfOa",
    "cpfSaRa",
    "cpfLifeEstimateMonthly",
    "partTimeIncomeMonthly",
    "businessAfterRetirementMonthly",
  ] as const;
  for (const field of moneyFields) {
    if (raw[field] !== undefined && !isMoney(raw[field])) return null;
  }
  for (const field of ["age", "targetFreedomAge", "longevityAge", "partTimeEndAge"] as const) {
    if (raw[field] !== undefined && !isAgeOrNull(raw[field])) return null;
  }
  if (
    raw.cpfLifeStartAge !== undefined &&
    raw.cpfLifeStartAge !== 65 &&
    raw.cpfLifeStartAge !== 70
  ) {
    return null;
  }
  if (
    raw.retirementMode !== undefined &&
    !oneOf(["full", "partial"])(raw.retirementMode)
  ) {
    return null;
  }
  // Merge over defaults so a draft saved before a field existed
  // still renders; unknown extra keys are dropped.
  const base = defaultPersonDraft();
  return {
    ...base,
    ...(raw as Partial<PersonDraft>),
    cpfLifeStartAge: raw.cpfLifeStartAge === 70 ? 70 : 65,
    retirementMode: raw.retirementMode === "partial" ? "partial" : "full",
  };
}

function rowsOk(
  raw: unknown,
  check: (row: Record<string, unknown>) => boolean,
): boolean {
  return Array.isArray(raw) && raw.every((row) => isRecord(row) && check(row));
}

/**
 * Shape-validate a stored questionnaire draft. The stored payload is
 * untrusted: checking only `version` and casting let a wrong-shaped
 * draft (persons not an array, expenses a string, …) crash the
 * render. Returns a complete, render-safe state — merged over a
 * fresh draft so missing newer fields get defaults and display-only
 * metadata that is malformed is dropped — or `null` when the core
 * shape is wrong, in which case the caller falls back to a fresh
 * draft.
 */
export function sanitizeQuestionnaireDraft(
  raw: unknown,
): QuestionnaireState | null {
  if (!isRecord(raw) || raw.version !== 1) return null;
  if (!oneOf(["individual", "household"])(raw.mode)) return null;
  if (typeof raw.consentGiven !== "boolean") return null;
  for (const field of [
    "country",
    "employmentStatus",
    "dependantsNote",
    "lifestyle",
    "educationCommitments",
    "relocationNote",
    "familyCommitments",
  ] as const) {
    if (raw[field] !== undefined && !isString(raw[field])) return null;
  }
  if (raw.dependants !== undefined && !isMoney(raw.dependants)) return null;
  if (!Array.isArray(raw.persons) || raw.persons.length !== 2) return null;
  const persons = raw.persons.map(sanitizePerson);
  if (persons.some((p) => p === null)) return null;

  if (
    !rowsOk(
      raw.assets,
      (r) =>
        isString(r.kind) &&
        isMoney(r.value) &&
        oneOf(OWNERS)(r.owner) &&
        oneOf(LIQUIDITIES)(r.liquidity),
    ) ||
    !rowsOk(
      raw.liabilities,
      (r) =>
        isString(r.kind) &&
        isMoney(r.balance) &&
        isMoney(r.annualRate) &&
        isMoney(r.monthlyRepayment) &&
        isMoney(r.remainingYears) &&
        oneOf(OWNERS)(r.owner),
    ) ||
    !rowsOk(
      raw.income,
      (r) =>
        isString(r.kind) &&
        isMoney(r.monthlyAmount) &&
        oneOf(RELIABILITIES)(r.reliability) &&
        oneOf(OWNERS)(r.owner),
    ) ||
    !rowsOk(
      raw.expenses,
      (r) => isString(r.id) && isMoney(r.essential) && isMoney(r.desired),
    ) ||
    !rowsOk(
      raw.lumpSums,
      (r) => isString(r.id) && isMoney(r.amount) && isAgeOrNull(r.atAge),
    ) ||
    !rowsOk(
      raw.futureIncomeChanges,
      (r) =>
        isString(r.id) &&
        isString(r.kind) &&
        isMoney(r.monthlyAmount) &&
        oneOf(RELIABILITIES)(r.reliability) &&
        isAgeOrNull(r.startAge) &&
        oneOf(OWNERS)(r.owner),
    )
  ) {
    return null;
  }
  for (const field of [
    "monthlySavings",
    "monthlyInvestment",
    "propertyProceedsAmount",
    "carriedCpfLump",
  ] as const) {
    if (raw[field] !== undefined && !isMoney(raw[field])) return null;
  }
  if (
    raw.propertyProceedsAtAge !== undefined &&
    !isAgeOrNull(raw.propertyProceedsAtAge)
  ) {
    return null;
  }
  if (
    raw.propertyProceedsInclude !== undefined &&
    typeof raw.propertyProceedsInclude !== "boolean"
  ) {
    return null;
  }
  for (const field of [
    "inflation",
    "returnBefore",
    "returnDuring",
    "withdrawalRate",
    "cpfGrowthRate",
  ] as const) {
    if (raw[field] !== undefined && !isFiniteNumber(raw[field])) return null;
  }
  if (
    raw.relocation !== undefined &&
    !oneOf(["stay", "move-singapore", "move-overseas"])(raw.relocation)
  ) {
    return null;
  }
  if (raw.downsizing !== undefined && !oneOf(["no", "yes"])(raw.downsizing)) {
    return null;
  }

  const fresh = emptyQuestionnaireState();
  const merged = {
    ...fresh,
    ...(raw as Partial<QuestionnaireState>),
    version: 1 as const,
    persons: persons as [PersonDraft, PersonDraft],
  };
  // Display-only metadata: keep only when well-shaped, else drop it
  // rather than discarding the whole draft.
  merged.carriedFields = Array.isArray(raw.carriedFields)
    ? raw.carriedFields.filter(isString)
    : [];
  merged.carrySource = oneOf([
    "freedom-calculator",
    "basic-freedom-check",
    "fire-planner",
  ])(raw.carrySource)
    ? (raw.carrySource as QuestionnaireState["carrySource"])
    : null;
  merged.fundingApproach = oneOf([
    "portfolio",
    "passive-income",
    "hybrid",
    "flexible-work",
  ])(raw.fundingApproach)
    ? (raw.fundingApproach as QuestionnaireState["fundingApproach"])
    : null;
  merged.freeResults =
    isRecord(raw.freeResults) &&
    isFiniteNumber(raw.freeResults.freedomScore) &&
    isMoney(raw.freeResults.freedomNumber) &&
    isAgeOrNull(raw.freeResults.projectedFreedomAge)
      ? (raw.freeResults as QuestionnaireState["freeResults"])
      : null;
  merged.basicFreeResults =
    isRecord(raw.basicFreeResults) &&
    isMoney(raw.basicFreeResults.freedomNumber) &&
    isAgeOrNull(raw.basicFreeResults.projectedFreedomAge) &&
    isMoney(raw.basicFreeResults.fiProgressRatio)
      ? (raw.basicFreeResults as QuestionnaireState["basicFreeResults"])
      : null;
  merged.carriedExpenseTotals =
    isRecord(raw.carriedExpenseTotals) &&
    isFiniteNumber(raw.carriedExpenseTotals.essential) &&
    isFiniteNumber(raw.carriedExpenseTotals.desired)
      ? (raw.carriedExpenseTotals as QuestionnaireState["carriedExpenseTotals"])
      : null;
  return merged;
}
