/**
 * Carry-forward: free calculators → Blueprint questionnaire.
 *
 * A free calculator writes one JSON payload to localStorage key
 * `mmd-blueprint-carryforward-v1` (see storage.ts). This module owns
 * both ends of that contract: the builders (called by
 * components/FreedomCalculator.tsx and
 * components/BasicFreedomCheck.tsx) and `applyCarryForward` (called
 * once by the questionnaire on entry). Payloads carry RAW monthly
 * state only — never a computed `results` object, which is a
 * different methodology — plus the free results for display
 * continuity only.
 *
 * Two sources share the key, as a discriminated union on `source`
 * (Free Basic Freedom Score redesign Phase 4, decision 8):
 *
 * - `"freedom-calculator"` — the full five-dimension Freedom Score.
 *   The original contract, unchanged: every field below is required
 *   and the mapping rules (grounded in PHASE2-MAPPING.md §2; every
 *   lossy step is named here, not hidden) still apply:
 *   - `investments` (one lump) → `stocks-etfs` as a whole. The lump
 *     is not split by invented proportions; the questionnaire shows a
 *     note inviting the user to split it across kinds.
 *   - `cpf` (one lump) → NOT carried as amounts. The engine needs OA
 *     and SA/RA separately and the free calculator never splits them.
 *     The lump is kept as `carriedCpfLump` (display reference) and
 *     the OA/SA fields start empty and required.
 *   - `otherLoans` → the `personal` liability row. The free
 *     calculator does not distinguish car vs personal loans; the
 *     row's kind can be switched to `car` in the questionnaire.
 *   - `otherProperty` + `businessValue` + `otherAssets` → the single
 *     `other` asset row, summed. There is one `other` kind in the
 *     engine; the components are listed in the carried note.
 *   - Free expense categories (11) → PRD categories (12) by name
 *     (see EXPENSE_CATEGORY_MAP). `helper-household` has no
 *     free-calculator counterpart and starts empty. Each carried
 *     category sets both essential and desired to the category
 *     amount (the free calculator's own convention: both default to
 *     current spending). When the free `desiredMonthly` /
 *     `essentialMonthly` totals differ from the category sum (the
 *     user edited the totals separately), the totals are kept as
 *     `carriedExpenseTotals` (display-only) — the category rows are
 *     what reach the engine.
 *   - Liability terms (rate, repayment, tenure) were never
 *     collected: balances carry, terms start empty and are required
 *     when the liability exists.
 *   - Income reliability was never collected: carried lines take the
 *     documented defaults — "actual" except other/uncertain income
 *     ("other-passive") which defaults to "estimated".
 *   - `monthlyOtherActive` is carried as its own field and folded
 *     into employment income by the mapping (see mapping.ts).
 *   - `annualInvestment` (a derived cash-flow surplus) is
 *     deliberately NOT carried into stated savings — stated savings
 *     must come from the user (see mapping spec §2.5).
 *
 * - `"basic-freedom-check"` — the Free Basic Freedom Score (the
 *   homepage check: four inputs, three assumptions). It knows far
 *   less than the full calculator, so its payload is sparse and its
 *   apply path only touches what the check actually collected:
 *   - `currentAge` → `persons[0].age`.
 *   - `investableAssets` (one lump) → `stocks-etfs` as a whole, same
 *     no-invented-split rule and the same split note as above.
 *   - `withdrawalRate` → `withdrawalRate`; `annualReturn` →
 *     `returnBefore` only — the check has one return assumption and
 *     the questionnaire's `returnDuring` keeps its default for the
 *     user to confirm in Step 8; `inflation` → `inflation`.
 *   - `monthlySurplus` IS carried (PR B, reversing the earlier
 *     rule), labelled as carried surplus to check in Step 6 —
 *     never presented as a stated savings plan.
 *   - `monthlyRetirementExpenses` (one total) is NOT carried as
 *     expense category rows — no category split exists, so none is
 *     invented — and NOT as `carriedExpenseTotals` either: that
 *     note's wording describes the free calculator's separately
 *     edited totals. The figure is preserved only inside
 *     `basicFreeResults.freedomNumber`, which is derived from it.
 *   - `fundingApproach` / `lifestyle` (optional pathway selections)
 *     → the display-only state fields of the same names.
 *   - `basicFreeResults` → display-only continuity (Freedom Number,
 *     projected freedom age, FI-progress ratio). The check produces
 *     no 0–100 score (redesign decision 2), so there is no score
 *     here — unlike the full calculator's `freeResults`.
 */

import { BLUEPRINT_EXPENSE_CATEGORIES } from "../../config/blueprint-assumptions";
import { parseStoredJson } from "./storage";
import type {
  FundingApproach,
  IncomeRow,
  OwnerChoice,
  QuestionnaireState,
} from "./types";
import { defaultPersonDraft } from "./types";
import type { BlueprintDraftV1 } from "../freedom-blueprint-plan";

export const CARRYFORWARD_VERSION = 1;

/** Which free tool wrote the payload. */
export type CarryForwardSource =
  | "freedom-calculator"
  | "basic-freedom-check"
  | "fire-planner";

/** CPF provenance (PR B): a quick total is not a split. */
export type CpfSplitProvenance =
  | "split-entered"
  | "split-partial"
  | "quick-total-only"
  | "not-entered";

