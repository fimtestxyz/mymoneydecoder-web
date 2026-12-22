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

/** Validate an unknown parsed value as a carry-forward payload, or return null. */
export function parseCarryForward(raw: string | null): CarryForwardPayload | null {
  const parsed = parseStoredJson(raw);
  if (!parsed || typeof parsed !== "object") return null;
  const p = parsed as Partial<CarryForwardPayload>;
  if (p.version !== CARRYFORWARD_VERSION) return null;
  if (p.source === "freedom-calculator") {
    // Partial<union> keeps only the keys common to both variants, so
    // the freedom-calculator-only fields need this cast to be visible.
    const fc = p as Partial<FreedomCalculatorCarryForwardPayload>;
    if (!isFiniteNumber(fc.currentAge)) return null;
    if (!isFiniteNumber(fc.targetFreedomAge)) return null;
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
    draft.sourceHydratedFrom = "fire_planner";
    draft.profile.age = Math.round(payload.currentAge);
    label("your age");
    return { draft, carriedLabels: labels, carriedNotes: notes, source: "fire_planner" };
  }

  draft.sourceHydratedFrom = "full_score";
  const household =
    payload.maritalStatus === "Married / partnered" ||
    num(payload.spouseMonthlyIncome) > 0;
  draft.profile.mode = household ? "household" : "individual";
  draft.profile.country = countryCode(payload.country || "Singapore");
  draft.profile.age = Math.round(payload.currentAge);
  draft.profile.employmentStatus = employmentCode(payload.employmentStatus || "");
  draft.profile.dependantsCount = clamp(Math.round(num(payload.dependants)), 0, 15);
  label("your profile");

  // Assets — detailed mode, every collected bucket lands somewhere.
  draft.assets.inputMode = "detailed";
  draft.assets.cashAndTBills = money(payload.cash);
  if (draft.assets.cashAndTBills > 0) label("cash");
  const unallocated = money(payload.unallocatedAssets);
  draft.assets.investmentsAndSRS = money(payload.investments) + unallocated;
  if (draft.assets.investmentsAndSRS > 0)
    label(
      unallocated > 0
        ? "investments (includes an amount you had not split — check Step 2)"
        : "investments",
    );
  // CPF provenance (PR B): only a split the reader actually
  // entered is claimed as a split. A quick total arrives with
  // cpfSplitProvenance "quick-total-only" and null split fields —
  // the total is named for the reader to split, never parked in OA.
  const cpfSplitKnown =
    payload.cpfSplitProvenance === "split-entered" ||
    (payload.cpfSplitProvenance === undefined &&
      (payload.cpfOa != null || payload.cpfSa != null ||
        payload.cpfRa != null || payload.cpfMa != null));
  if (cpfSplitKnown) {
    draft.assets.cpfOA = money(payload.cpfOa);
    draft.assets.cpfSA = money(payload.cpfSa) + money(payload.cpfRa);
    draft.assets.cpfMA = money(payload.cpfMa);
    if (draft.assets.cpfOA + draft.assets.cpfSA + draft.assets.cpfMA > 0)
      label("CPF OA / SA / MediSave split (check it in Step 2)");
  } else if (num(payload.cpf) > 0) {
    notes.push(
      `Check list — CPF split not entered: your CPF total was S$${money(payload.cpf).toLocaleString("en-SG")}, but the OA / SA / MediSave split was not entered. Split it in Step 2. We did not guess the split.`,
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
  const categorySum = Object.values(payload.categories ?? {}).reduce(
    (sum, v) => sum + money(v), 0,
  );
  const expenseTotal =
    money(payload.knownMonthly) || categorySum || money(payload.desiredMonthly);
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
  draft.assumptions.expectedAnnualReturn = clamp(pct(payload.returnBefore, 5), 2, 10);
  draft.assumptions.inflationRate = clamp(pct(payload.inflation, 2.5), 1, 6);
  if (payload.withdrawalRate !== undefined)
    draft.assumptions.safeWithdrawalRate = clamp(pct(payload.withdrawalRate, 4), 2.5, 5);
  label("your assumptions");

  // Null-preserving check list: blanks stay unknown, named here
  // instead of arriving as S$0 the reader supposedly entered.
  const unknownFields: string[] = [];
  if (payload.monthlyTakeHome === null) unknownFields.push("take-home pay (Step 4)");
  if (payload.knownMonthly === null && categorySum === 0)
    unknownFields.push("monthly spending (Step 5)");
  if (payload.cash === null && payload.investments === null)
    unknownFields.push("cash and investments (Step 2)");
  if (payload.cpf === null) unknownFields.push("CPF (Step 2)");
  if (unknownFields.length > 0) {
    notes.push(
      `Check list — not entered yet, so left blank rather than S$0: ${unknownFields.join(", ")}.`,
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
  void payload;
  return { state: base, carried: new Set<string>() };
}
