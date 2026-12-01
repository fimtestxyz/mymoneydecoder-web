/**
 * Carry-forward: free Freedom Score → Blueprint questionnaire.
 *
 * The free calculator writes one JSON payload to localStorage key
 * `mmd-blueprint-carryforward-v1` (see storage.ts). This module owns
 * both ends of that contract: `buildCarryForwardPayload` (called by
 * components/FreedomCalculator.tsx) and `applyCarryForward` (called
 * once by the questionnaire on entry). The payload carries RAW
 * monthly state only — never the free calculator's computed `results`
 * object, which is a different methodology — plus the free results
 * for display continuity only.
 *
 * Mapping rules (grounded in PHASE2-MAPPING.md §2; every lossy step
 * is named here, not hidden):
 *
 * - `investments` (one lump) → `stocks-etfs` as a whole. The lump is
 *   not split by invented proportions; the questionnaire shows a
 *   note inviting the user to split it across kinds.
 * - `cpf` (one lump) → NOT carried as amounts. The engine needs OA
 *   and SA/RA separately and the free calculator never splits them.
 *   The lump is kept as `carriedCpfLump` (display reference) and the
 *   OA/SA fields start empty and required.
 * - `otherLoans` → the `personal` liability row. The free calculator
 *   does not distinguish car vs personal loans; the row's kind can
 *   be switched to `car` in the questionnaire.
 * - `otherProperty` + `businessValue` + `otherAssets` → the single
 *   `other` asset row, summed. There is one `other` kind in the
 *   engine; the components are listed in the carried note.
 * - Free expense categories (11) → PRD categories (12) by name (see
 *   EXPENSE_CATEGORY_MAP). `helper-household` has no free-calculator
 *   counterpart and starts empty. Each carried category sets both
 *   essential and desired to the category amount (the free
 *   calculator's own convention: both default to current spending).
 *   When the free `desiredMonthly` / `essentialMonthly` totals differ
 *   from the category sum (the user edited the totals separately),
 *   the totals are kept as `carriedExpenseTotals` (display-only) —
 *   the category rows are what reach the engine.
 * - Liability terms (rate, repayment, tenure) were never collected:
 *   balances carry, terms start empty and are required when the
 *   liability exists.
 * - Income reliability was never collected: carried lines take the
 *   documented defaults — "actual" except other/uncertain income
 *   ("other-passive") which defaults to "estimated".
 * - `monthlyOtherActive` is carried as its own field and folded into
 *   employment income by the mapping (see mapping.ts).
 * - `annualInvestment` (a derived cash-flow surplus) is deliberately
 *   NOT carried into stated savings — stated savings must come from
 *   the user (see mapping spec §2.5).
 */

import { BLUEPRINT_EXPENSE_CATEGORIES } from "../../config/blueprint-assumptions";
import { parseStoredJson } from "./storage";
import type {
  IncomeRow,
  OwnerChoice,
  QuestionnaireState,
} from "./types";
import { defaultPersonDraft } from "./types";

export const CARRYFORWARD_VERSION = 1;

/** Raw free-calculator state + display-only results, as written by the free calculator. */
export interface CarryForwardPayload {
  version: 1;
  savedAt: string;
  source: "freedom-calculator";
  currentAge: number;
  targetFreedomAge: number;
  longevityAge: number;
  country: string;
  maritalStatus: string;
  dependants: number;
  employmentStatus: string;
  monthlyTakeHome: number;
  monthlyOtherActive: number;
  monthlyDividends: number;
  monthlyInterest: number;
  monthlyRental: number;
  monthlyBusiness: number;
  monthlyOtherPassive: number;
  expenseMode: "known" | "estimate";
  knownMonthly: number;
  categories: Record<string, number>;
  desiredMonthly: number;
  essentialMonthly: number;
  cash: number;
  investments: number;
  cpf: number;
  primaryResidence: number;
  investmentProperty: number;
  otherProperty: number;
  businessValue: number;
  otherAssets: number;
  mortgage: number;
  otherLoans: number;
  creditCardDebt: number;
  otherLiabilities: number;
  inflation: number;
  returnBefore: number;
  returnDuring: number;
  freeResults: {
    freedomScore: number;
    freedomNumber: number;
    projectedFreedomAge: number | null;
  };
}