/** Raw free-calculator state + display-only results, as written by the free calculator. */
export interface FreedomCalculatorCarryForwardPayload {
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
  monthlyTakeHome: number | null;
  monthlyOtherActive: number | null;
  monthlyDividends: number | null;
  monthlyInterest: number | null;
  monthlyRental: number | null;
  monthlyBusiness: number | null;
  monthlyOtherPassive: number | null;
  expenseMode: "known" | "estimate";
  knownMonthly: number | null;
  categories: Record<string, number | null>;
  desiredMonthly: number | null;
  essentialMonthly: number | null;
  cash: number | null;
  investments: number | null;
  cpf: number | null;
  primaryResidence: number | null;
  investmentProperty: number | null;
  otherProperty: number | null;
  businessValue: number | null;
  otherAssets: number | null;
  mortgage: number | null;
  otherLoans: number | null;
  creditCardDebt: number | null;
  otherLiabilities: number | null;
  inflation: number;
  returnBefore: number;
  returnDuring: number;
  /** Optional richer fields (conversion PR 1, 2026-12-22). Older
   * payloads omit them; the draft adapter treats absence as
   * "not collected", never as zero-entered. */
  cpfOa?: number | null;
  cpfSa?: number | null;
  cpfRa?: number | null;
  cpfMa?: number | null;
  spouseMonthlyIncome?: number | null;
  monthlyContribution?: number | null;
  monthlyDebtPayments?: number | null;
  withdrawalRate?: number;
  /** CPF split provenance — "quick-total-only" means the split
   *  was NOT entered and must not be claimed as known. */
  cpfSplitProvenance?: CpfSplitProvenance;
  /** Monthly surplus carried BFC → Score → Blueprint (PR B),
   *  when no stated contribution was entered. Null = unknown. */
  monthlySurplus?: number | null;
  /** Example/demo figures — labelled, carried only after the
   *  reader confirms they are not their own figures. */
  demoFigures?: boolean;
  /** Which profile fields the reader actually touched. Absent on
   *  older payloads = treat as entered (back-compat). When present
   *  and false, the value is an untouched default and must not
   *  carry as a fact (married / 2 dependants / full-time). */
  profileEntered?: {
    maritalStatus?: boolean;
    dependants?: boolean;
    employmentStatus?: boolean;
  };
  /** The score was provisional (inputs missing) when carried. */
  provisional?: boolean;
  unallocatedAssets?: number | null;
  freeResults: {
    freedomScore: number;
    /** Null when not calculable — never coerced to S$0. */
    freedomNumber: number | null;
    projectedFreedomAge: number | null;
  };
  /** Pathway selections — the full calculator does not collect them. */
  fundingApproach?: FundingApproach;
  lifestyle?: string;
}

/**
 * Raw Basic Freedom Check state + display-only results, as written by
 * the homepage check. Sparse by design: the check only ever asks for
 * four inputs and three assumptions, so everything it never collected
 * is absent rather than zero-filled — a zero would read as "entered
 * as zero" in the questionnaire, which uses null for "not entered".
 */
export interface BasicFreedomCheckCarryForwardPayload {
  version: 1;
  savedAt: string;
  source: "basic-freedom-check";
  currentAge: number;
  investableAssets: number;
  monthlyRetirementExpenses: number;
  withdrawalRate: number;
  annualReturn: number;
  inflation: number;
  /** Monthly surplus (PR B) — carries to stated savings,
   *  labelled as carried surplus to check. Null = not entered. */
  monthlySurplus?: number | null;
  /** Optional pathway selections (spec Parts 10–11). */
  fundingApproach?: FundingApproach;
  lifestyle?: string;
  /** Display-only continuity — no 0–100 score exists for this tool. */
  basicFreeResults: {
    freedomNumber: number | null;
    projectedFreedomAge: number | null;
    fiProgressRatio: number | null;
  };
}

/**
 * FIRE planner (side calculator) payload — sparse like the BFC:
 * age, target age, investable assets excluding CPF, monthly
 * spending, monthly contribution (annual investment / 12) and
 * assumptions. Provenance is explicit; untouched starting-example
 * figures are flagged, never passed off as personal.
 */
export interface FirePlannerCarryForwardPayload {
  version: 1;
  savedAt: string;
  source: "fire-planner";
  currentAge: number;
  targetFreedomAge: number;
  /** Investable assets excluding CPF and home. */
  investableAssets: number;
  monthlySpending: number;
  monthlyContribution: number | null;
  withdrawalRate: number;
  annualReturn: number;
  inflation: number;
  exampleDefaults?: boolean;
}

/** Either free tool's payload, discriminated by `source`. */
export type CarryForwardPayload =
  | FreedomCalculatorCarryForwardPayload
  | BasicFreedomCheckCarryForwardPayload
  | FirePlannerCarryForwardPayload;

export type FirePlannerCarryState = Omit<
  FirePlannerCarryForwardPayload,
  "version" | "savedAt" | "source"
>;

export function buildFirePlannerCarryForwardPayload(
  state: FirePlannerCarryState,
): FirePlannerCarryForwardPayload {
  return {
    version: CARRYFORWARD_VERSION,
    savedAt: new Date().toISOString(),
    source: "fire-planner",
    ...state,
  };
}

