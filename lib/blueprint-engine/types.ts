/**
 * Freedom Blueprint engine — input types.
 *
 * Pure types only; no logic here. All money is in SGD.
 *
 * Household model (PRD §4F, MVP-PLAN §3.1): inputs are modelled as
 * `Person[]` (1 person = individual mode, 2 = household mode) plus shared
 * household inputs. Individual mode is household mode with one person —
 * never a forked engine.
 *
 * No double counting by construction: every asset, liability and income
 * line has exactly one owner — a person's `id` or the literal `'shared'`.
 * Shared expenses are summed once; per-person lines are attributed to
 * that person only.
 *
 * This is arithmetic on the user's own assumptions, not advice. All
 * outputs are illustrative projections.
 */

/** Owner of an asset, liability or income line: a person id, or 'shared'. */
export type OwnerId = string;

/** The literal owner value for shared household lines. */
export const SHARED_OWNER = "shared";

export type AssetKind =
  | "cash"
  | "fixed-deposit"
  | "stocks-etfs"
  | "bonds"
  | "unit-trusts"
  | "reits"
  | "cpf-oa"
  | "cpf-sa-ra"
  | "investment-property"
  | "primary-residence"
  | "other";

export type LiabilityKind =
  | "mortgage"
  | "car"
  | "personal"
  | "credit-card"
  | "other";

/**
 * Income-line kinds. Employment and business income live on `Person`
 * (they stop at that person's retirement); these lines are the remaining
 * streams. CPF LIFE is NOT an income line — it lives on `Person.cpf`
 * (`lifeEstimateMonthly` + `lifeStartAge`) so the same money cannot be
 * entered twice (see METHODOLOGY.md).
 */
export type IncomeKind =
  | "dividends"
  | "interest"
  | "rental"
  | "other-passive"
  | "other-retirement";

export type Reliability = "actual" | "estimated" | "future";

export type Liquidity = "liquid" | "illiquid" | "locked";

/** A calendar reference month. The engine never reads the system clock. */
export interface AsOf {
  /** Calendar year, e.g. 2026. */
  year: number;
  /** Calendar month, 1-12. */
  month: number;
}

export interface CpfDetails {
  /**
   * CPF Ordinary Account balance today, S$. This is the source of
   * truth for CPF modelling (growth, eligibility, annuitisation).
   * CPF-kind `Asset` entries (kind 'cpf-oa' / 'cpf-sa-ra') carry the
   * same figures into total assets / net worth; callers must keep
   * the two in sync — the questionnaire writes both from one input.
   */
  oa: number;
  /** CPF Special / Retirement Account balance today, S$. */
  saRa: number;
  /**
   * User-supplied CPF LIFE payout estimate, S$ per month. No built-in
   * estimator: the questionnaire asks the user for their own estimate.
   */
  lifeEstimateMonthly: number;
  /** Age CPF LIFE payouts start: 65 or 70 (MVP). */
  lifeStartAge: number;
}

export interface RetirementPreferences {
  /** 'full' = stop working at the target age; 'partial' = part-time income continues. */
  mode: "full" | "partial";
  /** Part-time income per month once this person has retired, S$. */
  partTimeIncomeMonthly: number;
  /** Age part-time income stops; defaults to the person's longevity age. */
  partTimeEndAge?: number;
}

export interface Person {
  id: string;
  /** Age today, in whole years (rounded by sanitisation). */
  age: number;
  /** Age this person would like to become work-optional. */
  targetFreedomAge: number;
  /** Age the plan runs to for this person. */
  longevityAge: number;
  /** Employment income per month while working, S$. */
  employmentIncomeMonthly: number;
  /** Business income per month while working, S$. */
  businessIncomeMonthly: number;
  cpf: CpfDetails;
  retirement: RetirementPreferences;
}

export interface Asset {
  id: string;
  /** Exactly one owner: a person id, or 'shared'. */
  owner: OwnerId;
  kind: AssetKind;
  /** Current value, S$. */
  value: number;
  liquidity: Liquidity;
  /** Age (of the owner, or of the first person for shared assets) from which this asset is accessible, where relevant. */
  accessibilityAge?: number;
}

export interface Liability {
  id: string;
  /** Exactly one owner: a person id, or 'shared'. */
  owner: OwnerId;
  kind: LiabilityKind;
  /** Outstanding balance today, S$. */
  balance: number;
  /** Annual interest rate as a decimal, e.g. 0.03 for 3%. */
  annualRate: number;
  /** Contractual repayment per month, S$. */
  monthlyRepayment: number;
  /** Months of repayments remaining. */
  remainingMonths: number;
}

export interface IncomeLine {
  id?: string;
  /** Exactly one owner: a person id, or 'shared'. */
  owner: OwnerId;
  kind: IncomeKind;
  /** Amount per month, S$. */
  monthlyAmount: number;
  reliability: Reliability;
  /**
   * Age (of the owner, or of the first person for shared lines) from
   * which this income starts. Defaults: passive kinds start now;
   * 'other-retirement' starts at the owner's target freedom age.
   */
  startAge?: number;
  /** Age at which this income stops; defaults to the owner's longevity age. */
  endAge?: number;
}

export interface ExpenseLine {
  id?: string;
  /** Exactly one owner: a person id, or 'shared'. */
  owner: OwnerId;
  /** Expense category label, e.g. 'housing', 'groceries'. */
  kind: string;
  /** Essential spending per month, S$. */
  monthlyEssential: number;
  /**
   * Desired (total) spending per month, S$ — this INCLUDES the essential
   * amount, following the free calculator's convention where desired
   * spending is the total lifestyle figure. Must be >= monthlyEssential.
   */
  monthlyDesired: number;
}

export interface LumpSum {
  /** Amount received, S$. */
  amount: number;
  /** Age of the first person at which it is received. */
  atAge: number;
}

export interface PropertyProceeds {
  /** Net proceeds expected, S$. */
  amount: number;
  /** Age of the first person at which the proceeds arrive. */
  atAge: number;
  /** Only added to the projection when true. */
  include: boolean;
}

export interface Savings {
  /** Stated monthly cash savings, S$ (informational in the MVP — see METHODOLOGY.md). */
  monthlySavings: number;
  /** Stated monthly investment contribution, S$ (informational in the MVP — see METHODOLOGY.md). */
  monthlyInvestment: number;
  lumpSums: LumpSum[];
  /** Future income changes, modelled as income lines with a start age. */
  futureIncomeChanges: IncomeLine[];
}

export interface Assumptions {
  /** Expected inflation, e.g. 0.03 for 3%. */
  inflation: number;
  /** Expected nominal investment return before retirement, e.g. 0.06. */
  returnBefore: number;
  /** Expected nominal investment return during retirement, e.g. 0.05. */
  returnDuring: number;
  /** Withdrawal rate for the FI target, e.g. 0.04. */
  withdrawalRate: number;
  /** Expected nominal annual growth of CPF balances, e.g. 0.025. */
  cpfGrowthRate: number;
  propertyProceeds: PropertyProceeds[];
}

export interface BlueprintInputs {
  /** Calendar reference for the Freedom Date. Explicit, so the engine is deterministic. */
  asOf: AsOf;
  /** One person (individual) or two (household). */
  persons: Person[];
  assets: Asset[];
  liabilities: Liability[];
  income: IncomeLine[];
  expenses: ExpenseLine[];
  savings: Savings;
  /** All assumptions are explicit inputs — none are hidden constants. */
  assumptions: Assumptions;
}
