/**
 * Freedom Blueprint questionnaire state — the draft the user edits.
 *
 * This is deliberately NOT `BlueprintInputs`: the questionnaire has
 * to represent "not entered yet" separately from "entered as zero"
 * (MoneyInput cannot — an empty field parses to 0), and it carries
 * display-only metadata (country, dependants, free-calculator
 * results) that the engine never sees. `mapping.ts` converts this
 * state into `BlueprintInputs`; `validation.ts` decides when it is
 * complete enough to convert.
 *
 * Money is SGD throughout. `MoneyValue = number | null`, where `null`
 * means "not entered yet" — never silently 0. Mapping coerces `null`
 * to 0 only after validation has passed (or for genuinely optional
 * fields), and says so where it does.
 */

import type {
  AssetKind,
  IncomeKind,
  LiabilityKind,
  Liquidity,
  Reliability,
} from "../blueprint-engine/types";

/** A money field: a number once entered, `null` while still empty. */
export type MoneyValue = number | null;

/** Owner of a line in the questionnaire. */
export type OwnerChoice = "person-1" | "person-2" | "shared";

/**
 * How the visitor wants to fund their lifestyle in retirement — the
 * funding-approach preference from the Free Basic Freedom Score
 * redesign (spec Part 10), carried forward from the Basic Freedom
 * Check (Phase 4). Display-only in the questionnaire: it is a stated
 * preference, never an engine input, and it never changes a figure.
 */
export type FundingApproach =
  | "portfolio"
  | "passive-income"
  | "hybrid"
  | "flexible-work";

/** Display labels for the funding-approach preference. */
export const FUNDING_APPROACH_LABELS: Record<FundingApproach, string> = {
  portfolio: "Portfolio withdrawals",
  "passive-income": "Passive income",
  hybrid: "Hybrid",
  "flexible-work": "Flexible work",
};

export interface PersonDraft {
  age: number | null;
  targetFreedomAge: number | null;
  /** Asked in Step 8 (Assumptions) — longevity is an assumption. */
  longevityAge: number | null;
  employmentIncomeMonthly: MoneyValue;
  /**
   * Other active income. The engine has no active-income line kind,
   * so mapping folds this into `employmentIncomeMonthly` (both stop
   * at retirement) and says so.
   */
  otherActiveIncomeMonthly: MoneyValue;
  businessIncomeMonthly: MoneyValue;
  /** CPF OA balance today. Written to BOTH Person.cpf.oa and the cpf-oa asset (see mapping.ts). */
  cpfOa: MoneyValue;
  /** CPF SA/RA balance today. Written to BOTH Person.cpf.saRa and the cpf-sa-ra asset. */
  cpfSaRa: MoneyValue;
  cpfLifeEstimateMonthly: MoneyValue;
  cpfLifeStartAge: 65 | 70;
  retirementMode: "full" | "partial";
  partTimeIncomeMonthly: MoneyValue;
  partTimeEndAge: number | null;
  /**
   * Business income after retirement. The engine has no slot for it —
   * only part-time income continues past retirement — so mapping adds
   * it to `partTimeIncomeMonthly` and says so.
   */
  businessAfterRetirementMonthly: MoneyValue;
}

export interface AssetRow {
  kind: Exclude<AssetKind, "cpf-oa" | "cpf-sa-ra">;
  value: MoneyValue;
  owner: OwnerChoice;
  liquidity: Liquidity;
}

export interface LiabilityRow {
  kind: LiabilityKind;
  balance: MoneyValue;
  /** Annual rate as a decimal (0.03 = 3%). `null` = not entered yet. No hidden default. */
  annualRate: number | null;
  monthlyRepayment: MoneyValue;
  /** Remaining tenure in whole years, as the user enters it. `null` = not entered yet. */
  remainingYears: number | null;
  owner: OwnerChoice;
}

export interface IncomeRow {
  kind: IncomeKind;
  monthlyAmount: MoneyValue;
  reliability: Reliability;
  owner: OwnerChoice;
}

export interface ExpenseCategoryRow {
  id: string;
  essential: MoneyValue;
  /** Desired (total) monthly spending for this category — includes essential. */
  desired: MoneyValue;
}