/** Input to buildCarryForwardPayload: the free calculator's raw state plus its display results. */
export type FreeCalculatorCarryState = Omit<
  CarryForwardPayload,
  "version" | "savedAt" | "source"
>;

export function buildCarryForwardPayload(
  state: FreeCalculatorCarryState,
): CarryForwardPayload {
  return {
    version: CARRYFORWARD_VERSION,
    savedAt: new Date().toISOString(),
    source: "freedom-calculator",
    ...state,
  };
}

/** Validate an unknown parsed value as a carry-forward payload, or return null. */
export function parseCarryForward(raw: string | null): CarryForwardPayload | null {
  const parsed = parseStoredJson(raw);
  if (!parsed || typeof parsed !== "object") return null;
  const p = parsed as Partial<CarryForwardPayload>;
  if (p.version !== CARRYFORWARD_VERSION) return null;
  if (p.source !== "freedom-calculator") return null;
  if (typeof p.currentAge !== "number" || !Number.isFinite(p.currentAge)) {
    return null;
  }
  if (typeof p.targetFreedomAge !== "number" || !Number.isFinite(p.targetFreedomAge)) {
    return null;
  }
  return parsed as CarryForwardPayload;
}

/** Free-calculator expense category id → PRD Step 5 category id. */
export const EXPENSE_CATEGORY_MAP: Record<string, string> = {
  housing: "housing",
  utilities: "utilities",
  food: "groceries",
  transport: "transport",
  insurance: "insurance",
  childcare: "children-education",
  healthcare: "healthcare",
  travel: "travel",
  entertainment: "dining-entertainment",
  "family-support": "parents-support",
  other: "other",
  // No free-calculator counterpart for "helper-household": it starts empty.
};