/** Input to buildCarryForwardPayload: the free calculator's raw state plus its display results. */
export type FreeCalculatorCarryState = Omit<
  FreedomCalculatorCarryForwardPayload,
  "version" | "savedAt" | "source"
>;

/** Input to buildBasicFreedomCheckCarryForwardPayload: the check's snapshot plus its pathway selections. */
export type BasicFreedomCheckCarryState = Omit<
  BasicFreedomCheckCarryForwardPayload,
  "version" | "savedAt" | "source"
>;

export function buildCarryForwardPayload(
  state: FreeCalculatorCarryState,
): FreedomCalculatorCarryForwardPayload {
  return {
    version: CARRYFORWARD_VERSION,
    savedAt: new Date().toISOString(),
    source: "freedom-calculator",
    ...state,
  };
}

export function buildBasicFreedomCheckCarryForwardPayload(
  state: BasicFreedomCheckCarryState,
): BasicFreedomCheckCarryForwardPayload {
  return {
    version: CARRYFORWARD_VERSION,
    savedAt: new Date().toISOString(),
    source: "basic-freedom-check",
    ...state,
  };
}

const FUNDING_APPROACHES: FundingApproach[] = [
  "portfolio",
  "passive-income",
  "hybrid",
  "flexible-work",
];

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/** Carry payloads are written on a CTA click for immediate
 *  navigation. Anything older than this is stale and must not
 *  prefill a later visit (P1). */
export const CARRYFORWARD_MAX_AGE_MS = 24 * 60 * 60 * 1000;

function savedAtFresh(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const t = Date.parse(value);
  if (!Number.isFinite(t)) return false;
  const now = Date.now();
  // Small clock-skew allowance; far-future stamps are corrupt.
  return t <= now + 5 * 60 * 1000 && now - t <= CARRYFORWARD_MAX_AGE_MS;
}

const nullableFinite = (v: unknown): boolean =>
  v === null || v === undefined || isFiniteNumber(v);

/** Validate an unknown parsed value as a carry-forward payload, or return null. */
export function parseCarryForward(raw: string | null): CarryForwardPayload | null {
  const parsed = parseStoredJson(raw);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const p = parsed as Partial<CarryForwardPayload>;
  if (p.version !== CARRYFORWARD_VERSION) return null;
  if (!savedAtFresh((p as { savedAt?: unknown }).savedAt)) return null;
  if (p.source === "freedom-calculator") {
    const fc = p as Partial<FreedomCalculatorCarryForwardPayload>;
    if (!isFiniteNumber(fc.currentAge) || !isFiniteNumber(fc.targetFreedomAge) ||
        !isFiniteNumber(fc.longevityAge) || !isFiniteNumber(fc.dependants)) return null;
    if (typeof fc.country !== "string" || typeof fc.maritalStatus !== "string" ||
        typeof fc.employmentStatus !== "string") return null;
    if (fc.expenseMode !== "known" && fc.expenseMode !== "estimate") return null;
    const moneyFields = [
      "monthlyTakeHome","monthlyOtherActive","monthlyDividends","monthlyInterest",
      "monthlyRental","monthlyBusiness","monthlyOtherPassive","knownMonthly",
      "desiredMonthly","essentialMonthly","cash","investments","cpf",
      "primaryResidence","investmentProperty","otherProperty","businessValue",
      "otherAssets","mortgage","otherLoans","creditCardDebt","otherLiabilities",
      "cpfOa","cpfSa","cpfRa","cpfMa","spouseMonthlyIncome","monthlyContribution",
      "monthlyDebtPayments","monthlySurplus","unallocatedAssets",
    ] as const;
    for (const f of moneyFields) if (!nullableFinite(fc[f])) return null;
    if (!isFiniteNumber(fc.inflation) || !isFiniteNumber(fc.returnBefore) ||
        !isFiniteNumber(fc.returnDuring)) return null;
    if (fc.withdrawalRate !== undefined && !isFiniteNumber(fc.withdrawalRate)) return null;
    if (!fc.categories || typeof fc.categories !== "object" ||
        Array.isArray(fc.categories)) return null;
    for (const v of Object.values(fc.categories)) if (!nullableFinite(v)) return null;
    if (fc.cpfSplitProvenance !== undefined &&
        !["split-entered","split-partial","quick-total-only","not-entered"]
          .includes(fc.cpfSplitProvenance)) return null;
    if (fc.demoFigures !== undefined && typeof fc.demoFigures !== "boolean") return null;
    if (fc.provisional !== undefined && typeof fc.provisional !== "boolean") return null;
    if (fc.profileEntered !== undefined) {
      if (!fc.profileEntered || typeof fc.profileEntered !== "object" ||
          Array.isArray(fc.profileEntered)) return null;
      for (const v of Object.values(fc.profileEntered))
        if (v !== undefined && typeof v !== "boolean") return null;
    }
    if (fc.fundingApproach !== undefined &&
        !FUNDING_APPROACHES.includes(fc.fundingApproach)) return null;
    if (fc.lifestyle !== undefined && typeof fc.lifestyle !== "string") return null;
    const fr = fc.freeResults;
    if (!fr || typeof fr !== "object" || !isFiniteNumber(fr.freedomScore) ||
        !(fr.freedomNumber === null || isFiniteNumber(fr.freedomNumber)) ||
        !(fr.projectedFreedomAge === null || isFiniteNumber(fr.projectedFreedomAge)))
      return null;
    return parsed as FreedomCalculatorCarryForwardPayload;
  }
  if (p.source === "basic-freedom-check") {
    const bfc = p as Partial<BasicFreedomCheckCarryForwardPayload>;
    if (!isFiniteNumber(bfc.currentAge)) return null;
    if (!isFiniteNumber(bfc.investableAssets)) return null;
    if (!isFiniteNumber(bfc.monthlyRetirementExpenses)) return null;
    if (!isFiniteNumber(bfc.withdrawalRate)) return null;
    if (!isFiniteNumber(bfc.annualReturn)) return null;
    if (!isFiniteNumber(bfc.inflation)) return null;
    if (
      bfc.fundingApproach !== undefined &&
      !FUNDING_APPROACHES.includes(bfc.fundingApproach)
    ) {
      return null;
    }
    if (bfc.lifestyle !== undefined && typeof bfc.lifestyle !== "string") {
      return null;
    }
    const results = bfc.basicFreeResults;
    if (!results || typeof results !== "object") return null;
    const r = results as Partial<
      BasicFreedomCheckCarryForwardPayload["basicFreeResults"]
    >;
    const nullableNumber = (v: unknown): boolean =>
      v === null || isFiniteNumber(v);
    if (
      !nullableNumber(r.freedomNumber) ||
      !nullableNumber(r.projectedFreedomAge) ||
      !nullableNumber(r.fiProgressRatio)
    ) {
      return null;
    }
    if (
      bfc.monthlySurplus !== undefined &&
      bfc.monthlySurplus !== null &&
      !isFiniteNumber(bfc.monthlySurplus)
    ) {
      return null;
    }
    return parsed as BasicFreedomCheckCarryForwardPayload;
  }
  if (p.source === "fire-planner") {
    const fire = p as Partial<FirePlannerCarryForwardPayload>;
    if (!isFiniteNumber(fire.currentAge)) return null;
    if (!isFiniteNumber(fire.targetFreedomAge)) return null;
    if (!isFiniteNumber(fire.investableAssets)) return null;
    if (!isFiniteNumber(fire.monthlySpending)) return null;
    if (
      fire.monthlyContribution !== null &&
      !isFiniteNumber(fire.monthlyContribution)
    ) {
      return null;
    }
    if (!isFiniteNumber(fire.withdrawalRate)) return null;
    if (!isFiniteNumber(fire.annualReturn)) return null;
    if (!isFiniteNumber(fire.inflation)) return null;
    if (fire.exampleDefaults !== undefined &&
        typeof fire.exampleDefaults !== "boolean") return null;
    return parsed as FirePlannerCarryForwardPayload;
  }
  return null;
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
  if (payload.source === "basic-freedom-check") {
    return applyBasicFreedomCheckCarryForward(payload, base);
  }
  if (payload.source === "fire-planner") {
    return applyFirePlannerCarryForward(payload, base);
  }
  return applyFreedomCalculatorCarryForward(payload, base);
}