export interface LumpSumRow {
  id: string;
  amount: MoneyValue;
  /** Age of the FIRST person when the lump sum arrives. */
  atAge: number | null;
}

export interface FutureIncomeRow {
  id: string;
  kind: IncomeKind;
  monthlyAmount: MoneyValue;
  reliability: Reliability;
  /** Age of the FIRST person when this income starts. */
  startAge: number | null;
  owner: OwnerChoice;
}

export interface QuestionnaireState {
  version: 1;
  mode: "individual" | "household";
  /** Storage consent for generating the report (separate from newsletter consent). */
  consentGiven: boolean;
  country: string;
  employmentStatus: string;
  dependants: number | null;
  dependantsNote: string;
  lifestyle: string;
  educationCommitments: string;
  /** persons[0] is the reference person; persons[1] is used in household mode only. */
  persons: [PersonDraft, PersonDraft];
  assets: AssetRow[];
  liabilities: LiabilityRow[];
  income: IncomeRow[];
  expenses: ExpenseCategoryRow[];
  monthlySavings: MoneyValue;
  monthlyInvestment: MoneyValue;
  lumpSums: LumpSumRow[];
  futureIncomeChanges: FutureIncomeRow[];
  /** Optional future asset proceeds (PRD §3 step 6). Lives in assumptions.propertyProceeds. */
  propertyProceedsAmount: MoneyValue;
  propertyProceedsAtAge: number | null;
  propertyProceedsInclude: boolean;
  inflation: number;
  returnBefore: number;
  returnDuring: number;
  withdrawalRate: number;
  cpfGrowthRate: number;
  relocation: "stay" | "move-singapore" | "move-overseas";
  relocationNote: string;
  downsizing: "no" | "yes";
  familyCommitments: string;
  /**
   * Display-only continuity from the free calculator (never engine
   * inputs): the score/number/age shown on the questionnaire intro.
   */
  freeResults: {
    freedomScore: number;
    freedomNumber: number | null;
    projectedFreedomAge: number | null;
  } | null;
  /**
   * Reference totals carried from the free calculator when its
   * desired/essential totals differ from the category breakdown sum
   * (the free calculator stores totals separately from categories).
   * Display-only; the category rows are what reach the engine.
   */
  carriedExpenseTotals: { essential: number; desired: number } | null;
  /** CPF lump from the free calculator, awaiting the OA/SA split. Display-only. */
  carriedCpfLump: number | null;
  /** Field keys carried forward from the Freedom Score (for the per-field markers). */
  carriedFields: string[];
  /**
   * Which free tool the draft was carried forward from, if any —
   * drives the "Carried forward" banner wording (the Basic Freedom
   * Check only asked for four figures, so its banner says so).
   * Null when the draft was started fresh in the questionnaire.
   */
  carrySource:
    | "freedom-calculator"
    | "basic-freedom-check"
    | "fire-planner"
    | null;
  /**
   * Funding-approach preference carried from the Basic Freedom Check
   * (spec Part 10). Display-only: shown in Step 1 and on the review
   * screen, never an engine input.
   */
  fundingApproach: FundingApproach | null;
  /**
   * Display-only continuity from the Basic Freedom Check (never engine
   * inputs): the estimated Freedom Number, the projected freedom age
   * and the FI-progress ratio shown on the questionnaire intro. The
   * Basic Freedom Check produces no 0–100 score (redesign decision 2),
   * so — unlike `freeResults` above — there is no score here.
   */
  basicFreeResults: {
    freedomNumber: number | null;
    projectedFreedomAge: number | null;
    fiProgressRatio: number | null;
  } | null;
}

export function defaultPersonDraft(): PersonDraft {
  return {
    age: null,
    targetFreedomAge: null,
    longevityAge: null,
    employmentIncomeMonthly: null,
    otherActiveIncomeMonthly: null,
    businessIncomeMonthly: null,
    cpfOa: null,
    cpfSaRa: null,
    cpfLifeEstimateMonthly: null,
    cpfLifeStartAge: 65,
    retirementMode: "full",
    partTimeIncomeMonthly: null,
    partTimeEndAge: null,
    businessAfterRetirementMonthly: null,
  };
}