function num(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/**
 * Apply a carry-forward payload to a fresh questionnaire state.
 * Returns the pre-filled state plus the set of field keys that were
 * carried (for the "carried forward from your Freedom Score" markers).
 * Fields the free calculator never collected stay exactly as they
 * were in the base state (empty).
 */
export function applyCarryForward(
  payload: CarryForwardPayload,
  base: QuestionnaireState,
): { state: QuestionnaireState; carried: Set<string> } {
  const carried = new Set<string>();
  const mark = (key: string): void => {
    carried.add(key);
  };

  const person1 = {
    ...defaultPersonDraft(),
    age: payload.currentAge,
    targetFreedomAge: payload.targetFreedomAge,
    longevityAge: payload.longevityAge,
    employmentIncomeMonthly: num(payload.monthlyTakeHome),
    otherActiveIncomeMonthly: num(payload.monthlyOtherActive),
    businessIncomeMonthly: num(payload.monthlyBusiness),
    cpfLifeStartAge: 65 as const,
  };
  mark("persons[0].age");
  mark("persons[0].targetFreedomAge");
  mark("persons[0].longevityAge");
  mark("persons[0].employmentIncomeMonthly");
  if (num(payload.monthlyOtherActive) > 0) {
    mark("persons[0].otherActiveIncomeMonthly");
  }
  if (num(payload.monthlyBusiness) > 0) {
    mark("persons[0].businessIncomeMonthly");
  }

  const income: IncomeRow[] = base.income.map((row) => {
    const owner: OwnerChoice = "person-1";
    switch (row.kind) {
      case "dividends":
        mark("income.dividends");
        return { ...row, owner, monthlyAmount: num(payload.monthlyDividends), reliability: "actual" as const };
      case "interest":
        mark("income.interest");
        return { ...row, owner, monthlyAmount: num(payload.monthlyInterest), reliability: "actual" as const };
      case "rental":
        mark("income.rental");
        return { ...row, owner, monthlyAmount: num(payload.monthlyRental), reliability: "actual" as const };
      case "other-passive":
        mark("income.other-passive");
        return { ...row, owner, monthlyAmount: num(payload.monthlyOtherPassive), reliability: "estimated" as const };
      default:
        return row;
    }
  });

  const expenses = BLUEPRINT_EXPENSE_CATEGORIES.map((category) => {
    const freeId = Object.keys(EXPENSE_CATEGORY_MAP).find(
      (key) => EXPENSE_CATEGORY_MAP[key] === category.id,
    );
    const amount =
      freeId !== undefined ? num(payload.categories?.[freeId]) : null;
    if (amount !== null) mark(`expenses.${category.id}`);
    return {
      id: category.id,
      essential: amount,
      desired: amount,
    };
  });
  const categorySum = expenses.reduce(
    (sum, row) => sum + (row.desired ?? 0),
    0,
  );
  const carriedExpenseTotals =
    num(payload.desiredMonthly) !== categorySum ||
    num(payload.essentialMonthly) !== categorySum
      ? {
          essential: num(payload.essentialMonthly),
          desired: num(payload.desiredMonthly),
        }
      : null;

  const assets = base.assets.map((row) => {
    switch (row.kind) {
      case "cash":
        mark("assets.cash");
        return { ...row, owner: "person-1" as OwnerChoice, value: num(payload.cash) };
      case "stocks-etfs":
        // Whole lump carried as stocks-etfs; the user can split it in Step 2.
        mark("assets.stocks-etfs");
        return { ...row, owner: "person-1" as OwnerChoice, value: num(payload.investments) };
      case "primary-residence":
        mark("assets.primary-residence");
        return { ...row, owner: "person-1" as OwnerChoice, value: num(payload.primaryResidence) };
      case "investment-property":
        mark("assets.investment-property");
        return { ...row, owner: "person-1" as OwnerChoice, value: num(payload.investmentProperty) };
      case "other": {
        const summed =
          num(payload.otherProperty) +
          num(payload.businessValue) +
          num(payload.otherAssets);
        if (summed > 0) mark("assets.other");
        return { ...row, owner: "person-1" as OwnerChoice, value: summed };
      }
      default:
        return row;
    }
  });

  const liabilities = base.liabilities.map((row) => {
    switch (row.kind) {
      case "mortgage":
        mark("liabilities.mortgage");
        return { ...row, owner: "person-1" as OwnerChoice, balance: num(payload.mortgage) };
      case "personal":
        mark("liabilities.personal");
        return { ...row, owner: "person-1" as OwnerChoice, balance: num(payload.otherLoans) };
      case "credit-card":
        mark("liabilities.credit-card");
        return { ...row, owner: "person-1" as OwnerChoice, balance: num(payload.creditCardDebt) };
      case "other":
        mark("liabilities.other");
        return { ...row, owner: "person-1" as OwnerChoice, balance: num(payload.otherLiabilities) };
      default:
        return row;
    }
  });

  const state: QuestionnaireState = {
    ...base,
    mode:
      payload.maritalStatus === "Married / partnered" ? "household" : "individual",
    country: payload.country || base.country,
    employmentStatus: payload.employmentStatus || base.employmentStatus,
    dependants: num(payload.dependants),
    persons: [person1, base.persons[1]],
    income,
    expenses,
    assets,
    liabilities,
    inflation: num(payload.inflation, base.inflation),
    returnBefore: num(payload.returnBefore, base.returnBefore),
    returnDuring: num(payload.returnDuring, base.returnDuring),
    freeResults: payload.freeResults ?? null,
    carriedExpenseTotals,
    // The CPF lump cannot be split without the user: kept as a
    // reference only; OA/SA fields stay empty and required.
    carriedCpfLump: num(payload.cpf) > 0 ? num(payload.cpf) : null,
    carriedFields: [],
  };
  mark("country");
  mark("dependants");
  mark("assumptions.inflation");
  mark("assumptions.returnBefore");
  mark("assumptions.returnDuring");
  if (state.carriedCpfLump !== null) mark("persons[0].cpf");
  if (state.mode === "household") mark("mode");

  return { state: { ...state, carriedFields: [...carried] }, carried };
}