function applyFreedomCalculatorCarryForward(
  payload: FreedomCalculatorCarryForwardPayload,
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
    const rawAmount =
      freeId !== undefined ? payload.categories?.[freeId] : null;
    // Null-preserving: a blank category stays blank, never S$0.
    const amount =
      rawAmount === null || rawAmount === undefined
        ? null
        : num(rawAmount);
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
    carrySource: "freedom-calculator",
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

/**
 * Apply a Basic Freedom Check payload to a fresh questionnaire state.
 * Only what the check collected is touched: age, the investable-assets
 * lump, the three assumptions, the optional pathway selections, and
 * the display-only results. Everything else stays exactly as it was
 * in the base state (empty) — in particular the income rows, the
 * expense categories, the CPF fields and the savings fields, which
 * the check never asked for.
 */
function applyBasicFreedomCheckCarryForward(
  payload: BasicFreedomCheckCarryForwardPayload,
  base: QuestionnaireState,
): { state: QuestionnaireState; carried: Set<string> } {
  const carried = new Set<string>();
  const mark = (key: string): void => {
    carried.add(key);
  };

  const person1 = {
    ...defaultPersonDraft(),
    age: payload.currentAge,
    cpfLifeStartAge: 65 as const,
  };
  mark("persons[0].age");

  const assets = base.assets.map((row) => {
    if (row.kind === "stocks-etfs") {
      // Whole lump carried as stocks-etfs; the user can split it in Step 2.
      mark("assets.stocks-etfs");
      return {
        ...row,
        owner: "person-1" as OwnerChoice,
        value: num(payload.investableAssets),
      };
    }
    return row;
  });

  const state: QuestionnaireState = {
    ...base,
    persons: [person1, base.persons[1]],
    assets,
    inflation: num(payload.inflation, base.inflation),
    returnBefore: num(payload.annualReturn, base.returnBefore),
    withdrawalRate: num(payload.withdrawalRate, base.withdrawalRate),
    lifestyle: payload.lifestyle ?? base.lifestyle,
    fundingApproach: payload.fundingApproach ?? null,
    basicFreeResults: payload.basicFreeResults,
    carrySource: "basic-freedom-check",
    carriedFields: [],
  };
  mark("assumptions.inflation");
  mark("assumptions.returnBefore");
  mark("assumptions.withdrawalRate");
  if (payload.lifestyle !== undefined) mark("lifestyle");
  if (payload.fundingApproach !== undefined) mark("fundingApproach");

  return { state: { ...state, carriedFields: [...carried] }, carried };
}

/* ------------------------------------------------------------------ */
/* Draft adapter (conversion PR 1, 2026-12-22)                         */
/*                                                                     */
/* The live questionnaire state is BlueprintDraftV1                     */
/* (lib/freedom-blueprint-plan.ts), not the older QuestionnaireState    */
/* above. This adapter is what BlueprintQuestionnaire actually calls   */
/* on entry, so the Full Freedom Score CTA promise — "your answers     */
/* carry forward, check them, don't re-enter them" — is true in        */
/* practice, not only for age + investments.                           */
/*                                                                     */
/* No invented splits: take-home income lands in the gross-income      */
/* field and expense totals land as a core/discretionary split only    */
/* from the essential/desired totals the score itself collected;       */
/* both are labelled "check" in the carried banner. A CPF lump with   */
/* no OA/SA/MA split is NOT split by proportion — it is named in the   */
/* banner notes for the reader to split in Step 2. Blank/absent stays  */
/* absent; nothing here writes a computed result into the draft.       */
/* ------------------------------------------------------------------ */

export interface DraftCarryForwardResult {
  draft: BlueprintDraftV1;
  /** Plain-language labels of what carried, for the entry banner. */
  carriedLabels: string[];
  /** Check/split notes the reader should act on (local display only). */
  carriedNotes: string[];
  source: "basic_check" | "full_score" | "fire_planner";
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const money = (v: unknown) => Math.max(0, Math.round(num(v)));
/** Carry payloads store rates as fractions (0.05); the Blueprint
 *  draft stores percents (5.0). Convert, never clamp a fraction
 *  up to the percent floor. */
const pct = (v: unknown, fallbackPercent: number) => {
  const n = num(v, NaN);
  if (!Number.isFinite(n)) return fallbackPercent;
  return n <= 1 ? n * 100 : n;
};

/** Convert + clamp an assumption, noting any adjustment instead
 *  of silently changing the reader's figure (P1). */
function carryAssumption(
  notes: string[], name: string, raw: unknown,
  fallbackPercent: number, lo: number, hi: number,
): number {
  const converted = pct(raw, fallbackPercent);
  const clamped = clamp(converted, lo, hi);
  if (clamped !== converted) {
    notes.push(
      `Check list — your ${name} assumption (${converted.toFixed(2)}%) was adjusted to ${clamped}% for the Blueprint range (${lo}–${hi}%). Check it in Step 8.`,
    );
  }
  return clamped;
}

function countryCode(country: unknown): BlueprintDraftV1["profile"]["country"] {
  const c = typeof country === "string" ? country.trim().toLowerCase() : "";
  if (c === "singapore" || c === "sg") return "SG";
  if (c === "malaysia" || c === "my") return "MY";
  if (c === "australia" || c === "au") return "AU";
  if (c === "united kingdom" || c === "uk") return "UK";
  if (c === "united states" || c === "us" || c === "usa") return "US";
  return "OTHER";
}

function employmentCode(
  status: unknown,
): BlueprintDraftV1["profile"]["employmentStatus"] {
  const s = typeof status === "string" ? status.trim().toLowerCase() : "";
  if (s.includes("semi")) return "semi_retired";
  if (s.includes("part")) return "part_time";
  if (s.includes("self")) return "self_employed";
  if (s.includes("not working") || s.includes("unemployed") || s.includes("retired"))
    return "not_working";
  if (s.includes("full") || s.includes("employed")) return "full_time";
  return null;
}

/** Apply a carry-forward payload to a fresh BlueprintDraftV1. */
export function applyCarryForwardToDraft(
  payload: CarryForwardPayload,
  base: BlueprintDraftV1,
): DraftCarryForwardResult {
  const draft: BlueprintDraftV1 = structuredClone(base);
  const labels: string[] = [];
  const notes: string[] = [];
  const label = (text: string) => labels.push(text);

  if (payload.source === "basic-freedom-check") {
    draft.sourceHydratedFrom = "basic_check";
    draft.profile.age = Math.round(payload.currentAge);
    label("your age");
    draft.assets.investmentsAndSRS = money(payload.investableAssets);
    label("investable assets (check the split in Step 2)");
    if (payload.monthlyRetirementExpenses > 0) {
      draft.expenses.monthlyCoreExpenses = money(
        payload.monthlyRetirementExpenses,
      );
      draft.retirement.retirementMonthlySpend = money(
        payload.monthlyRetirementExpenses,
      );
      label("monthly spending (check the split in Step 5)");
    }
    if (payload.monthlySurplus !== undefined && payload.monthlySurplus !== null) {
      draft.savings.monthlySavingsInvestment = money(payload.monthlySurplus);
      label("monthly surplus (check it in Step 6 — it is what is left over, not yet a savings plan)");
    }
    draft.assumptions.expectedAnnualReturn = carryAssumption(notes, "return", payload.annualReturn, 5, 2, 10);
    draft.assumptions.inflationRate = carryAssumption(notes, "inflation", payload.inflation, 2.5, 1, 6);
    draft.assumptions.safeWithdrawalRate = carryAssumption(notes, "withdrawal rate", payload.withdrawalRate, 4, 2.5, 5);
    label("your assumptions");
    notes.push(
      "Check list: split your investable assets in Step 2, check your spending split in Step 5, and add CPF in Step 2 — the homepage check did not collect it.",
    );
    return { draft, carriedLabels: labels, carriedNotes: notes, source: "basic_check" };
  }

  if (payload.source === "fire-planner") {
    draft.sourceHydratedFrom = "fire_planner";
    draft.profile.age = Math.round(payload.currentAge);
    label("your age");
    draft.retirement.targetFreedomAge =
      payload.targetFreedomAge > payload.currentAge
        ? Math.round(payload.targetFreedomAge)
        : null;
    if (draft.retirement.targetFreedomAge !== null) label("target freedom age");
    draft.assets.investmentsAndSRS = money(payload.investableAssets);
    label("investable assets excluding CPF (check the split in Step 2)");
    if (payload.monthlySpending > 0) {
      draft.expenses.monthlyCoreExpenses = money(payload.monthlySpending);
      draft.retirement.retirementMonthlySpend = money(payload.monthlySpending);
      label("monthly spending (check the split in Step 5)");
    }
    if (payload.monthlyContribution !== null) {
      draft.savings.monthlySavingsInvestment = money(payload.monthlyContribution);
      label("monthly contribution (check it in Step 6)");
    }
    draft.assumptions.expectedAnnualReturn = carryAssumption(notes, "return", payload.annualReturn, 5, 2, 10);
    draft.assumptions.inflationRate = carryAssumption(notes, "inflation", payload.inflation, 2.5, 1, 6);
    draft.assumptions.safeWithdrawalRate = carryAssumption(notes, "withdrawal rate", payload.withdrawalRate, 4, 2.5, 5);
    label("your assumptions");
    if (payload.exampleDefaults) {
      notes.push(
        "These are the FIRE planner's starting example figures, not figures you entered — change every one to your own before you rely on this plan.",
      );
    }
    notes.push(
      "Check list: add CPF in Step 2 — the FIRE planner does not include CPF — and check your spending split in Step 5.",
    );
    return { draft, carriedLabels: labels, carriedNotes: notes, source: "fire_planner" };
  }

  draft.sourceHydratedFrom = "full_score";
  // Untouched defaults (married / 2 dependants / full-time) are not
  // facts. profileEntered absent = older payload, treat as entered.
  const entered = payload.profileEntered;
  const maritalEntered = entered?.maritalStatus !== false;
  const dependantsEntered = entered?.dependants !== false;
  const employmentEntered = entered?.employmentStatus !== false;
  const household =
    (maritalEntered && payload.maritalStatus === "Married / partnered") ||
    num(payload.spouseMonthlyIncome) > 0;
  draft.profile.mode = household ? "household" : "individual";
  draft.profile.country = countryCode(payload.country || "Singapore");
  draft.profile.age = Math.round(payload.currentAge);
  draft.profile.employmentStatus = employmentEntered
    ? employmentCode(payload.employmentStatus || "")
    : null;
  draft.profile.dependantsCount = dependantsEntered
    ? clamp(Math.round(num(payload.dependants)), 0, 15)
    : 0;
  label("your profile");
  if (household) {
    notes.push(
      "Check list — household plan: add your partner's age in Step 1 (the Full Freedom Score did not collect it).",
    );
  }
  if (!maritalEntered || !dependantsEntered || !employmentEntered) {
    notes.push(
      "Check list — household details were not entered in the Full Freedom Score, so starting defaults were not carried. Check Step 1.",
    );
  }

  // Assets — detailed mode, every collected bucket lands somewhere.
  draft.assets.inputMode = "detailed";
  draft.assets.cashAndTBills = money(payload.cash);
  if (draft.assets.cashAndTBills > 0) label("cash");
  const unallocated = money(payload.unallocatedAssets);
  // Not-yet-split money is NOT spendable until allocated — same
  // contract as the Score. Park it in its own excluded field;
  // never add it on top of cash/investments (double-count risk
  // when the reader partially split it before clicking through).
  draft.assets.investmentsAndSRS = money(payload.investments);
  draft.assets.unallocatedAssets = unallocated;
  if (draft.assets.investmentsAndSRS > 0) label("investments");
  if (unallocated > 0) {
    label("an amount not yet split (not counted until you split it in Step 2)");
    notes.push(
      `Check list — S$${unallocated.toLocaleString("en-SG")} was not yet split in the Full Freedom Score. It is held separately in Step 2 and not counted as spendable until you allocate it. If you already split part of it into cash or investments, reduce this amount so it is not counted twice.`,
    );
  }
  // CPF provenance (PR B): only a split the reader actually
  // entered is claimed as a split. A quick total arrives with
  // cpfSplitProvenance "quick-total-only" and null split fields —
  // the total is named for the reader to split, never parked in OA.
  const cpfSplitKnown =
    payload.cpfSplitProvenance === "split-entered" ||
    (payload.cpfSplitProvenance === undefined &&
      payload.cpfOa != null && payload.cpfSa != null && payload.cpfMa != null);
  const cpfPartial =
    payload.cpfSplitProvenance === "split-partial" ||
    (payload.cpfSplitProvenance === undefined && !cpfSplitKnown &&
      (payload.cpfOa != null || payload.cpfSa != null ||
        payload.cpfRa != null || payload.cpfMa != null));
  if (cpfSplitKnown || cpfPartial) {
    draft.assets.cpfOA = money(payload.cpfOa);
    draft.assets.cpfSA = money(payload.cpfSa) + money(payload.cpfRa);
    draft.assets.cpfMA = money(payload.cpfMa);
    if (draft.assets.cpfOA + draft.assets.cpfSA + draft.assets.cpfMA > 0)
      label("CPF OA / SA / MediSave split (check it in Step 2)");
    if (cpfPartial) {
      const splitSum = draft.assets.cpfOA + draft.assets.cpfSA + draft.assets.cpfMA;
      if (num(payload.cpf) > splitSum)
        draft.assets.cpfUnsplitTotal = money(payload.cpf) - splitSum;
      const missing = [
        payload.cpfOa == null ? "OA" : null,
        payload.cpfSa == null && payload.cpfRa == null ? "SA" : null,
        payload.cpfMa == null ? "MediSave" : null,
      ].filter(Boolean).join(", ");
      notes.push(
        `Check list — CPF split only partly entered${missing ? ` (${missing} blank)` : ""}. Blank accounts are unknown, not S$0. Complete the split in Step 2.`,
      );
    }
  } else if (num(payload.cpf) > 0) {
    // Quick total held separately, excluded from paper assets
    // until split — not parked in OA, not dropped silently.
    draft.assets.cpfUnsplitTotal = money(payload.cpf);
    label("CPF total not yet split (not counted until you split it in Step 2)");
    notes.push(
      `Check list — CPF split not entered: your CPF total was S$${money(payload.cpf).toLocaleString("en-SG")}, but the OA / SA / MediSave split was not entered. It is held separately in Step 2 and not counted until you split it. We did not guess the split.`,
    );
  }
  const propertyTotal =
    money(payload.primaryResidence) + money(payload.investmentProperty) +
    money(payload.otherProperty);
  draft.assets.propertyEquity = Math.max(0, propertyTotal - money(payload.mortgage));
  if (propertyTotal > 0) label("property (equity net of mortgage — check Step 2)");
  draft.assets.otherIlliquidAssets = money(payload.otherAssets) + money(payload.businessValue);
  if (draft.assets.otherIlliquidAssets > 0) label("other assets (check Step 2)");

  // Liabilities.
  draft.liabilities.mortgageBalance = money(payload.mortgage);
  draft.liabilities.carOrPersonalLoans = money(payload.otherLoans);
  draft.liabilities.creditCardDebt = money(payload.creditCardDebt);
  draft.liabilities.otherLiabilities = money(payload.otherLiabilities);
  if (
    draft.liabilities.mortgageBalance + draft.liabilities.carOrPersonalLoans +
      draft.liabilities.creditCardDebt + draft.liabilities.otherLiabilities > 0
  )
    label("loans and mortgage");

  // Income — take-home total into the gross field, labelled check.
  draft.income.monthlyGrossIncome = money(payload.monthlyTakeHome);
  if (draft.income.monthlyGrossIncome > 0)
    label("income (your take-home total — Step 4 asks gross, please check)");
  draft.income.passiveIncomeMonthly =
    money(payload.monthlyDividends) + money(payload.monthlyInterest) +
    money(payload.monthlyRental) + money(payload.monthlyOtherPassive);
  if (draft.income.passiveIncomeMonthly > 0) label("passive income");
  draft.income.otherHouseholdIncome = money(payload.monthlyOtherActive);
  draft.income.partnerMonthlyGrossIncome = money(payload.spouseMonthlyIncome);
  if (draft.income.partnerMonthlyGrossIncome > 0)
    label("partner income (check Step 4)");

  // Expenses — essential/desired totals the score collected; the
  // category rows are not re-invented here.
  const categorySum = Object.values(payload.categories ?? {}).reduce<number>(
    (sum, v) => sum + money(v), 0,
  );
  // Mode-exclusive, same as the Score: known mode reads the known
  // total only, estimate mode reads categories only. Retirement
  // spending (desiredMonthly) is never current spending.
  const expenseTotal =
    payload.expenseMode === "known" ? money(payload.knownMonthly) : categorySum;
  const essential = money(payload.essentialMonthly);
  if (expenseTotal > 0) {
    draft.expenses.monthlyCoreExpenses =
      essential > 0 && essential <= expenseTotal ? essential : expenseTotal;
    draft.expenses.monthlyDiscretionary = Math.max(
      0, expenseTotal - draft.expenses.monthlyCoreExpenses,
    );
    label("monthly spending (check the split in Step 5)");
  }
  draft.expenses.monthlyDebtServicing = money(payload.monthlyDebtPayments);
  if (draft.expenses.monthlyDebtServicing > 0) label("debt repayments");

  // Savings — only the contribution the reader stated, never a
  // derived surplus dressed up as stated savings.
  if (payload.monthlyContribution !== undefined && payload.monthlyContribution !== null) {
    draft.savings.monthlySavingsInvestment = money(payload.monthlyContribution);
    if (draft.savings.monthlySavingsInvestment > 0) label("monthly contribution");
  } else if (payload.monthlySurplus !== undefined && payload.monthlySurplus !== null) {
    // BFC surplus carried through the Score (PR B), labelled as
    // surplus to check — not a stated savings plan.
    draft.savings.monthlySavingsInvestment = money(payload.monthlySurplus);
    if (draft.savings.monthlySavingsInvestment > 0)
      label("monthly surplus (check it in Step 6)");
  }

  // Retirement + assumptions, so the Blueprint number starts from
  // the same basis as the score number instead of silently resetting.
  draft.retirement.targetFreedomAge =
    payload.targetFreedomAge > payload.currentAge
      ? Math.round(payload.targetFreedomAge)
      : null;
  draft.retirement.planUntilAge = clamp(Math.round(num(payload.longevityAge, 90)), 60, 110);
  draft.retirement.retirementMonthlySpend = money(payload.desiredMonthly);
  if (draft.retirement.targetFreedomAge !== null) label("target freedom age");
  if (draft.retirement.retirementMonthlySpend > 0) label("retirement spending");
  draft.assumptions.expectedAnnualReturn = carryAssumption(notes, "return", payload.returnBefore, 5, 2, 10);
  draft.assumptions.inflationRate = carryAssumption(notes, "inflation", payload.inflation, 2.5, 1, 6);
  if (payload.withdrawalRate !== undefined) {
    draft.assumptions.safeWithdrawalRate = carryAssumption(notes, "withdrawal rate", payload.withdrawalRate, 4, 2.5, 5);
    label("your assumptions");
  } else {
    label("return and inflation assumptions");
    notes.push(
      "Check list — no withdrawal rate was carried, so the Blueprint starting rate (4%) is shown. Check it in Step 8.",
    );
  }

  // Null-preserving check list: blanks stay unknown, named here
  // instead of arriving as S$0 the reader supposedly entered.
  const unknownFields: string[] = [];
  if (payload.monthlyTakeHome == null) unknownFields.push("take-home pay (Step 4)");
  if (payload.spouseMonthlyIncome == null && household)
    unknownFields.push("partner income (Step 4)");
  if (payload.monthlyDividends == null && payload.monthlyInterest == null &&
      payload.monthlyRental == null && payload.monthlyOtherPassive == null)
    unknownFields.push("passive income (Step 4)");
  if (expenseTotal === 0) unknownFields.push("monthly spending (Step 5)");
  if (payload.essentialMonthly == null && expenseTotal > 0)
    unknownFields.push("essential vs discretionary spending split (Step 5)");
  if (payload.desiredMonthly == null)
    unknownFields.push("retirement spending (Step 7)");
  if (payload.cash == null) unknownFields.push("cash (Step 2)");
  if (payload.investments == null) unknownFields.push("investments (Step 2)");
  if (payload.cpf == null && !cpfSplitKnown && !cpfPartial)
    unknownFields.push("CPF (Step 2)");
  if (payload.primaryResidence == null && payload.investmentProperty == null &&
      payload.otherProperty == null)
    unknownFields.push("property (Step 2)");
  if (payload.otherAssets == null && payload.businessValue == null)
    unknownFields.push("other assets (Step 2)");
  if (payload.mortgage == null && payload.otherLoans == null &&
      payload.creditCardDebt == null && payload.otherLiabilities == null)
    unknownFields.push("loans and debts (Step 3)");
  if (payload.monthlyDebtPayments == null)
    unknownFields.push("monthly debt repayments (Step 5)");
  if (payload.monthlyContribution == null && payload.monthlySurplus == null)
    unknownFields.push("monthly contribution (Step 6)");
  if (unknownFields.length > 0) {
    notes.push(
      `Check list — not entered yet in the Full Freedom Score, so check these before relying on the plan: ${unknownFields.join(", ")}.`,
    );
  }
  if (payload.demoFigures) {
    notes.push(
      "These are example figures from the Full Freedom Score, not your own — change every one before you rely on this plan.",
    );
  }
  if (payload.provisional) {
    notes.push(
      "Your Full Freedom Score was provisional — some inputs were missing — so check each step as you go.",
    );
  }

  return { draft, carriedLabels: labels, carriedNotes: notes, source: "full_score" };
}

/** Legacy QuestionnaireState apply for a FIRE planner payload. */
function applyFirePlannerCarryForward(
  payload: FirePlannerCarryForwardPayload,
  base: QuestionnaireState,
): { state: QuestionnaireState; carried: Set<string> } {
  const carried = new Set<string>();
  const person1 = {
    ...defaultPersonDraft(),
    age: payload.currentAge,
    targetFreedomAge: payload.targetFreedomAge,
    cpfLifeStartAge: 65 as const,
  };
  carried.add("persons[0].age");
  carried.add("persons[0].targetFreedomAge");
  const assets = base.assets.map((row) =>
    row.kind === "stocks-etfs"
      ? { ...row, owner: "person-1" as OwnerChoice, value: num(payload.investableAssets) }
      : row,
  );
  carried.add("assets.stocks-etfs");
  const state: QuestionnaireState = {
    ...base,
    persons: [person1, base.persons[1]],
    assets,
    inflation: num(payload.inflation, base.inflation),
    returnBefore: num(payload.annualReturn, base.returnBefore),
    withdrawalRate: num(payload.withdrawalRate, base.withdrawalRate),
    carrySource: "fire-planner",
    carriedFields: [...carried],
  };
  return { state, carried };
}

