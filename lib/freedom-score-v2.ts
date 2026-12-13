/**
 * Freedom Score v2 engine — pure functions, no UI, no analytics.
 *
 * This is the calculation engine behind the Full Freedom Score
 * calculator. (The v1 engine was deleted in the 2026-12-12 flagged-
 * items pass; nothing imported it.)
 *
 * Model (all figures in TODAY'S dollars, S$, unless stated otherwise):
 *
 * - Asset classification: liquid assets (cash + savings + fixed deposits
 *   + other liquid deposits) and listed investments (SG stocks, overseas
 *   stocks, ETFs, REITs, bonds, unit trusts / funds, other marketable
 *   securities at current market value) together form
 *   accessibleInvestableAssets — the capital that can fund freedom.
 *   Capital measures (Financial Progress, capital-based FI status and
 *   the projected-age simulation) use that capital NET of
 *   otherLiabilities (non-property debts): borrowing to invest does
 *   not raise the score. Property mortgages are not deducted again —
 *   they are already netted in property equity, which is not part of
 *   accessible capital. When otherLiabilities is missing it is
 *   treated as S$0 for the calculation and the result says so via
 *   `otherLiabilitiesProvided: false`.
 * - CPF is NEVER part of accessible capital. OA/SA/RA/MA balances are
 *   shown separately and count toward net worth only. CPF LIFE is a
 *   future recurring income stream from its commencement age; balances
 *   and the payout are never counted twice.
 * - Property: each property carries market value and outstanding
 *   mortgage; propertyEquity = value − mortgage. Owner-occupied equity
 *   is excluded from accessible capital by default; investment property
 *   equity is shown separately. Net rental income is gross rent minus
 *   operating expenses (expenses, maintenance, property tax, other
 *   operating costs) — mortgage payments are NOT deducted again, because
 *   the mortgage is already reflected in property equity and in monthly
 *   debt payments. An optional sale/downsizing plan contributes
 *   netSaleProceeds = sale price − mortgage − transaction costs, and
 *   only inside the projected-freedom-age simulation at the planned age.
 * - Sustainable passive income = bank interest + bond interest +
 *   sustainable dividends + sustainable REIT distributions + net rental
 *   income + other recurring passive income. Return of capital is
 *   tracked separately and EXCLUDED. Gross distributions are tracked
 *   separately from the sustainable part. All user-entered income
 *   figures are self-reported — the result labels them as such, never
 *   as "verified".
 * - Freedom Number = annualRetirementExpenses / withdrawalRate, with
 *   the rate chosen from 2.5% / 3% / 3.5% / 4% (default 4%). The rate
 *   is returned alongside the result and marked as an assumption.
 *   Passive income is deliberately NOT netted out of the Freedom
 *   Number: it is recognised in the passive-income and flexibility
 *   dimensions instead, so each dimension stays independently readable.
 * - Net worth = accessibleInvestableAssets + CPF + propertyEquity +
 *   otherAssets − otherLiabilities, with all five components returned
 *   separately.
 * - Freedom Score: five dimensions, each 0–100, weights 35/25/20/10/10;
 *   overall = weighted sum, rounded to the nearest integer. A dimension
 *   that cannot be calculated is marked provisional (or not-applicable)
 *   with the missing inputs listed; its weight is NEVER redistributed
 *   and missing dimensions contribute 0 to the overall, which is then
 *   flagged provisional. Provisional means exactly "not definitive"
 *   (see definitiveScoreAssessment) — the two flags never contradict.
 *   A provisional overall usually rises as missing dimensions are
 *   completed, but it is not a guaranteed floor: completing an input
 *   can also lower it (for example, adding other liabilities).
 * - Projected Freedom Age: year-by-year simulation in today's dollars
 *   (see projectedFreedomAgeV2). When the inputs cannot support a
 *   credible projection the result is "not yet projected", never an
 *   invented number.
 *
 * Missing vs zero: every optional numeric input is `number | null`.
 * `null` means "not provided" (missing); `0` means "provided as zero".
 * The engine never auto-zeroes a skipped optional input.
 *
 * Calc-fix (2026-12-05): a missing asset balance is not a zero
 * balance. It makes the FI status "Insufficient Information" and the
 * projected Freedom Age uncalculable (with the exact message
 * "Unable to calculate projected Freedom Age — please provide current
 * accessible investable assets"). Monthly investment contribution is a
 * SEPARATE input from monthly surplus (income − expenses); when it is
 * provided the projected-age simulation invests exactly that amount
 * each year, never the surplus. The overall score is definitive only
 * when every required dimension is populated (see
 * definitiveScoreAssessment); a partial score is provisional, its
 * missing weights are never redistributed, and each dimension reports
 * its own completeness (complete / incomplete / not-applicable) and its
 * weighted contribution to the total.
 *
 * Rounding: no intermediate rounding anywhere. Component scores are
 * returned unrounded (clamped 0–100); only the overall score is rounded
 * to the nearest integer. Display rounding (nearest dollar) is a UI
 * concern, not the engine's.
 *
 * Financial Independence Profile (Freedom Score 2.0, Phase 1): six
 * classifications built on the values above — capital-based FI (the
 * existing freedomFiStatusV2, with spec §10 labels), Passive Income FI
 * (binary coverage ≥ 1), Coast FI (zero further contributions, reusing
 * the projected-age simulation), Partial FI (a 25/50/75% band over all
 * non-employment resources), Work-optional FI (a conjunction of the
 * capital/age leg, a full resilience buffer and a debt-ratio limit)
 * and a standalone Resilience classification. The profile never
 * changes the score: classifications read the same inputs and
 * derived values the score uses, and the score stays on base
 * assumptions.
 * All outputs are illustrative projections.
 */

import {
  ACCUMULATION_INCOME_PHASE_IN,
  ACCUMULATION_REFERENCE_RATE,
  DEFAULT_WITHDRAWAL_RATE,
  FREEDOM_SCORE_V2_WEIGHTS,
  RESILIENCE_TARGET_MONTHS,
  WITHDRAWAL_RATE_OPTIONS,
} from "../config/freedom-assumptions";
import { MAX_MONEY_INPUT } from "./money-limits";

/* ------------------------------------------------------------------ */
/* Input types                                                         */
/* ------------------------------------------------------------------ */

/** Supported withdrawal rates (fractions, e.g. 0.04 = 4%). */
export type WithdrawalRate = (typeof WITHDRAWAL_RATE_OPTIONS)[number];

/** The five flexibility scenarios (spec §10). */
export type FlexibilityScenarioId =
  | "full-time"
  | "part-time"
  | "self-employment"
  | "career-break"
  | "complete-retirement";

export type PropertyType = "owner-occupied" | "investment" | "other";

/** One property, with everything the engine needs about it. */
export interface PropertyInput {
  type: PropertyType;
  /** Current market value, S$, or null when not provided. */
  marketValue: number | null;
  /** Outstanding mortgage on this property, S$, or null. */
  mortgageOutstanding: number | null;
  /** Monthly mortgage payment for this property, S$, or null. */
  monthlyMortgagePayment?: number | null;
  /** Monthly gross rent, S$, or null (investment property). */
  monthlyGrossRent?: number | null;
  /** Monthly operating expenses: expenses + maintenance + property tax
   *  + other operating costs, S$, or null. Mortgage payments are NOT
   *  part of this figure (see module header). */
  monthlyOperatingExpenses?: number | null;
  /** Optional sale / downsizing plan. Proceeds are modelled only in the
   *  projected-freedom-age simulation, at the planned age. */
  salePlan?: {
    /** Expected sale price, S$, or null. */
    salePrice: number | null;
    /** Transaction costs (agent, legal, stamp duty), S$, or null. */
    transactionCosts: number | null;
    /** Age at which the sale is planned, or null. */
    plannedAge: number | null;
  } | null;
}

/** CPF balances and CPF LIFE, kept apart from accessible capital. */
export interface CpfInput {
  /** Ordinary Account balance, S$, or null. */
  oa: number | null;
  /** Special Account balance, S$, or null. */
  sa: number | null;
  /** Retirement Account balance, S$, or null. */
  ra: number | null;
  /** MediSave Account balance, S$, or null. */
  ma: number | null;
  /** Expected CPF LIFE payout, S$ per month, self-reported, or null. */
  lifeMonthlyPayout: number | null;
  /** Age at which CPF LIFE payouts commence, or null. */
  lifeCommencementAge: number | null;
}

/**
 * Full v2 input. Every money figure is S$; expenses and income are
 * ANNUAL unless the name says monthly. `null` = not provided (missing),
 * `0` = provided as zero. Only currentAge, targetFreedomAge,
 * longevityAge, withdrawalRate and selectedScenario are required.
 */
export interface FreedomScoreV2Inputs {
  /** Age today (18–100). */
  currentAge: number;
  /** Age the user would like to become work-optional (> currentAge, ≤ 100). */
  targetFreedomAge: number;
  /** Age the plan runs to (> targetFreedomAge, ≤ 101; 101 only keeps a target of 100 valid). */
  longevityAge: number;

  /* Income — annual, after tax */
  /** Annual take-home + other after-tax income, S$, or null. */
  annualIncomeAfterTax: number | null;

  /* Monthly cash flow — the surplus actually invested is a SEPARATE
   * figure from the surplus itself (calc-fix). Monthly surplus =
   * monthly income − monthly expenses. Monthly investment
   * contribution is what the user actually invests each month; it is
   * NOT the surplus, and the projected-age simulation uses it (not the
   * surplus) when it is provided. `null` = not provided (missing);
   * `0` = provided as zero (investing nothing). Optional so existing
   * callers (the wizard, which has no such field yet) keep compiling:
   * absent means missing, and the simulation falls back to the derived
   * annual net investment (income + passive − current expenses). */
  monthlyInvestmentContribution?: number | null;

  /* Expenses — annual */
  /** Annual spending the user wants after freedom, S$, or null. */
  annualRetirementExpenses: number | null;
  /** Annual essential (must-pay) expenses, S$, or null. */
  annualEssentialExpenses: number | null;
  /** Annual current household spending, S$, or null. */
  annualCurrentExpenses: number | null;

  /* Liquid assets — S$ */
  cash: number | null;
  savings: number | null;
  fixedDeposits: number | null;
  otherLiquidDeposits: number | null;

  /* Listed investments, current market value — S$ */
  sgStocks: number | null;
  overseasStocks: number | null;
  etfs: number | null;
  reits: number | null;
  bonds: number | null;
  unitTrusts: number | null;
  otherMarketableSecurities: number | null;

  /* CPF — never accessible capital */
  cpf: CpfInput;

  /* Property */
  properties: PropertyInput[];

  /* Other balance-sheet items — S$ */
  otherAssets: number | null;
  otherLiabilities: number | null;
  /** Total monthly debt payments (mortgage + loans + cards), S$, or null. */
  monthlyDebtPayments: number | null;

  /* Passive income — annual, self-reported, S$ */
  bankInterest: number | null;
  bondInterest: number | null;
  /** Dividends excluding any return-of-capital portion, S$. */
  sustainableDividends: number | null;
  /** REIT distributions excluding any return-of-capital portion, S$. */
  sustainableReitDistributions: number | null;
  otherRecurringPassiveIncome: number | null;
  /** Gross distributions received (before splitting out return of capital), S$. Tracked, not added. */
  grossDistributions: number | null;
  /** Return-of-capital portion of distributions, S$. Tracked, EXCLUDED from sustainable income. */
  returnOfCapital: number | null;

  /* Assumptions */
  /** Withdrawal rate for the Freedom Number; default 4%. */
  withdrawalRate: WithdrawalRate;
  /** Assumed annual REAL return before freedom, e.g. 0.03, or null.
   *  Needed for a credible projected Freedom Age. */
  realReturnBeforeFreedom: number | null;

  /* Flexibility scenarios (spec §10) */
  /** Expected annual recurring income under each scenario, S$. */
  scenarioIncomes: Partial<
    Record<FlexibilityScenarioId, number | null>
  >;
  /** The scenario the flexibility score is calculated from. */
  selectedScenario: FlexibilityScenarioId;
}

/* ------------------------------------------------------------------ */
/* Result types                                                        */
/* ------------------------------------------------------------------ */

export type DimensionStatus = "complete" | "provisional" | "not-applicable";

/** Completeness vocabulary (calc-fix): "provisional" reads as
 * "incomplete" here — the dimension could not be calculated because
 * inputs are missing. Kept separate from `status` so the UI can use
 * the plain words complete / incomplete / not-applicable. */
export type DimensionCompleteness =
  | "complete"
  | "incomplete"
  | "not-applicable";

export interface DimensionResult {
  id:
    | "financial-progress"
    | "passive-income"
    | "resilience"
    | "accumulation"
    | "flexibility";
  label: string;
  /** Weight in the total score, as a fraction (e.g. 0.35). */
  weight: number;
  /** Component score 0–100, or null when it cannot be calculated. */
  score: number | null;
  status: DimensionStatus;
  /** Plain-words completeness: complete / incomplete / not-applicable. */
  completeness: DimensionCompleteness;
  /** Weighted contribution to the overall score: (score ?? 0) × weight.
   *  A missing dimension contributes 0 — its weight is never
   *  redistributed. The contributions sum to the overall total. */
  contribution: number;
  /** Input names the user still needs to provide for this dimension. */
  missingInputs: string[];
  /** Human-readable reason when provisional or not-applicable. */
  reason: string | null;
}

export type ScoreBandIdV2 =
  | "early-journey"
  | "building-foundations"
  | "growing-freedom"
  | "approaching-independence"
  | "financially-strong"
  | "independence-indicators";

export interface ScoreBandV2 {
  id: ScoreBandIdV2;
  label: string;
  /** Cautious wording: a score of 100 is never "you can safely retire". */
  description: string;
}

export interface PropertyResult {
  type: PropertyType;
  marketValue: number | null;
  mortgageOutstanding: number | null;
  /** marketValue − mortgageOutstanding, or null when either is missing. */
  equity: number | null;
  /** Annual net rental income (gross − operating expenses), S$.
   *  0 when the property earns no rent. */
  annualNetRental: number;
  /** Sale price − mortgage − transaction costs, or null when no sale plan. */
  netSaleProceeds: number | null;
  plannedSaleAge: number | null;
}

export interface FlexibilityScenarioResult {
  id: FlexibilityScenarioId;
  label: string;
  /** Expected annual recurring income under this scenario, S$, or null. */
  scenarioRecurringIncome: number | null;
  /** scenarioRecurringIncome + sustainablePassiveIncome − annualRetirementExpenses, or null. */
  scenarioCashFlow: number | null;
  /** (passive + scenario income) covers annual essential expenses, or null when inputs missing. */
  essentialCovered: boolean | null;
  /** (passive + scenario income) covers annual retirement expenses, or null when inputs missing. */
  lifestyleCovered: boolean | null;
}

export type ProjectedFreedomAgeStatus =
  | "already-covered"
  | "projected"
  | "not-projected";

export interface ProjectedFreedomAgeV2 {
  /** Projected age, or null when not projected. */
  age: number | null;
  status: ProjectedFreedomAgeStatus;
  /** Why the age is (or is not) projected. */
  reason: string;
  /** Assumptions the projection used — returned so the UI can show them. */
  assumptions: {
    startingAccessibleCapital: number | null;
    freedomNumber: number | null;
    realReturn: number | null;
    annualNetInvestmentAtStart: number | null;
    /** The monthly investment contribution the projection invested,
     *  or null when none was provided (derived flow was used instead). */
    monthlyInvestmentContribution: number | null;
    cpfLifeAnnualPayout: number | null;
    cpfLifeCommencementAge: number | null;
    plannedSaleProceeds: { age: number; amount: number }[];
  };
}

/** Current FI status, assessed from ASSETS only — never from flow
 * (calc-fix). A high savings rate or a large surplus alone never
 * classifies anyone as independent, and missing assets never classify
 * anyone as unprepared.
 *
 * The four status ids are FROZEN: components/BasicFreedomCheck.tsx
 * maps them to its own display labels (Record<FreedomFiStatus["status"],
 * string>), so renaming an id would break the homepage check's
 * typing. The displayed `label` strings follow the spec §10
 * vocabulary (Decision 7): Achieved / In Progress / Not Yet Achieved
 * / Insufficient Information. Only the labels changed — the ≥1 /
 * ≥0.5 thresholds are untouched. */
export type FiStatusId =
  | "achieved"
  | "approaching"
  | "building"
  | "insufficient-information";

/** Freedom Ratio ≥ this value (and below 1) counts as Approaching.
 * Chosen because half the Freedom Number is a meaningful, commonly
 * used milestone: the user has funded half of retirement spending
 * from assets. Below it the gap is still material, so it is Building.
 * Documented here and used consistently in freedomFiStatusV2. */
export const FI_APPROACHING_THRESHOLD = 0.5;

/** Coverage/ratio at or above this value (and below 1) counts as
 * "In Progress" across the FI classifications (Decision 7): half the
 * target covered is a meaningful milestone. Same value as
 * FI_APPROACHING_THRESHOLD, named for the profile's shared rule. */
export const FI_IN_PROGRESS_THRESHOLD = 0.5;

/** Work-optional FI (Decision 11): the resilience leg requires the
 * resilience dimension at a full score — 12 months of essential
 * spending (RESILIENCE_TARGET_MONTHS). */
export const WORK_OPTIONAL_RESILIENCE_SCORE_THRESHOLD = 100;

/** Work-optional FI (Decision 11): the debt leg requires the
 * debt-obligation ratio strictly below this value. Validated against
 * scenarios A–H (see lib/freedom-score-v2.test.ts): B (0.295) passes,
 * E (0.375) passes, a 0.537 case fails, and exactly 0.4 fails. */
export const WORK_OPTIONAL_DEBT_RATIO_THRESHOLD = 0.4;

/** Resilience classification: below this many months of essential
 * spending the buffer is "Not Yet Achieved". 3 months is the
 * conventional minimum emergency buffer; 12 months
 * (RESILIENCE_TARGET_MONTHS) is a full buffer. Phase 1 judgment call
 * — the UI must show the thresholds, and they can be revisited. */
export const RESILIENCE_MIN_MONTHS = 3;

export interface FreedomFiStatus {
  status: FiStatusId;
  label: string;
  /** accessibleInvestableAssets / Freedom Number, or null when either is missing. */
  freedomRatio: number | null;
  accessibleInvestableAssets: number | null;
  freedomNumber: number | null;
  /** Annual retirement expenses (monthly × 12), S$, or null. */
  annualRetirementExpenses: number | null;
  /** The Approaching threshold actually applied (0.5). */
  approachingThreshold: number;
  /** Why this status was assigned. */
  reason: string;
}

/** How the monthly investment contribution compares with the monthly
 * surplus (income − expenses). */
/* ------------------------------------------------------------------ */
/* Financial Independence Profile (spec §10, Freedom Score 2.0       */
/* Phase 1)                                                            */
/* ------------------------------------------------------------------ */

/**
 * The four FI classification labels (spec §10, Decision 7):
 * Achieved / In Progress / Not Yet Achieved / Insufficient
 * Information. One label set across the whole profile, so the
 * capital-based status, the income statuses and the resilience
 * classification all read the same way. Thresholds are per
 * classification and documented on each function — the labels never
 * change a threshold.
 */
export type FiClassificationStatus =
  | "achieved"
  | "in-progress"
  | "not-yet-achieved"
  | "insufficient-information";

export const FI_CLASSIFICATION_LABELS: Record<
  FiClassificationStatus,
  string
> = {
  achieved: "Achieved",
  "in-progress": "In Progress",
  "not-yet-achieved": "Not Yet Achieved",
  "insufficient-information": "Insufficient Information",
};

/** The six FI classifications (spec §10), in spec order. */
export type FiProfileClassificationId =
  | "capital-based"
  | "passive-income"
  | "coast"
  | "partial"
  | "work-optional"
  | "resilience";

export interface FiClassificationBase {
  id: FiProfileClassificationId;
  label: string;
  status: FiClassificationStatus;
  /** Why this status was assigned — always specific to the inputs. */
  reason: string;
}

/** A. Capital-based FI — the existing freedomFiStatusV2, re-expressed
 *  in the profile's four labels (Decision 7). Thresholds unchanged. */
export interface CapitalBasedFi extends FiClassificationBase {
  id: "capital-based";
  /** accessibleInvestableAssets / Freedom Number, or null. */
  freedomRatio: number | null;
  accessibleInvestableAssets: number | null;
  freedomNumber: number | null;
}

/** B. Passive Income FI — binary: sustainable passive income covers
 *  the retirement expenses (coverage ≥ 1) or it does not. Return of
 *  capital is excluded from the sustainable total before the test, so
 *  a temporarily high gross distribution can never classify. */
export interface PassiveIncomeFi extends FiClassificationBase {
  id: "passive-income";
  /** sustainablePassiveIncome / annualRetirementExpenses, or null. */
  coverage: number | null;
}

/** C. Coast FI — existing accessible assets, growing at the real
 *  return with ZERO further contributions, reach the Freedom Number
 *  by the target freedom age (Decision 8). CPF LIFE payouts from
 *  their commencement age and planned property sales are included,
 *  exactly as the projected-age simulation includes them — they are
 *  future income / planned asset changes, not contributions. */
export interface CoastFi extends FiClassificationBase {
  id: "coast";
  /** First age at which the zero-contribution projection reaches the
   *  Freedom Number, or null when it never does. */
  coastAge: number | null;
  /** The zero-contribution projection behind the coast age. */
  projection: ProjectedFreedomAgeV2;
}

/** D. Partial FI — the extent to which ALL non-employment resources
 *  cover lifestyle expenses, as a milestone band rather than a binary
 *  verdict (Decision 9). Non-employment resources = sustainable
 *  passive income (which already includes net rental) + expected
 *  CPF LIFE payout. The band is what makes this distinct from B:
 *  B asks "covered or not", D asks "how far". */
export type PartialFiBand =
  | "100% or more"
  | "75–100%"
  | "50–75%"
  | "25–50%"
  | "Under 25%"
  | "0%";

export interface PartialFi extends FiClassificationBase {
  id: "partial";
  /** (sustainablePassiveIncome + CPF LIFE annual payout) /
   *  annualRetirementExpenses, or null. */
  coverage: number | null;
  /** Milestone band, or null when the coverage cannot be measured. */
  band: PartialFiBand | null;
}

/** E. Work-optional FI — a conjunction (Decision 11): the user can
 *  reduce or leave employment only when the capital/age leg, the
 *  resilience leg AND the debt leg all pass. Any single leg failing
 *  fails the classification; a leg that cannot be evaluated (missing
 *  inputs) leaves the verdict open unless another leg already fails. */
export interface WorkOptionalLeg {
  /** True = leg passes, false = leg fails, null = cannot be evaluated. */
  passed: boolean | null;
  /** Plain explanation of this leg's outcome. */
  detail: string;
}

export interface WorkOptionalFi extends FiClassificationBase {
  id: "work-optional";
  legs: {
    /** Capital-based FI achieved OR projected Freedom Age ≤ target age. */
    capitalOrAge: WorkOptionalLeg;
    /** Resilience dimension complete at a full score (12 months). */
    resilience: WorkOptionalLeg;
    /** Debt-obligation ratio below 0.4. */
    debt: WorkOptionalLeg;
  };
}

/** F. Financial Resilience — a standalone classification of the
 *  liquidity buffer, kept separate from financial independence
 *  (spec §10: do not confuse resilience with independence). */
export interface ResilienceFi extends FiClassificationBase {
  id: "resilience";
  /** Liquid months of essential spending, or null. */
  emergencyFundMonths: number | null;
}

/** One of the six classifications. */
export type FiClassification =
  | CapitalBasedFi
  | PassiveIncomeFi
  | CoastFi
  | PartialFi
  | WorkOptionalFi
  | ResilienceFi;

/** The six classifications together, in spec order (§10 A–F). */
export interface FiProfile {
  classifications: FiClassification[];
  capitalBased: CapitalBasedFi;
  passiveIncome: PassiveIncomeFi;
  coast: CoastFi;
  partial: PartialFi;
  workOptional: WorkOptionalFi;
  resilience: ResilienceFi;
}

/** One named Freedom Age scenario (Decision 12): the three scenarios
 *  vary the real return only (−1pp / base / +1pp) and affect the
 *  projected Freedom Age only — the score always stays on base
 *  assumptions. Scenarios are labelled assumption sets, never
 *  probabilities. */
export type FreedomAgeScenarioId = "conservative" | "base" | "optimistic";

export interface FreedomAgeScenario {
  id: FreedomAgeScenarioId;
  label: string;
  /** Real return used for this scenario, or null when no base return
   *  was provided (all three scenarios are then not-projected). */
  realReturn: number | null;
  projectedFreedomAge: ProjectedFreedomAgeV2;
}

/** One point of the projected wealth series (Decision 14): the
 *  portfolio value at an age, in today's S$. Same shape as the v1
 *  YearPoint the projection chart consumes — the chart is re-wired to
 *  this type in Phase 3. */
export interface ProjectedWealthPoint {
  age: number;
  /** Projected accessible portfolio at this age, in today's S$. */
  portfolio: number;
}

export type ContributionMismatchStatus =
  | "match"
  | "investing-more-than-surplus"
  | "part-of-surplus-not-invested"
  | "not-comparable"
  | "not-provided";

export interface ContributionMismatch {
  status: ContributionMismatchStatus;
  /** contribution − surplus, S$ per month, or null when not comparable. */
  monthlyDifference: number | null;
  /** Plain explanation of the mismatch, or null when not provided. */
  explanation: string | null;
}

/** Monthly cash flow: surplus, savings rate and the separate
 * investment contribution, plus the message shown when assets are
 * missing (calc-fix). */
export interface FlowSummary {
  /** Annual income after tax / 12, or null. */
  monthlyIncomeAfterTax: number | null;
  /** Annual current expenses / 12, or null. */
  monthlyCurrentExpenses: number | null;
  /** Monthly income − monthly expenses, or null when either is missing. */
  monthlySurplus: number | null;
  /** Annual surplus (income − current expenses), or null. */
  annualSurplus: number | null;
  /** The separate monthly investment contribution, or null (missing). */
  monthlyInvestmentContribution: number | null;
  /** The contribution annualised, or null. */
  annualInvestmentContribution: number | null;
  contributionMismatch: ContributionMismatch;
  /** Set when income and expenses are provided but no accessible
   * assets were: the surplus shows the ability to accumulate, the
   * annual surplus figure, and a prompt to provide cash and
   * investments before any FI assessment. Null otherwise. */
  assetsMissingMessage: string | null;
}

/** Overall assessment completeness (calc-fix). `definitive` is true
 * only when every required dimension is populated; see
 * definitiveScoreAssessment for what counts as required.
 * `completenessPercent` is the share of required dimensions that
 * are complete (required-complete ÷ required × 100, rounded). */
export interface ScoreCompleteness {
  /** True only when every required dimension is complete. */
  definitive: boolean;
  /** Dimension ids that must be complete for a definitive score. */
  requiredDimensions: DimensionResult["id"][];
  /** Required dimensions that are not complete. */
  missingRequiredDimensions: DimensionResult["id"][];
  /** Dimensions that are provisional or not-applicable but do not
   * block a definitive score (e.g. accumulation for a zero-income
   * user, flexibility when no scenario income was provided). */
  supplementaryIncompleteDimensions: DimensionResult["id"][];
  /** Share of the required dimensions that are complete, as a whole
   * percentage (required-complete ÷ required × 100, rounded).
   * 100% exactly when `definitive` is true. A zero-income user can
   * still reach 100%: accumulation is not-applicable — not required
   * — when income is exactly zero. */
  completenessPercent: number;
}

export interface FreedomScoreV2Result {
  inputs: FreedomScoreV2Inputs;

  /* Asset classification */
  /** Cash + savings + fixed deposits + other liquid deposits; null when none provided. */
  liquidAssets: number | null;
  /** SG + overseas stocks + ETFs + REITs + bonds + unit trusts + other marketable securities; null when none provided. */
  listedInvestments: number | null;
  /** liquidAssets + listedInvestments; null when both are missing. */
  accessibleInvestableAssets: number | null;
  /** accessibleInvestableAssets minus otherLiabilities (missing
   * liabilities treated as S$0 — see otherLiabilitiesProvided).
   * Can be negative. This is the capital Financial Progress, the
   * capital-based FI status and the projection actually use. */
  netAccessibleInvestableAssets: number | null;
  /** False when otherLiabilities was not provided, so the net
   * figure above assumes S$0 non-property debt. */
  otherLiabilitiesProvided: boolean;

  /* CPF — shown separately, never in accessible capital */
  cpf: {
    oa: number | null;
    sa: number | null;
    ra: number | null;
    ma: number | null;
    /** Sum of the provided CPF balances; null when none provided. */
    total: number | null;
    /** Expected CPF LIFE payout, S$ per year, or null. */
    lifeAnnualPayout: number | null;
    lifeCommencementAge: number | null;
  };

  /* Property */
  properties: PropertyResult[];
  propertyEquity: {
    ownerOccupied: number | null;
    investment: number | null;
    other: number | null;
    /** Sum of the provided property equities; null when none provided. */
    total: number | null;
  };

  /* Passive income — all figures self-reported by the user (not verified) */
  passiveIncome: {
    bankInterest: number | null;
    bondInterest: number | null;
    sustainableDividends: number | null;
    sustainableReitDistributions: number | null;
    netRentalIncome: number;
    otherRecurringPassiveIncome: number | null;
    /** The sustainable total; null when every component is missing. */
    sustainablePassiveIncome: number | null;
    grossDistributions: number | null;
    /** Tracked separately; excluded from the sustainable total. */
    returnOfCapital: number | null;
    /** Income figures are user-entered, never verified. */
    selfReported: true;
  };

  /* Net worth — five components returned separately */
  netWorth: {
    accessibleInvestableAssets: number | null;
    cpfAssets: number | null;
    propertyEquity: number | null;
    otherAssets: number | null;
    otherLiabilities: number | null;
    /** Sum with missing components treated as 0; see `complete`. */
    totalNetWorth: number;
    /** False when any component is missing. */
    complete: boolean;
    missingComponents: string[];
    /** Which way the total can move when missing components are
     * added: missing asset components make it a "lower-bound",
     * missing liabilities an "upper-bound", both missing "unknown",
     * nothing missing "exact". Property equity is only counted as
     * missing when a property was entered without a value/mortgage —
     * an empty property list (a renter) is complete, not a bound. */
    bound: "exact" | "lower-bound" | "upper-bound" | "unknown";
  };

  /* Freedom Number */
  freedomNumber: {
    /** annualRetirementExpenses / withdrawalRate, or null when expenses missing. */
    value: number | null;
    withdrawalRate: WithdrawalRate;
    /** The rate is a user-selected assumption, not a fact. */
    withdrawalRateIsAssumption: true;
    missingInputs: string[];
  };

  /* Coverage ratios (uncapped) */
  /** sustainablePassiveIncome / annualRetirementExpenses, or null. */
  lifestyleCoverage: number | null;
  /** sustainablePassiveIncome / annualEssentialExpenses, or null. */
  essentialCoverage: number | null;

  /* Resilience inputs */
  /** liquidAssets / monthly essential expenses, or null. */
  emergencyFundMonths: number | null;
  /** Monthly debt payments relative to recurring household income. */
  debtObligation: {
    /** monthlyDebtPayments / monthlyRecurringHouseholdIncome, or null when inputs missing. */
    ratio: number | null;
    monthlyDebtPayments: number | null;
    /** (annualIncomeAfterTax + sustainablePassiveIncome) / 12, or null. */
    monthlyRecurringHouseholdIncome: number | null;
    reason: string | null;
  };

  /* Accumulation inputs */
  /** (annualIncomeAfterTax − annualCurrentExpenses) / annualIncomeAfterTax, or null. */
  savingsRate: number | null;
  /** Annual amount being invested while working (income + passive − current expenses), or null. */
  annualNetInvestment: number | null;

  /* Five dimensions + overall */
  dimensions: DimensionResult[];
  score: {
    /** Weighted sum of the calculable dimensions (missing ones contribute 0; weights NOT redistributed), rounded to the nearest integer. */
    total: number;
    band: ScoreBandV2;
    /** True exactly when the score is not definitive. Supplementary
     * incomplete / not-applicable dimensions do not make a definitive
     * score provisional. */
    provisional: boolean;
    /** True only when every required dimension is complete (see
     * `completeness`). A definitive score is final for the inputs
     * given; a non-definitive total is provisional and not comparable
     * with a definitive one. */
    definitive: boolean;
    /** Assessment completeness: which dimensions are required for a
     * definitive score and which of those are still missing. */
    completeness: ScoreCompleteness;
    provisionalDimensions: string[];
    /** Every input still missing across all dimensions. */
    missingInputs: string[];
    /** Lowest-scoring calculable dimension, or null when none is calculable. */
    weakest: DimensionResult | null;
    /** Highest-scoring calculable dimension, or null when none is calculable. */
    strongest: DimensionResult | null;
  };

  /* Monthly cash flow — surplus vs the separate investment contribution */
  flow: FlowSummary;

  /* Current FI status, from assets only — never from flow */
  fiStatus: FreedomFiStatus;

  /* Flexibility scenarios */
  flexibility: {
    selectedScenario: FlexibilityScenarioId;
    scenarios: FlexibilityScenarioResult[];
  };

  /* Projected Freedom Age */
  projectedFreedomAge: ProjectedFreedomAgeV2;
  /* Financial Independence Profile (spec §10, Freedom Score 2.0
   * Phase 1) — six classifications; the capital-based one re-uses
   * fiStatus, the others are computed from the same derived values.
   * The profile never changes the score. */
  fiProfile: FiProfile;

  /* Scenario projections (Decision 12) — projected Freedom Age at
   * real return −1pp / base / +1pp. Scenarios affect the projected
   * age only; the score stays on base assumptions. */
  freedomAgeScenarios: FreedomAgeScenario[];

  /* Year-by-year projected wealth (Decision 14) — the series the
   * projection chart draws. Starts at the current age when starting
   * capital was provided; empty when it was not. */
  projectedWealthSeries: ProjectedWealthPoint[];
}

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const isProvided = (value: number | null | undefined): value is number =>
  value !== null && value !== undefined && Number.isFinite(value);

/**
 * Sum of the provided values, or null when NONE of them were provided.
 * Provided zeros count — this is what keeps "missing" distinct from 0.
 */
function sumProvided(values: (number | null | undefined)[]): number | null {
  let total: number | null = null;
  for (const v of values) {
    if (isProvided(v)) total = (total ?? 0) + v;
  }
  return total;
}

function annualise(monthly: number | null | undefined): number | null {
  return isProvided(monthly) ? monthly * 12 : null;
}

export const FLEXIBILITY_SCENARIO_LABELS: Record<FlexibilityScenarioId, string> = {
  "full-time": "Full-time work",
  "part-time": "Part-time work",
  "self-employment": "Self-employment",
  "career-break": "Career break",
  "complete-retirement": "Complete retirement",
};

const FLEXIBILITY_SCENARIO_IDS: FlexibilityScenarioId[] = [
  "full-time",
  "part-time",
  "self-employment",
  "career-break",
  "complete-retirement",
];

const isFlexibilityScenarioId = (
  value: unknown,
): value is FlexibilityScenarioId =>
  typeof value === "string" &&
  (FLEXIBILITY_SCENARIO_IDS as string[]).includes(value);

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

export class FreedomScoreV2ValidationError extends Error {
  readonly errors: string[];
  constructor(errors: string[]) {
    super(`Invalid Freedom Score v2 inputs: ${errors.join("; ")}`);
    this.name = "FreedomScoreV2ValidationError";
    this.errors = errors;
  }
}

function moneyFieldErrors(
  label: string,
  value: number | null | undefined,
): string[] {
  if (value === null || value === undefined) return [];
  if (!Number.isFinite(value)) return [`${label} must be a number`];
  if (value < 0) return [`${label} must not be negative`];
  if (value > MAX_MONEY_INPUT)
    return [
      `${label} is above the S$1 billion per-field limit these calculators accept`,
    ];
  return [];
}

/**
 * Validate a v2 input set. Returns a list of problems (empty = valid).
 * Rejects negative money values, non-finite numbers, invalid ages and
 * withdrawal rates, and unknown scenario ids. Missing optional fields
 * (null) are NOT errors — they are handled as provisional dimensions.
 */
export function validateFreedomScoreV2Inputs(
  inputs: FreedomScoreV2Inputs,
): string[] {
  const errors: string[] = [];

  // Ages.
  if (!Number.isFinite(inputs.currentAge) || inputs.currentAge <= 0)
    errors.push("currentAge must be a positive number");
  else if (!Number.isInteger(inputs.currentAge))
    errors.push("currentAge must be a whole number of years");
  else if (inputs.currentAge < 18 || inputs.currentAge > 100)
    errors.push("currentAge must be between 18 and 100");
  if (!Number.isFinite(inputs.targetFreedomAge) || inputs.targetFreedomAge <= 0)
    errors.push("targetFreedomAge must be a positive number");
  else if (!Number.isInteger(inputs.targetFreedomAge))
    errors.push("targetFreedomAge must be a whole number of years");
  else if (
    Number.isFinite(inputs.currentAge) &&
    inputs.targetFreedomAge <= inputs.currentAge
  )
    errors.push("targetFreedomAge must be after currentAge");
  else if (inputs.targetFreedomAge > 100)
    errors.push("targetFreedomAge must be 100 or younger");
  if (!Number.isFinite(inputs.longevityAge) || inputs.longevityAge <= 0)
    errors.push("longevityAge must be a positive number");
  else if (!Number.isInteger(inputs.longevityAge))
    errors.push("longevityAge must be a whole number of years");
  else if (
    Number.isFinite(inputs.targetFreedomAge) &&
    inputs.longevityAge <= inputs.targetFreedomAge
  )
    errors.push("longevityAge must be after targetFreedomAge");
  // 101 is allowed only as the edge that keeps a target age of 100
  // (current age 99) valid: longevity must be after the target. The
  // projection itself still stops at age 100.
  else if (inputs.longevityAge > 101)
    errors.push("longevityAge must be 101 or younger");

  // Withdrawal rate.
  if (
    !(WITHDRAWAL_RATE_OPTIONS as readonly number[]).includes(
      inputs.withdrawalRate,
    )
  )
    errors.push(
      `withdrawalRate must be one of ${WITHDRAWAL_RATE_OPTIONS.map((r) => `${Number((r * 100).toFixed(1))}%`).join(", ")}`,
    );

  // Real return assumption.
  if (
    isProvided(inputs.realReturnBeforeFreedom) &&
    (inputs.realReturnBeforeFreedom < -0.1 ||
      inputs.realReturnBeforeFreedom > 0.25)
  )
    errors.push("realReturnBeforeFreedom must be between -10% and 25%");

  // Money fields.
  const money: [string, number | null | undefined][] = [
    ["annualIncomeAfterTax", inputs.annualIncomeAfterTax],
    ["monthlyInvestmentContribution", inputs.monthlyInvestmentContribution],
    ["annualRetirementExpenses", inputs.annualRetirementExpenses],
    ["annualEssentialExpenses", inputs.annualEssentialExpenses],
    ["annualCurrentExpenses", inputs.annualCurrentExpenses],
    ["cash", inputs.cash],
    ["savings", inputs.savings],
    ["fixedDeposits", inputs.fixedDeposits],
    ["otherLiquidDeposits", inputs.otherLiquidDeposits],
    ["sgStocks", inputs.sgStocks],
    ["overseasStocks", inputs.overseasStocks],
    ["etfs", inputs.etfs],
    ["reits", inputs.reits],
    ["bonds", inputs.bonds],
    ["unitTrusts", inputs.unitTrusts],
    ["otherMarketableSecurities", inputs.otherMarketableSecurities],
    ["cpf.oa", inputs.cpf?.oa],
    ["cpf.sa", inputs.cpf?.sa],
    ["cpf.ra", inputs.cpf?.ra],
    ["cpf.ma", inputs.cpf?.ma],
    ["cpf.lifeMonthlyPayout", inputs.cpf?.lifeMonthlyPayout],
    ["otherAssets", inputs.otherAssets],
    ["otherLiabilities", inputs.otherLiabilities],
    ["monthlyDebtPayments", inputs.monthlyDebtPayments],
    ["bankInterest", inputs.bankInterest],
    ["bondInterest", inputs.bondInterest],
    ["sustainableDividends", inputs.sustainableDividends],
    ["sustainableReitDistributions", inputs.sustainableReitDistributions],
    ["grossDistributions", inputs.grossDistributions],
    ["returnOfCapital", inputs.returnOfCapital],
  ];
  for (const [label, value] of money) {
    errors.push(...moneyFieldErrors(label, value));
  }
  // otherRecurringPassiveIncome is a NET recurring figure and may be
  // negative: the scenario "less passive income" adjustment applies
  // its delta against total sustainable passive income as an internal
  // offset in this bucket (lib/freedom-score-scenarios.ts), so a
  // negative value here is a legitimate net offset, not corrupt input.
  // It must still be a finite number when provided.
  if (
    inputs.otherRecurringPassiveIncome !== null &&
    inputs.otherRecurringPassiveIncome !== undefined &&
    !Number.isFinite(inputs.otherRecurringPassiveIncome)
  )
    errors.push("otherRecurringPassiveIncome must be a number");

  // CPF object must exist (its fields may individually be null).
  if (!inputs.cpf || typeof inputs.cpf !== "object")
    errors.push("cpf must be an object with oa, sa, ra and ma fields");

  // CPF LIFE commencement age.
  if (isProvided(inputs.cpf?.lifeCommencementAge)) {
    if (!Number.isInteger(inputs.cpf.lifeCommencementAge))
      errors.push("cpf.lifeCommencementAge must be a whole number of years");
    else if (
      inputs.cpf.lifeCommencementAge < 55 ||
      inputs.cpf.lifeCommencementAge > 100
    )
      errors.push("cpf.lifeCommencementAge must be between 55 and 100");
  }

  // Properties.
  if (!Array.isArray(inputs.properties)) {
    errors.push("properties must be an array");
  } else {
    inputs.properties.forEach((p, i) => {
      const prefix = `properties[${i}]`;
      if (!p || typeof p !== "object") {
        errors.push(`${prefix} must be an object`);
        return;
      }
      if (
        p.type !== "owner-occupied" &&
        p.type !== "investment" &&
        p.type !== "other"
      )
        errors.push(`${prefix}.type must be owner-occupied, investment or other`);
      for (const [label, value] of [
        ["marketValue", p.marketValue],
        ["mortgageOutstanding", p.mortgageOutstanding],
        ["monthlyMortgagePayment", p.monthlyMortgagePayment],
        ["monthlyGrossRent", p.monthlyGrossRent],
        ["monthlyOperatingExpenses", p.monthlyOperatingExpenses],
      ] as [string, number | null | undefined][]) {
        errors.push(...moneyFieldErrors(`${prefix}.${label}`, value));
      }
      if (p.salePlan) {
        for (const [label, value] of [
          ["salePrice", p.salePlan.salePrice],
          ["transactionCosts", p.salePlan.transactionCosts],
        ] as [string, number | null | undefined][]) {
          errors.push(...moneyFieldErrors(`${prefix}.salePlan.${label}`, value));
        }
        if (isProvided(p.salePlan.plannedAge)) {
          if (!Number.isInteger(p.salePlan.plannedAge))
            errors.push(
              `${prefix}.salePlan.plannedAge must be a whole number of years`,
            );
          else if (
            Number.isFinite(inputs.currentAge) &&
            p.salePlan.plannedAge <= inputs.currentAge
          )
            errors.push(
              `${prefix}.salePlan.plannedAge must be after currentAge`,
            );
          else if (p.salePlan.plannedAge > 100)
            errors.push(`${prefix}.salePlan.plannedAge must be 100 or younger`);
        }
      }
    });
  }

  // Flexibility scenarios.
  if (!isFlexibilityScenarioId(inputs.selectedScenario))
    errors.push(
      "selectedScenario must be one of full-time, part-time, self-employment, career-break, complete-retirement",
    );
  if (inputs.scenarioIncomes && typeof inputs.scenarioIncomes === "object") {
    for (const [id, value] of Object.entries(inputs.scenarioIncomes)) {
      if (!isFlexibilityScenarioId(id))
        errors.push(`scenarioIncomes has unknown scenario id "${id}"`);
      errors.push(...moneyFieldErrors(`scenarioIncomes.${id}`, value));
    }
  } else if (inputs.scenarioIncomes !== undefined) {
    errors.push("scenarioIncomes must be an object");
  }

  return errors;
}

/* ------------------------------------------------------------------ */
/* Asset classification                                                */
/* ------------------------------------------------------------------ */

/** Cash + savings + fixed deposits + other liquid deposits; null when none provided. */
export function liquidAssetsV2(inputs: FreedomScoreV2Inputs): number | null {
  return sumProvided([
    inputs.cash,
    inputs.savings,
    inputs.fixedDeposits,
    inputs.otherLiquidDeposits,
  ]);
}

/** Listed investments at current market value; null when none provided. */
export function listedInvestmentsV2(
  inputs: FreedomScoreV2Inputs,
): number | null {
  return sumProvided([
    inputs.sgStocks,
    inputs.overseasStocks,
    inputs.etfs,
    inputs.reits,
    inputs.bonds,
    inputs.unitTrusts,
    inputs.otherMarketableSecurities,
  ]);
}

/** Accessible investable capital = liquid + listed; null when both missing. */
export function accessibleInvestableAssetsV2(
  inputs: FreedomScoreV2Inputs,
): number | null {
  return sumProvided([liquidAssetsV2(inputs), listedInvestmentsV2(inputs)]);
}

/** Accessible capital net of non-property liabilities — the capital
 * that can actually fund freedom. Property mortgages are NOT
 * deducted here: they are already netted in property equity, and
 * equity is not part of accessible capital, so deducting them again
 * would double-count. Missing otherLiabilities is treated as S$0
 * (callers surface that assumption); missing accessible capital
 * stays missing. Can be negative when debts exceed accessible
 * assets. */
export function netAccessibleInvestableAssetsV2(
  inputs: FreedomScoreV2Inputs,
): number | null {
  const accessible = accessibleInvestableAssetsV2(inputs);
  if (!isProvided(accessible)) return null;
  return accessible - (inputs.otherLiabilities ?? 0);
}

/** Total CPF balances (OA + SA + RA + MA); null when none provided. CPF is never accessible capital. */
export function cpfTotalV2(inputs: FreedomScoreV2Inputs): number | null {
  return sumProvided([
    inputs.cpf?.oa,
    inputs.cpf?.sa,
    inputs.cpf?.ra,
    inputs.cpf?.ma,
  ]);
}

/** Classify one property: equity, annual net rental, net sale proceeds. */
export function classifyPropertyV2(p: PropertyInput): PropertyResult {
  // Missing mortgage is NOT a zero mortgage: equity is unknown until
  // both figures are provided (enter S$0 for a mortgage-free home).
  // Treating it as zero overstated net worth at the full value.
  const equity =
    isProvided(p.marketValue) && isProvided(p.mortgageOutstanding)
      ? p.marketValue - p.mortgageOutstanding
      : null;
  const grossRent = annualise(p.monthlyGrossRent) ?? 0;
  const operating = annualise(p.monthlyOperatingExpenses) ?? 0;
  const annualNetRental = grossRent - operating;
  const netSaleProceeds =
    p.salePlan &&
    isProvided(p.salePlan.salePrice) &&
    isProvided(p.mortgageOutstanding)
      ? p.salePlan.salePrice -
        p.mortgageOutstanding -
        (p.salePlan.transactionCosts ?? 0)
      : null;
  return {
    type: p.type,
    marketValue: p.marketValue ?? null,
    mortgageOutstanding: p.mortgageOutstanding ?? null,
    equity,
    annualNetRental,
    netSaleProceeds,
    plannedSaleAge: p.salePlan?.plannedAge ?? null,
  };
}

/* ------------------------------------------------------------------ */
/* Passive income                                                      */
/* ------------------------------------------------------------------ */

/**
 * Sustainable passive income = bank interest + bond interest +
 * sustainable dividends + sustainable REIT distributions + net rental
 * income + other recurring passive income. Return of capital is
 * excluded; gross distributions are tracked separately, never added.
 * Returns null when every component is missing.
 */
export function sustainablePassiveIncomeV2(
  inputs: FreedomScoreV2Inputs,
  propertyResults?: PropertyResult[],
): number | null {
  const props = propertyResults ?? inputs.properties.map(classifyPropertyV2);
  const netRental = props.reduce((sum, p) => sum + p.annualNetRental, 0);
  const hasRentalInput = inputs.properties.some(
    (p) => isProvided(p.monthlyGrossRent) || isProvided(p.monthlyOperatingExpenses),
  );
  return sumProvided([
    inputs.bankInterest,
    inputs.bondInterest,
    inputs.sustainableDividends,
    inputs.sustainableReitDistributions,
    hasRentalInput ? netRental : null,
    inputs.otherRecurringPassiveIncome,
  ]);
}

/* ------------------------------------------------------------------ */
/* Freedom Number                                                      */
/* ------------------------------------------------------------------ */

/**
 * Freedom Number = annualRetirementExpenses / withdrawalRate.
 * Returns null when retirement expenses are missing. The withdrawal
 * rate is a user-selected assumption (default 4%). Passive income is
 * deliberately NOT netted out here — see the module header.
 */
export function freedomNumberV2(
  inputs: FreedomScoreV2Inputs,
): number | null {
  if (!isProvided(inputs.annualRetirementExpenses)) return null;
  // Zero retirement spending has no meaningful Freedom Number (the
  // Basic Freedom Check treats it the same way): null, never 0 — a
  // S$0 target would otherwise read as fully funded everywhere.
  if (inputs.annualRetirementExpenses <= 0) return null;
  return inputs.annualRetirementExpenses / inputs.withdrawalRate;
}

/* ------------------------------------------------------------------ */
/* Coverage, resilience and accumulation inputs                        */
/* ------------------------------------------------------------------ */

/** sustainablePassiveIncome / annualRetirementExpenses (uncapped), or null. */
export function lifestyleCoverageV2(
  sustainablePassiveIncome: number | null,
  annualRetirementExpenses: number | null,
): number | null {
  if (!isProvided(sustainablePassiveIncome)) return null;
  if (!isProvided(annualRetirementExpenses)) return null;
  // Zero retirement spending: coverage is not calculable (see
  // freedomNumberV2), never a fabricated 100% or 0%.
  if (annualRetirementExpenses <= 0) return null;
  return sustainablePassiveIncome / annualRetirementExpenses;
}

/** sustainablePassiveIncome / annualEssentialExpenses (uncapped), or null. */
export function essentialCoverageV2(
  sustainablePassiveIncome: number | null,
  annualEssentialExpenses: number | null,
): number | null {
  if (!isProvided(sustainablePassiveIncome)) return null;
  if (!isProvided(annualEssentialExpenses)) return null;
  if (annualEssentialExpenses <= 0)
    return sustainablePassiveIncome > 0 ? 1 : 0;
  return sustainablePassiveIncome / annualEssentialExpenses;
}

/** Months of essential expenses liquid assets cover (liquid only — never stocks or CPF), or null. */
export function emergencyFundMonthsV2(
  liquidAssets: number | null,
  annualEssentialExpenses: number | null,
): number | null {
  if (!isProvided(liquidAssets)) return null;
  if (!isProvided(annualEssentialExpenses)) return null;
  const monthly = annualEssentialExpenses / 12;
  if (monthly <= 0) {
    // Essential expenses explicitly S$0: any liquid buffer is a full
    // buffer (the true month count is unbounded — capped at the
    // 12-month target so no Infinity reaches the UI), and no liquid
    // assets is a real zero buffer. Both are complete answers, never
    // a missing score.
    return liquidAssets > 0 ? RESILIENCE_TARGET_MONTHS : 0;
  }
  return liquidAssets / monthly;
}

/** (annualIncomeAfterTax − annualCurrentExpenses) / annualIncomeAfterTax, or null when inputs missing. */
export function savingsRateV2(
  annualIncomeAfterTax: number | null,
  annualCurrentExpenses: number | null,
): number | null {
  if (!isProvided(annualIncomeAfterTax)) return null;
  if (annualIncomeAfterTax <= 0) return null;
  if (!isProvided(annualCurrentExpenses)) return null;
  return (annualIncomeAfterTax - annualCurrentExpenses) / annualIncomeAfterTax;
}

/** Annual amount being invested while working: income + sustainable passive − current expenses, or null. */
export function annualNetInvestmentV2(
  annualIncomeAfterTax: number | null,
  sustainablePassiveIncome: number | null,
  annualCurrentExpenses: number | null,
): number | null {
  if (!isProvided(annualIncomeAfterTax) && !isProvided(sustainablePassiveIncome))
    return null;
  if (!isProvided(annualCurrentExpenses)) return null;
  return (
    (annualIncomeAfterTax ?? 0) +
    (sustainablePassiveIncome ?? 0) -
    annualCurrentExpenses
  );
}

/* ------------------------------------------------------------------ */
/* Calc-fix: monthly surplus, contribution mismatch, FI status,       */
/* definitive-score completeness                                       */
/* ------------------------------------------------------------------ */

/** Monthly surplus = monthly income after tax − monthly expenses, or null when either is missing. */
export function monthlySurplusV2(
  annualIncomeAfterTax: number | null,
  annualCurrentExpenses: number | null,
): number | null {
  if (!isProvided(annualIncomeAfterTax)) return null;
  if (!isProvided(annualCurrentExpenses)) return null;
  return (annualIncomeAfterTax - annualCurrentExpenses) / 12;
}

const formatSgd = (value: number): string => {
  const rounded = Math.round(value);
  // Sign before the currency ("-S$400,000", never "S$-400,000" when
  // debts exceed assets). Normalise -0 (e.g. -0.4 rounds to -0) so
  // it never shows "-S$0".
  return rounded < 0
    ? `-S$${Math.abs(rounded).toLocaleString("en-SG")}`
    : `S$${rounded.toLocaleString("en-SG")}`;
};

/**
 * A ratio as a whole-percent string for reason text. Below 100% the
 * display is capped at 99% — 99.96% must not round up to a "100%"
 * the figures have not reached. Very negative ratios floor at -100%
 * so a tiny denominator cannot produce a five-digit percent.
 */
const formatRatioPercent = (ratio: number): string => {
  const pct = ratio * 100;
  const capped = ratio < 1 ? Math.min(pct, 99) : pct;
  return Math.max(capped, -100).toFixed(0);
};

/**
 * Compare the monthly investment contribution with the monthly
 * surplus. The contribution is a separate figure from the surplus:
 * contribution > surplus means the user is investing more than their
 * surplus (the extra comes from somewhere not entered here — savings,
 * passive income or other sources); contribution < surplus means part
 * of the surplus is not invested. A difference within one cent counts
 * as a match (monthly figures are derived from annual ones, so exact
 * binary equality is not reliable).
 */
export function contributionMismatchV2(
  monthlyInvestmentContribution: number | null | undefined,
  monthlySurplus: number | null,
): ContributionMismatch {
  if (!isProvided(monthlyInvestmentContribution))
    return { status: "not-provided", monthlyDifference: null, explanation: null };
  if (!isProvided(monthlySurplus))
    return {
      status: "not-comparable",
      monthlyDifference: null,
      explanation:
        "A monthly investment contribution was provided, but income or expenses were not, so it cannot be compared with the monthly surplus.",
    };
  const difference = monthlyInvestmentContribution - monthlySurplus;
  if (Math.abs(difference) < 0.01)
    return {
      status: "match",
      monthlyDifference: difference,
      explanation: `Your monthly investment of ${formatSgd(monthlyInvestmentContribution)} matches your monthly surplus of ${formatSgd(monthlySurplus)}.`,
    };
  if (difference > 0)
    return {
      status: "investing-more-than-surplus",
      monthlyDifference: difference,
      explanation: `You invest ${formatSgd(monthlyInvestmentContribution)} a month but your monthly surplus is ${formatSgd(monthlySurplus)} — ${formatSgd(difference)} a month more than the surplus from income less expenses. The extra may come from savings, passive income or other sources not entered here.`,
    };
  return {
    status: "part-of-surplus-not-invested",
    monthlyDifference: difference,
    explanation: `You invest ${formatSgd(monthlyInvestmentContribution)} a month of a ${formatSgd(monthlySurplus)} monthly surplus — ${formatSgd(-difference)} a month of the surplus is not invested.`,
  };
}

/**
 * Current FI status, from ASSETS only — never from flow (calc-fix).
 *
 * - Achieved (label "Achieved"): accessible investable assets ≥
 *   Freedom Number.
 * - In Progress (status id "approaching"): Freedom Ratio ≥
 *   FI_APPROACHING_THRESHOLD (0.5) but below 1 — half the Freedom
 *   Number is funded, a meaningful milestone; the remaining gap is
 *   still material.
 * - Not Yet Achieved (status id "building"): Freedom Ratio below 0.5
 *   (including an explicit zero asset balance — a provided zero is a
 *   real answer, not missing).
 * - Insufficient Information: accessible assets OR annual retirement
 *   expenses are missing. Missing is never treated as zero, so a
 *   missing balance can never produce Building, and a high savings
 *   rate or surplus alone can never produce Achieved.
 *
 * The status is always "subject to assumptions": the Freedom Number
 * rests on the selected withdrawal rate and the retirement expenses
 * entered.
 */
export function freedomFiStatusV2(
  accessibleInvestableAssets: number | null,
  annualRetirementExpenses: number | null,
  withdrawalRate: WithdrawalRate,
  otherLiabilities?: number | null,
): FreedomFiStatus {
  // accessibleInvestableAssets here is NET of otherLiabilities when
  // called from calculateFreedomScoreV2; the note keeps that visible.
  const debtNote =
    isProvided(otherLiabilities) && otherLiabilities > 0
      ? ` Capital is net of ${formatSgd(otherLiabilities)} of other liabilities (non-property debt).`
      : "";
  // Zero retirement spending is not calculable (no Freedom Number),
  // exactly like missing spending — never a S$0 target that reads as
  // achieved or building depending on the asset balance.
  const freedomNumber =
    isProvided(annualRetirementExpenses) && annualRetirementExpenses > 0
      ? annualRetirementExpenses / withdrawalRate
      : null;
  if (!isProvided(accessibleInvestableAssets) || !isProvided(freedomNumber)) {
    const missing = [
      ...(!isProvided(accessibleInvestableAssets)
        ? ["accessible investable assets"]
        : []),
      ...(!isProvided(annualRetirementExpenses)
        ? ["annual retirement expenses"]
        : annualRetirementExpenses <= 0
          ? ["retirement spending above S$0"]
          : []),
    ];
    return {
      status: "insufficient-information",
      label: "Insufficient Information",
      freedomRatio: null,
      accessibleInvestableAssets,
      freedomNumber,
      annualRetirementExpenses,
      approachingThreshold: FI_APPROACHING_THRESHOLD,
      reason: `Financial independence cannot be assessed yet — missing: ${missing.join(", ")}. Provide your cash and investments and your retirement expenses before any FI assessment.`,
    };
  }
  const freedomRatio = accessibleInvestableAssets / freedomNumber;
  if (freedomRatio >= 1)
    return {
      status: "achieved",
      label: "Achieved",
      freedomRatio,
      accessibleInvestableAssets,
      freedomNumber,
      annualRetirementExpenses,
      approachingThreshold: FI_APPROACHING_THRESHOLD,
      reason: `Accessible investable assets of ${formatSgd(accessibleInvestableAssets)} meet or exceed the Freedom Number of ${formatSgd(freedomNumber)} (Freedom Ratio ${freedomRatio.toFixed(2)}) under the selected withdrawal rate of ${(withdrawalRate * 100).toFixed(1)}%. This is subject to the assumptions entered — it describes the position today, not a guarantee.${debtNote}`,
    };
  if (freedomRatio >= FI_APPROACHING_THRESHOLD)
    return {
      status: "approaching",
      label: "In Progress",
      freedomRatio,
      accessibleInvestableAssets,
      freedomNumber,
      annualRetirementExpenses,
      approachingThreshold: FI_APPROACHING_THRESHOLD,
      reason: `Accessible investable assets of ${formatSgd(accessibleInvestableAssets)} cover ${formatRatioPercent(freedomRatio)}% of the Freedom Number of ${formatSgd(freedomNumber)} — at least half funded, but not yet reached.${debtNote}`,
    };
  return {
    status: "building",
    label: "Not Yet Achieved",
    freedomRatio,
    accessibleInvestableAssets,
    freedomNumber,
    annualRetirementExpenses,
    approachingThreshold: FI_APPROACHING_THRESHOLD,
    reason: `Accessible investable assets of ${formatSgd(accessibleInvestableAssets)} cover ${formatRatioPercent(freedomRatio)}% of the Freedom Number of ${formatSgd(freedomNumber)} — less than half funded, so there is still a material gap to close.${debtNote}`,
  };
}

/**
 * What counts as a "required" dimension for a definitive overall
 * score (calc-fix decision, documented here so the UI can rely on it):
 *
 * - Financial Progress, Passive Income and Resilience are ALWAYS
 *   required: they are the asset, income and buffer facts the
 *   assessment rests on. If any of them is incomplete, the score is
 *   provisional — never final, never comparable with a definitive
 *   score.
 * - Accumulation is required when annual income is provided and above
 *   zero. When income is exactly zero the dimension is NOT APPLICABLE
 *   (financially independent / retired — there is no employment income
 *   to save from) and does not block a definitive score; its 10%
 *   weight is not redistributed, so such a score caps at 90. When
 *   income is missing, accumulation is required-but-missing and blocks.
 * - Flexibility is required only when the user has provided scenario
 *   income for the selected scenario (they engaged with it). When no
 *   scenario income was provided it is supplementary: it does not
 *   block a definitive score, but it is listed in
 *   `supplementaryIncompleteDimensions` so the UI can still show it
 *   as incomplete.
 *
 * A definitive score is therefore final for the inputs given, and
 * `score.provisional` is exactly its negation — a score is never
 * both provisional and definitive. Supplementary incomplete or
 * not-applicable dimensions are listed separately and do not make a
 * definitive score provisional.
 */
export function definitiveScoreAssessment(
  inputs: FreedomScoreV2Inputs,
  dimensions: DimensionResult[],
): ScoreCompleteness {
  const byId = new Map(dimensions.map((d) => [d.id, d]));
  const required: DimensionResult["id"][] = [
    "financial-progress",
    "passive-income",
    "resilience",
  ];
  // Accumulation: required when there is income to save from.
  if (isProvided(inputs.annualIncomeAfterTax) && inputs.annualIncomeAfterTax > 0)
    required.push("accumulation");
  else if (!isProvided(inputs.annualIncomeAfterTax))
    required.push("accumulation");
  // Flexibility: required only when scenario income was provided.
  const selectedIncome =
    inputs.scenarioIncomes?.[inputs.selectedScenario] ?? null;
  if (isProvided(selectedIncome)) required.push("flexibility");

  const missingRequired = required.filter(
    (id) => byId.get(id)?.status !== "complete",
  );
  const completeRequired = required.length - missingRequired.length;
  const completenessPercent =
    required.length === 0
      ? 100
      : Math.round((completeRequired / required.length) * 100);
  const supplementaryIncomplete = dimensions
    .filter(
      (d) => !required.includes(d.id) && d.status !== "complete",
    )
    .map((d) => d.id);
  return {
    definitive: missingRequired.length === 0,
    requiredDimensions: required,
    missingRequiredDimensions: missingRequired,
    supplementaryIncompleteDimensions: supplementaryIncomplete,
    completenessPercent,
  };
}

/* ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ */
/* Financial Independence Profile (spec §10, Freedom Score 2.0       */
/* Phase 1)                                                            */
/* ------------------------------------------------------------------ */

/**
 * Map a capital-based FiStatusId to the profile's four labels
 * (Decision 7). Only the label changes — the thresholds are the
 * engine's own: approaching (Freedom Ratio ≥ 0.5) is In Progress,
 * building (ratio < 0.5) is Not Yet Achieved. The status ids are
 * frozen (see the FiStatusId comment); this mapping is label-only.
 */
export function fiClassificationStatusFromFiStatus(
  status: FiStatusId,
): FiClassificationStatus {
  switch (status) {
    case "achieved":
      return "achieved";
    case "approaching":
      return "in-progress";
    case "building":
      return "not-yet-achieved";
    case "insufficient-information":
      return "insufficient-information";
  }
}

/** A. Capital-based FI — freedomFiStatusV2 re-expressed in the
 *  profile's four labels (Decision 7). The status id, thresholds and
 *  reason are the engine's own; only the displayed label follows the
 *  spec §10 vocabulary. */
export function capitalBasedFiClassification(
  fiStatus: FreedomFiStatus,
): CapitalBasedFi {
  return {
    id: "capital-based",
    label: "Capital-based FI",
    status: fiClassificationStatusFromFiStatus(fiStatus.status),
    freedomRatio: fiStatus.freedomRatio,
    accessibleInvestableAssets: fiStatus.accessibleInvestableAssets,
    freedomNumber: fiStatus.freedomNumber,
    reason: fiStatus.reason,
  };
}

/**
 * B. Passive Income FI — binary coverage test (Decision 9): the
 *  sustainable passive income covers the annual retirement expenses
 *  (coverage ≥ 1) or it does not. Return of capital is excluded from
 *  the sustainable total before the test (lifestyleCoverageV2), so a
 *  temporarily high gross distribution can never classify. Half
 *  coverage (≥ 0.5) is In Progress, mirroring the capital rule.
 *  This tests the income leg only — liquidity and liabilities are
 *  assessed under Work-optional FI.
 */
export function passiveIncomeFiClassification(
  sustainablePassiveIncome: number | null,
  annualRetirementExpenses: number | null,
): PassiveIncomeFi {
  const coverage = lifestyleCoverageV2(
    sustainablePassiveIncome,
    annualRetirementExpenses,
  );
  if (!isProvided(coverage)) {
    const missing = [
      ...(!isProvided(sustainablePassiveIncome)
        ? ["sustainable passive income"]
        : []),
      ...(!isProvided(annualRetirementExpenses)
        ? ["annual retirement expenses"]
        : annualRetirementExpenses <= 0
          ? ["retirement spending above S$0"]
          : []),
    ];
    return {
      id: "passive-income",
      label: "Passive Income FI",
      status: "insufficient-information",
      coverage: null,
      reason: `Passive Income FI cannot be assessed yet — ${missing.join(", ")} not provided.`,
    };
  }
  const income = formatSgd(sustainablePassiveIncome as number);
  const expenses = formatSgd(annualRetirementExpenses as number);
  const percent = formatRatioPercent(coverage);
  if (coverage >= 1) {
    return {
      id: "passive-income",
      label: "Passive Income FI",
      status: "achieved",
      coverage,
      reason: `Sustainable passive income of ${income} a year covers ${percent}% of your annual retirement expenses of ${expenses} — your lifestyle is covered without employment income, from sustainable income only (return of capital excluded). This covers the income test only — liquidity and liabilities are assessed under Work-optional FI.`,
    };
  }
  if (coverage >= FI_IN_PROGRESS_THRESHOLD) {
    return {
      id: "passive-income",
      label: "Passive Income FI",
      status: "in-progress",
      coverage,
      reason: `Sustainable passive income of ${income} a year covers ${percent}% of your annual retirement expenses of ${expenses} — more than half your lifestyle is covered without employment income.`,
    };
  }
  return {
    id: "passive-income",
    label: "Passive Income FI",
    status: "not-yet-achieved",
    coverage,
    reason: `Sustainable passive income of ${income} a year covers ${percent}% of your annual retirement expenses of ${expenses} — less than half your lifestyle is covered without employment income.`,
  };
}

/**
 * C. Coast FI — accessible assets, growing at the real return with
 *  ZERO further contributions, reach the Freedom Number by the
 *  target freedom age (Decision 8). Implemented by re-running the
 *  projected-age simulation with contributions forced to 0; CPF LIFE
 *  payouts and planned property sales are included exactly as the
 *  projection includes them (future income / planned asset changes,
 *  not contributions). The coast age is the first age the
 *  zero-contribution projection reaches the Freedom Number.
 */
export function coastFiClassification(
  inputs: FreedomScoreV2Inputs,
  derived: {
    accessibleInvestableAssets: number | null;
    sustainablePassiveIncome: number | null;
    freedomNumber: number | null;
    propertyResults: PropertyResult[];
  },
): CoastFi {
  const { projected } = simulateProjectedFreedomAge(inputs, derived, {
    zeroContributions: true,
  });
  if (projected.status === "already-covered") {
    return {
      id: "coast",
      label: "Coast FI",
      status: "achieved",
      coastAge: projected.age,
      projection: projected,
      reason:
        "Coast FI is achieved — accessible investable assets already meet the Freedom Number, so no further contributions are needed.",
    };
  }
  if (projected.status === "projected") {
    if (projected.age !== null && projected.age <= inputs.targetFreedomAge) {
      const saleNote = derived.propertyResults.some(
        (pr) => isProvided(pr.netSaleProceeds) && isProvided(pr.plannedSaleAge),
      )
        ? " This includes the planned property sale proceeds at the planned age — without the sale the date would be later."
        : "";
      const cpfNote =
        isProvided(inputs.cpf?.lifeMonthlyPayout) &&
        isProvided(inputs.cpf?.lifeCommencementAge)
          ? ` CPF LIFE payouts from age ${inputs.cpf.lifeCommencementAge} are included as future income.`
          : "";
      return {
        id: "coast",
        label: "Coast FI",
        status: "achieved",
        coastAge: projected.age,
        projection: projected,
        reason: `Coast FI is achieved — existing accessible assets (net of other liabilities) grow to the Freedom Number by age ${projected.age} with no further contributions, at or before your target age of ${inputs.targetFreedomAge}.${saleNote}${cpfNote}`,
      };
    }
    return {
      id: "coast",
      label: "Coast FI",
      status: "not-yet-achieved",
      coastAge: projected.age,
      projection: projected,
      reason: `Coast FI is not yet achieved — with no further contributions, existing accessible assets reach the Freedom Number at age ${projected.age}, after your target age of ${inputs.targetFreedomAge}.`,
    };
  }
  // not-projected: distinguish "cannot be assessed" (a required
  // input is missing) from "assessed and never reached".
  const missing = [
    ...(!isProvided(derived.freedomNumber)
      ? [
          isProvided(inputs.annualRetirementExpenses) &&
          inputs.annualRetirementExpenses <= 0
            ? "retirement spending above S$0 (for the Freedom Number)"
            : "annual retirement expenses (for the Freedom Number)",
        ]
      : []),
    ...(!isProvided(derived.accessibleInvestableAssets)
      ? ["accessible investable assets"]
      : []),
    ...(!isProvided(inputs.realReturnBeforeFreedom)
      ? ["a real return assumption"]
      : []),
  ];
  if (missing.length > 0) {
    return {
      id: "coast",
      label: "Coast FI",
      status: "insufficient-information",
      coastAge: null,
      projection: projected,
      reason: `Coast FI cannot be assessed yet — ${missing.join(", ")} not provided.`,
    };
  }
  return {
    id: "coast",
    label: "Coast FI",
    status: "not-yet-achieved",
    coastAge: null,
    projection: projected,
    reason:
      "Coast FI is not yet achieved — with no further contributions, existing accessible assets do not reach the Freedom Number by the longevity age under these assumptions.",
  };
}

/** The Partial FI milestone band for a coverage value (Decision 9).
 *  Band edges are inclusive at the top: exactly 75% is "75–100%". */
export function partialFiBandForCoverage(
  coverage: number,
): PartialFiBand {
  if (coverage >= 1) return "100% or more";
  if (coverage >= 0.75) return "75–100%";
  if (coverage >= 0.5) return "50–75%";
  if (coverage >= 0.25) return "25–50%";
  if (coverage > 0) return "Under 25%";
  return "0%";
}

/**
 * D. Partial FI — the extent to which ALL non-employment resources
 *  cover lifestyle expenses, as a milestone band rather than a
 *  binary verdict (Decision 9). Non-employment resources =
 *  sustainable passive income (which already includes net rental) +
 *  expected CPF LIFE payout. The band is what makes this distinct
 *  from B: B asks "covered or not", D asks "how far". Any positive
 *  coverage is In Progress; 0% is Not Yet Achieved.
 */
export function partialFiClassification(
  sustainablePassiveIncome: number | null,
  cpfLifeAnnualPayout: number | null,
  annualRetirementExpenses: number | null,
  timing?: {
    currentAge: number;
    cpfLifeCommencementAge: number | null;
  },
): PartialFi {
  // CPF LIFE only counts toward TODAY's coverage once it is actually
  // in payment. A future payout (commencement after the current
  // age, or timing not provided) is reported separately in the
  // reason — it must not make Partial FI "achieved" today.
  const cpfLifeInPayment =
    isProvided(cpfLifeAnnualPayout) &&
    timing !== undefined &&
    isProvided(timing.cpfLifeCommencementAge) &&
    timing.cpfLifeCommencementAge <= timing.currentAge;
  const futureCpfLife =
    isProvided(cpfLifeAnnualPayout) && !cpfLifeInPayment
      ? cpfLifeAnnualPayout
      : null;
  const numerator = sumProvided([
    sustainablePassiveIncome,
    cpfLifeInPayment ? cpfLifeAnnualPayout : null,
  ]);
  const coverage =
    !isProvided(numerator) ||
    !isProvided(annualRetirementExpenses) ||
    annualRetirementExpenses <= 0
      ? null
      : numerator / annualRetirementExpenses;
  if (!isProvided(coverage)) {
    const missing = [
      ...(!isProvided(numerator)
        ? ["sustainable passive income or a CPF LIFE payout"]
        : []),
      ...(!isProvided(annualRetirementExpenses)
        ? ["annual retirement expenses"]
        : annualRetirementExpenses <= 0
          ? ["retirement spending above S$0"]
          : []),
    ];
    return {
      id: "partial",
      label: "Partial FI",
      status: "insufficient-information",
      coverage: null,
      band: null,
      reason: `Partial FI cannot be assessed yet — ${missing.join(", ")} not provided.${
        isProvided(futureCpfLife)
          ? ` Expected CPF LIFE of ${formatSgd(futureCpfLife)} a year is not counted until it is in payment.`
          : ""
      }`,
    };
  }
  const band = partialFiBandForCoverage(coverage);
  const total = formatSgd(numerator as number);
  const expenses = formatSgd(annualRetirementExpenses as number);
  const percent = formatRatioPercent(coverage);
  const composition =
    isProvided(sustainablePassiveIncome) && cpfLifeInPayment
      ? ` (sustainable passive income ${formatSgd(sustainablePassiveIncome)} + CPF LIFE in payment ${formatSgd(cpfLifeAnnualPayout as number)} a year)`
      : cpfLifeInPayment
        ? ` (CPF LIFE in payment ${formatSgd(cpfLifeAnnualPayout as number)} a year)`
        : ` (sustainable passive income ${formatSgd(sustainablePassiveIncome as number)} a year)`;
  const futureNote = isProvided(futureCpfLife)
    ? ` Expected CPF LIFE of ${formatSgd(futureCpfLife)} a year${
        timing && isProvided(timing.cpfLifeCommencementAge)
          ? ` from age ${timing.cpfLifeCommencementAge}`
          : ""
      } is not counted in today's coverage — it starts later.`
    : "";
  if (coverage >= 1) {
    return {
      id: "partial",
      label: "Partial FI",
      status: "achieved",
      coverage,
      band,
      reason: `Non-employment resources of ${total} a year${composition} cover ${percent}% of your annual retirement expenses of ${expenses} — your lifestyle is fully covered without employment income.${futureNote}`,
    };
  }
  if (coverage > 0) {
    return {
      id: "partial",
      label: "Partial FI",
      status: "in-progress",
      coverage,
      band,
      reason: `Non-employment resources of ${total} a year${composition} cover ${percent}% of your annual retirement expenses of ${expenses} — band ${band}.${futureNote}`,
    };
  }
  return {
    id: "partial",
    label: "Partial FI",
    status: "not-yet-achieved",
    coverage,
    band,
    reason: `No non-employment resources cover your annual retirement expenses of ${expenses} — band ${band}.${futureNote}`,
  };
}

/**
 * E. Work-optional FI — a conjunction (Decision 11): the user can
 *  reduce or leave employment only when ALL THREE legs pass.
 *  - Capital/age leg: capital-based FI achieved OR projected Freedom
 *    Age ≤ target age.
 *  - Resilience leg: the resilience dimension complete at a full
 *    score (100 = 12 months of essential spending).
 *  - Debt leg: the debt-obligation ratio strictly below 0.4.
 *  Any single leg failing fails the classification. A leg that
 *  cannot be evaluated (missing inputs) leaves the verdict open
 *  unless another leg already fails — then the verdict is Not Yet
 *  Achieved, because one leg is already known to fail. When no leg
 *  fails and the capital/age leg passes, the verdict is In Progress
 *  (another leg is still unknown); when the capital/age leg itself
 *  is unknown and nothing fails, the verdict is Insufficient
 *  Information.
 */
export function workOptionalFiClassification(args: {
  fiStatus: FreedomFiStatus;
  projectedFreedomAge: ProjectedFreedomAgeV2;
  resilienceDimension: DimensionResult;
  emergencyFundMonths: number | null;
  debtRatio: number | null;
  targetFreedomAge: number;
}): WorkOptionalFi {
  const capitalOrAge: WorkOptionalLeg =
    args.fiStatus.status === "achieved"
      ? {
          passed: true,
          detail:
            "Capital-based FI is achieved — accessible assets already meet the Freedom Number.",
        }
      : isProvided(args.projectedFreedomAge.age) &&
          args.projectedFreedomAge.age <= args.targetFreedomAge
        ? {
            passed: true,
            detail: `Projected Freedom Age ${args.projectedFreedomAge.age} is at or before your target age of ${args.targetFreedomAge}.`,
          }
        : args.fiStatus.status === "insufficient-information" ||
            !isProvided(args.projectedFreedomAge.age)
          ? {
              passed: null,
              detail:
                "The capital or age leg cannot be assessed yet — accessible assets or a projected Freedom Age were not provided.",
            }
          : {
              passed: false,
              detail: `Projected Freedom Age ${args.projectedFreedomAge.age} is after your target age of ${args.targetFreedomAge}, and capital-based FI is not yet achieved.`,
            };

  const resilience: WorkOptionalLeg =
    args.resilienceDimension.status === "complete" &&
    isProvided(args.resilienceDimension.score)
      ? args.resilienceDimension.score >=
        WORK_OPTIONAL_RESILIENCE_SCORE_THRESHOLD
        ? {
            passed: true,
            detail:
              "Resilience is complete at a full score (100) — liquid assets cover at least 12 months of essential spending.",
          }
        : {
            passed: false,
            detail: `Resilience scores ${args.resilienceDimension.score.toFixed(0)} of 100 — liquid assets cover ${(args.emergencyFundMonths ?? 0).toFixed(1)} months of essential spending, below the full 12-month buffer required.`,
          }
      : {
          passed: null,
          detail:
            "The resilience leg cannot be assessed yet — liquid assets or essential expenses were not provided.",
        };

  const debt: WorkOptionalLeg = !isProvided(args.debtRatio)
    ? {
        passed: null,
        detail:
          "The debt leg cannot be assessed yet — monthly debt payments or recurring household income were not provided.",
      }
    : args.debtRatio < WORK_OPTIONAL_DEBT_RATIO_THRESHOLD
      ? {
          passed: true,
          detail: `Monthly debt payments are ${(args.debtRatio * 100).toFixed(1)}% of recurring household income — below the 40% limit.`,
        }
      : {
          passed: false,
          detail: `Monthly debt payments are ${(args.debtRatio * 100).toFixed(1)}% of recurring household income — at or above the 40% limit.`,
        };

  const legs = { capitalOrAge, resilience, debt };
  const legValues = [capitalOrAge.passed, resilience.passed, debt.passed];
  const status: FiClassificationStatus = legValues.every(
    (passed) => passed === true,
  )
    ? "achieved"
    : legValues.some((passed) => passed === false)
      ? "not-yet-achieved"
      : capitalOrAge.passed === true
        ? "in-progress"
        : "insufficient-information";

  return {
    id: "work-optional",
    label: "Work-optional FI",
    status,
    legs,
    reason: [capitalOrAge.detail, resilience.detail, debt.detail].join(" "),
  };
}

/**
 * F. Financial Resilience — a standalone classification of the
 *  liquidity buffer (spec §10), kept separate from financial
 *  independence: a full buffer does not make someone independent,
 *  and independence without a buffer is still fragile. Thresholds:
 *  Achieved ≥ 12 months (RESILIENCE_TARGET_MONTHS), In Progress ≥ 3
 *  months (RESILIENCE_MIN_MONTHS — the conventional minimum
 *  emergency buffer), Not Yet Achieved < 3 months.
 */
export function resilienceClassification(
  emergencyFundMonths: number | null,
): ResilienceFi {
  if (!isProvided(emergencyFundMonths)) {
    return {
      id: "resilience",
      label: "Financial Resilience",
      status: "insufficient-information",
      emergencyFundMonths: null,
      reason:
        "Financial resilience cannot be assessed yet — liquid assets or essential expenses were not provided.",
    };
  }
  const months = emergencyFundMonths.toFixed(1);
  if (emergencyFundMonths >= RESILIENCE_TARGET_MONTHS) {
    return {
      id: "resilience",
      label: "Financial Resilience",
      status: "achieved",
      emergencyFundMonths,
      reason: `Liquid assets cover ${months} months of essential spending — a full 12-month buffer.`,
    };
  }
  if (emergencyFundMonths >= RESILIENCE_MIN_MONTHS) {
    return {
      id: "resilience",
      label: "Financial Resilience",
      status: "in-progress",
      emergencyFundMonths,
      reason: `Liquid assets cover ${months} months of essential spending — above the 3-month minimum buffer, below the full 12-month buffer.`,
    };
  }
  return {
    id: "resilience",
    label: "Financial Resilience",
    status: "not-yet-achieved",
    emergencyFundMonths,
    reason: `Liquid assets cover ${months} months of essential spending — below the 3-month minimum buffer.`,
  };
}

/**
 * Freedom Age scenarios (Decision 12): the same projected-age
 * simulation at real return −1pp (Conservative), base (Base case)
 * and +1pp (Optimistic). Scenarios affect the projected Freedom Age
 * only — the score always stays on base assumptions. Scenario labels
 * are assumption sets, never probabilities. When no base real return
 * was provided, all three scenarios are not-projected (realReturn
 * null) with the base simulation's reason.
 */
export function freedomAgeScenariosV2(
  inputs: FreedomScoreV2Inputs,
  derived: {
    accessibleInvestableAssets: number | null;
    sustainablePassiveIncome: number | null;
    freedomNumber: number | null;
    propertyResults: PropertyResult[];
  },
): FreedomAgeScenario[] {
  const base = inputs.realReturnBeforeFreedom;
  if (!isProvided(base)) {
    const notProjected = simulateProjectedFreedomAge(inputs, derived).projected;
    const labels: Record<FreedomAgeScenarioId, string> = {
      conservative: "Conservative",
      base: "Base case",
      optimistic: "Optimistic",
    };
    return (Object.keys(labels) as FreedomAgeScenarioId[]).map((id) => ({
      id,
      label: labels[id],
      realReturn: null,
      projectedFreedomAge: notProjected,
    }));
  }
  return [
    {
      id: "conservative",
      label: "Conservative",
      realReturn: base - 0.01,
      projectedFreedomAge: simulateProjectedFreedomAge(
        { ...inputs, realReturnBeforeFreedom: base - 0.01 },
        derived,
      ).projected,
    },
    {
      id: "base",
      label: "Base case",
      realReturn: base,
      projectedFreedomAge: simulateProjectedFreedomAge(inputs, derived)
        .projected,
    },
    {
      id: "optimistic",
      label: "Optimistic",
      realReturn: base + 0.01,
      projectedFreedomAge: simulateProjectedFreedomAge(
        { ...inputs, realReturnBeforeFreedom: base + 0.01 },
        derived,
      ).projected,
    },
  ];
}

/**
 * Projected wealth series (Decision 14): the year-by-year portfolio
 * from the shared simulation, for the projection chart. Starts at
 * the current age when starting capital was provided; empty when it
 * was not (or no Freedom Number exists).
 */
export function projectedWealthSeriesV2(
  inputs: FreedomScoreV2Inputs,
  derived: {
    accessibleInvestableAssets: number | null;
    sustainablePassiveIncome: number | null;
    freedomNumber: number | null;
    propertyResults: PropertyResult[];
  },
): ProjectedWealthPoint[] {
  return simulateProjectedFreedomAge(inputs, derived).series;
}

/* Score bands (spec §11)                                              */
/* ------------------------------------------------------------------ */

/**
 * Score bands. Wording is deliberately cautious: even a score of 100
 * is "indicators achieved", never "you can safely retire" — a score
 * describes a position under the user's own assumptions, not a
 * guarantee.
 */
export function scoreBandForV2(total: number): ScoreBandV2 {
  if (total >= 100)
    return {
      id: "independence-indicators",
      label: "Financial Independence Indicators Achieved",
      description:
        "Your figures show the indicators of financial independence under your own assumptions. A score describes your position today — it does not guarantee retirement, and assumptions change over time.",
    };
  if (total >= 80)
    return {
      id: "financially-strong",
      label: "Financially Strong",
      description:
        "Your financial position is strong under your own assumptions. Keep reviewing the figures that sit behind the score.",
    };
  if (total >= 60)
    return {
      id: "approaching-independence",
      label: "Approaching Financial Independence",
      description:
        "You are approaching financial independence under your own assumptions.",
    };
  if (total >= 40)
    return {
      id: "growing-freedom",
      label: "Growing Financial Freedom",
      description: "Your financial freedom is growing steadily.",
    };
  if (total >= 20)
    return {
      id: "building-foundations",
      label: "Building Financial Foundations",
      description:
        "You have started building the foundations of financial freedom.",
    };
  return {
    id: "early-journey",
    label: "Early Financial Journey",
    description:
      "You are at the start of the financial journey. Small, steady steps add up over time.",
  };
}

/* ------------------------------------------------------------------ */
/* The five dimensions                                                 */
/* ------------------------------------------------------------------ */

/**
 * Compute the five dimensions. Each returns a score, a status and the
 * list of missing inputs. Rules:
 * - financialProgress = MIN(netAccessible / freedomNumber × 100, 100),
 *   where netAccessible is accessible capital minus otherLiabilities
 *   (non-property debt). Complete only when BOTH asset groups
 *   (liquid and listed) were answered — a cash-only sum is scored
 *   but provisional, never "complete".
 * - passiveIncome = MIN(lifestyleCoverage × 100, 100); zero income with
 *   expenses provided scores 0 (complete); missing expenses or missing
 *   income inputs → provisional.
 * - resilience = MIN(emergencyFundMonths / 12 × 100, 100), liquid only.
 * - accumulation = MIN(MAX(savingsRate, 0) / 0.50 × 100, 100), scaled
 *   by min(1, income / ACCUMULATION_INCOME_PHASE_IN) so a token S$1
 *   of income cannot earn the full dimension. Zero annual income →
 *   NOT-APPLICABLE ("financially independent / retired"), never
 *   auto-zeroed. Missing income or expenses → provisional.
 * - flexibility = MIN(MAX((passive + selected scenario income) /
 *   annualRetirementExpenses, 0) × 100, 100). A missing scenario
 *   income is assumed to be S$0 (stated in the reason) so leaving it
 *   blank and entering S$0 score identically; the dimension stays
 *   provisional until a scenario figure is provided. Never described
 *   as a probability of success.
 */
export function dimensionScoresV2(
  inputs: FreedomScoreV2Inputs,
  derived: {
    accessibleInvestableAssets: number | null;
    liquidAssets: number | null;
    sustainablePassiveIncome: number | null;
    freedomNumber: number | null;
    lifestyleCoverage: number | null;
    emergencyFundMonths: number | null;
    savingsRate: number | null;
    /** Whether any liquid-asset field was provided. Defaults to
     * "provided whenever accessible capital is" for direct callers. */
    liquidProvided?: boolean;
    /** Whether any listed-investment field was provided. */
    listedProvided?: boolean;
    /** Non-property liabilities deducted from accessible capital,
     * or null when not provided (treated as S$0, disclosed). */
    otherLiabilities?: number | null;
  },
): DimensionResult[] {
  const dimensions: DimensionResult[] = [];
  // Zero retirement spending is not calculable for every dimension
  // that divides by it (mirrors the Basic Freedom Check's null
  // Freedom Number): provisional, with the reason named — never a
  // fabricated 100 from a S$0 denominator.
  const retirementSpendingMissing =
    "annualRetirementExpenses (retirement spending must be above S$0)";
  const retirementSpendingUnusable =
    !isProvided(inputs.annualRetirementExpenses) ||
    inputs.annualRetirementExpenses <= 0;

  // 1 — Financial Progress (35%). derived.accessibleInvestableAssets
  // is NET of otherLiabilities (see netAccessibleInvestableAssetsV2).
  const fpMissing: string[] = [];
  const liquidProvided =
    derived.liquidProvided ?? isProvided(derived.accessibleInvestableAssets);
  const listedProvided =
    derived.listedProvided ?? isProvided(derived.accessibleInvestableAssets);
  if (!isProvided(derived.accessibleInvestableAssets))
    fpMissing.push("liquid assets or listed investments");
  else {
    // A partial sum is scored, but it is not "complete": the missing
    // group could only add capital. Enter S$0 to complete it.
    if (!liquidProvided)
      fpMissing.push("liquid assets total (enter S$0 if none)");
    if (!listedProvided)
      fpMissing.push("listed investments total (enter S$0 if none)");
  }
  if (retirementSpendingUnusable) fpMissing.push(retirementSpendingMissing);
  else if (!isProvided(derived.freedomNumber))
    fpMissing.push(retirementSpendingMissing);
  let fpScore: number | null = null;
  if (
    isProvided(derived.accessibleInvestableAssets) &&
    isProvided(derived.freedomNumber) &&
    derived.freedomNumber > 0
  ) {
    fpScore = clamp(
      (derived.accessibleInvestableAssets / derived.freedomNumber) * 100,
      0,
      100,
    );
  }
  // Guard: a dimension is never "complete" with a null score.
  if (fpScore === null && fpMissing.length === 0)
    fpMissing.push(retirementSpendingMissing);
  const fpDebtNote =
    isProvided(derived.otherLiabilities) && derived.otherLiabilities > 0
      ? ` Accessible capital is shown net of ${formatSgd(derived.otherLiabilities)} of other liabilities (non-property debt).`
      : derived.otherLiabilities === null
        ? " Other liabilities were not provided, so capital is shown before any non-property debt."
        : "";
  dimensions.push({
    id: "financial-progress",
    label: "Financial Progress",
    weight: FREEDOM_SCORE_V2_WEIGHTS.financialProgress,
    score: fpScore,
    status: fpMissing.length > 0 ? "provisional" : "complete",
    completeness: fpMissing.length > 0 ? "incomplete" : "complete",
    contribution:
      (fpScore ?? 0) * FREEDOM_SCORE_V2_WEIGHTS.financialProgress,
    missingInputs: fpMissing,
    reason:
      fpScore === null
        ? `Cannot be calculated yet — missing: ${fpMissing.join(", ")}.${fpDebtNote}`
        : fpMissing.length > 0
          ? `Scored on the assets provided so far — still missing: ${fpMissing.join(", ")}.${fpDebtNote}`
          : fpDebtNote.trim() || null,
  });

  // 2 — Passive Income (25%).
  const piMissing: string[] = [];
  if (!isProvided(derived.sustainablePassiveIncome))
    piMissing.push("passive income (interest, dividends, REIT distributions, rental or other recurring income)");
  if (retirementSpendingUnusable) piMissing.push(retirementSpendingMissing);
  let piScore: number | null = null;
  if (piMissing.length === 0 && isProvided(derived.lifestyleCoverage)) {
    piScore = clamp(derived.lifestyleCoverage * 100, 0, 100);
  }
  if (piScore === null && piMissing.length === 0)
    piMissing.push(retirementSpendingMissing);
  dimensions.push({
    id: "passive-income",
    label: "Passive Income",
    weight: FREEDOM_SCORE_V2_WEIGHTS.passiveIncome,
    score: piScore,
    status: piMissing.length > 0 ? "provisional" : "complete",
    completeness: piMissing.length > 0 ? "incomplete" : "complete",
    contribution:
      (piScore ?? 0) * FREEDOM_SCORE_V2_WEIGHTS.passiveIncome,
    missingInputs: piMissing,
    reason:
      piMissing.length > 0
        ? `Cannot be calculated yet — missing: ${piMissing.join(", ")}.`
        : null,
  });

  // 3 — Resilience (20%).
  const resMissing: string[] = [];
  if (!isProvided(derived.liquidAssets))
    resMissing.push("liquid assets (cash, savings or fixed deposits)");
  if (!isProvided(inputs.annualEssentialExpenses))
    resMissing.push("annualEssentialExpenses");
  let resScore: number | null = null;
  if (resMissing.length === 0 && isProvided(derived.emergencyFundMonths)) {
    resScore = clamp(
      (derived.emergencyFundMonths / RESILIENCE_TARGET_MONTHS) * 100,
      0,
      100,
    );
  }
  // Guard: never "complete" with a null score (e.g. inconsistent
  // derived months from a direct caller).
  if (resScore === null && resMissing.length === 0)
    resMissing.push("annualEssentialExpenses");
  dimensions.push({
    id: "resilience",
    label: "Resilience",
    weight: FREEDOM_SCORE_V2_WEIGHTS.resilience,
    score: resScore,
    status: resMissing.length > 0 ? "provisional" : "complete",
    completeness: resMissing.length > 0 ? "incomplete" : "complete",
    contribution: (resScore ?? 0) * FREEDOM_SCORE_V2_WEIGHTS.resilience,
    missingInputs: resMissing,
    reason:
      resMissing.length > 0
        ? `Cannot be calculated yet — missing: ${resMissing.join(", ")}.`
        : null,
  });

  // 4 — Accumulation (10%). Zero income is not-applicable, never a zero score.
  const accMissing: string[] = [];
  let accScore: number | null = null;
  let accStatus: DimensionStatus = "complete";
  let accReason: string | null = null;
  if (!isProvided(inputs.annualIncomeAfterTax)) {
    accMissing.push("annualIncomeAfterTax");
    accStatus = "provisional";
    accReason = "Cannot be calculated yet — missing: annualIncomeAfterTax.";
  } else if (inputs.annualIncomeAfterTax === 0) {
    accStatus = "not-applicable";
    accReason =
      "No employment income to save from — this dimension does not apply (financially independent / retired). It is not scored, and its 10% weight is not redistributed.";
  } else if (!isProvided(inputs.annualCurrentExpenses)) {
    accMissing.push("annualCurrentExpenses");
    accStatus = "provisional";
    accReason = "Cannot be calculated yet — missing: annualCurrentExpenses.";
  } else if (isProvided(derived.savingsRate)) {
    // Phase-in: token income cannot earn the full dimension. The
    // factor reaches 1 at ACCUMULATION_INCOME_PHASE_IN of annual
    // income, so ordinary earners are scored exactly as before.
    const phaseIn = Math.min(
      1,
      inputs.annualIncomeAfterTax / ACCUMULATION_INCOME_PHASE_IN,
    );
    accScore =
      clamp(
        (Math.max(derived.savingsRate, 0) / ACCUMULATION_REFERENCE_RATE) *
          100,
        0,
        100,
      ) * phaseIn;
    if (phaseIn < 1)
      accReason = `Employment income of ${formatSgd(inputs.annualIncomeAfterTax)} a year is below the ${formatSgd(ACCUMULATION_INCOME_PHASE_IN)} phase-in, so this dimension is scaled to ${Math.round(phaseIn * 100)}% of its savings-rate score — a token income does not earn the full dimension.`;
  } else {
    accMissing.push("annualCurrentExpenses");
    accStatus = "provisional";
    accReason = "Cannot be calculated yet — missing: annualCurrentExpenses.";
  }
  dimensions.push({
    id: "accumulation",
    label: "Accumulation",
    weight: FREEDOM_SCORE_V2_WEIGHTS.accumulation,
    score: accScore,
    status: accStatus,
    completeness:
      accStatus === "complete"
        ? "complete"
        : accStatus === "not-applicable"
          ? "not-applicable"
          : "incomplete",
    contribution: (accScore ?? 0) * FREEDOM_SCORE_V2_WEIGHTS.accumulation,
    missingInputs: accMissing,
    reason: accReason,
  });

  // 5 — Flexibility (10%), from the selected scenario.
  const selectedIncome = inputs.scenarioIncomes?.[inputs.selectedScenario] ?? null;
  const flexMissing: string[] = [];
  if (!isProvided(derived.sustainablePassiveIncome))
    flexMissing.push("passive income (interest, dividends, REIT distributions, rental or other recurring income)");
  if (!isProvided(selectedIncome))
    flexMissing.push(`scenarioIncomes.${inputs.selectedScenario}`);
  if (retirementSpendingUnusable)
    flexMissing.push(retirementSpendingMissing);
  let flexScore: number | null = null;
  if (
    isProvided(derived.sustainablePassiveIncome) &&
    isProvided(inputs.annualRetirementExpenses) &&
    inputs.annualRetirementExpenses > 0
  ) {
    // MIN(MAX((passive + scenario income) / annualRetirementExpenses, 0) × 100, 100).
    // A missing scenario income is assumed S$0 — the same score as
    // entering S$0 — instead of contributing nothing until typed.
    // The dimension stays provisional (flexMissing) until provided.
    flexScore = clamp(
      (Math.max(
        derived.sustainablePassiveIncome + (selectedIncome ?? 0),
        0,
      ) /
        inputs.annualRetirementExpenses) *
        100,
      0,
      100,
    );
  }
  if (flexScore === null && flexMissing.length === 0)
    flexMissing.push(retirementSpendingMissing);
  dimensions.push({
    id: "flexibility",
    label: "Flexibility",
    weight: FREEDOM_SCORE_V2_WEIGHTS.flexibility,
    score: flexScore,
    status: flexMissing.length > 0 ? "provisional" : "complete",
    completeness: flexMissing.length > 0 ? "incomplete" : "complete",
    contribution:
      (flexScore ?? 0) * FREEDOM_SCORE_V2_WEIGHTS.flexibility,
    missingInputs: flexMissing,
    reason:
      flexScore === null
        ? `Cannot be calculated yet — missing: ${flexMissing.join(", ")}.`
        : !isProvided(selectedIncome)
          ? "No scenario income was provided, so S$0 is assumed — the same score as entering S$0. Add a scenario figure to complete this dimension."
          : null,
  });

  return dimensions;
}

/* ------------------------------------------------------------------ */
/* Flexibility scenarios                                               */
/* ------------------------------------------------------------------ */

/** All five scenarios: cash flow and essential / lifestyle coverage flags. */
export function flexibilityScenariosV2(
  inputs: FreedomScoreV2Inputs,
  sustainablePassiveIncome: number | null,
): FlexibilityScenarioResult[] {
  return FLEXIBILITY_SCENARIO_IDS.map((id) => {
    const scenarioIncome = inputs.scenarioIncomes?.[id] ?? null;
    const combined =
      isProvided(sustainablePassiveIncome) && isProvided(scenarioIncome)
        ? sustainablePassiveIncome + scenarioIncome
        : null;
    const cashFlow =
      isProvided(combined) &&
      isProvided(inputs.annualRetirementExpenses) &&
      inputs.annualRetirementExpenses > 0
        ? combined - inputs.annualRetirementExpenses
        : null;
    const essentialCovered =
      isProvided(combined) && isProvided(inputs.annualEssentialExpenses)
        ? combined >= inputs.annualEssentialExpenses
        : null;
    const lifestyleCovered =
      isProvided(combined) &&
      isProvided(inputs.annualRetirementExpenses) &&
      inputs.annualRetirementExpenses > 0
        ? combined >= inputs.annualRetirementExpenses
        : null;
    return {
      id,
      label: FLEXIBILITY_SCENARIO_LABELS[id],
      scenarioRecurringIncome: scenarioIncome,
      scenarioCashFlow: cashFlow,
      essentialCovered,
      lifestyleCovered,
    };
  });
}

/* ------------------------------------------------------------------ */
export interface ProjectedFreedomAgeSimulation {
  projected: ProjectedFreedomAgeV2;
  /** Year-by-year portfolio, starting at the current age (when
   *  starting capital was provided). One point per simulated year;
   *  stops at the projected age when reached, otherwise runs to the
   *  last simulated age. Empty when starting capital was not
   *  provided (or no Freedom Number exists). The series is what the
   *  projection chart draws (Decision 14). */
  series: ProjectedWealthPoint[];
}

/**
 * Shared year-by-year simulation behind projectedFreedomAgeV2,
 * Coast FI and the projected wealth series (Freedom Score 2.0,
 * Phase 1). The default (no options) is the existing projected-age
 * simulation, unchanged: the projected Freedom Age, its reasons
 * and its returned assumptions are identical. The series records the
 * portfolio at the current age and at the end of each simulated
 * year (after that year's growth, contributions and any property
 * sales), so the chart and the Coast FI check read the same numbers
 * the projection reports.
 *
 * Options:
 * - zeroContributions: the contribution leg is 0 — the Coast FI
 *   check (Decision 8). CPF LIFE payouts and planned property sales
 *   are still included, exactly as in the default simulation: they
 *   are future income / planned asset changes, not contributions.
 *   There is no "no positive flow" early return in either mode: a
 *   portfolio growing at the real return can reach the Freedom
 *   Number with zero or negative annual flow, so the simulation
 *   always runs and only reports not-projected when the number is
 *   genuinely not reached by the longevity age itself (capped at
 *   100) — reaching it AT the longevity age counts.
 */
function simulateProjectedFreedomAge(
  inputs: FreedomScoreV2Inputs,
  derived: {
    accessibleInvestableAssets: number | null;
    sustainablePassiveIncome: number | null;
    freedomNumber: number | null;
    propertyResults: PropertyResult[];
  },
  options?: { zeroContributions?: boolean },
): ProjectedFreedomAgeSimulation {
  const cpfLifeAnnual = isProvided(inputs.cpf?.lifeMonthlyPayout)
    ? inputs.cpf.lifeMonthlyPayout * 12
    : null;
  const saleProceeds = derived.propertyResults
    .filter(
      (p) => isProvided(p.netSaleProceeds) && isProvided(p.plannedSaleAge),
    )
    .map((p) => ({
      age: p.plannedSaleAge as number,
      amount: p.netSaleProceeds as number,
    }))
    .sort((a, b) => a.age - b.age);
  // Calc-fix: the separate monthly investment contribution, when
  // provided, is the future contribution — never the surplus. When it
  // is missing, fall back to the derived annual net investment so
  // existing callers without the field keep their behaviour.
  // Coast FI mode (zeroContributions) forces the contribution to 0.
  const monthlyContribution = options?.zeroContributions
    ? 0
    : (inputs.monthlyInvestmentContribution ?? null);
  const annualContribution = isProvided(monthlyContribution)
    ? monthlyContribution * 12
    : null;
  const derivedAnnualNetInvestment = annualNetInvestmentV2(
    inputs.annualIncomeAfterTax,
    derived.sustainablePassiveIncome,
    inputs.annualCurrentExpenses ?? inputs.annualRetirementExpenses,
  );
  const assumptions = {
    startingAccessibleCapital: derived.accessibleInvestableAssets,
    freedomNumber: derived.freedomNumber,
    realReturn: inputs.realReturnBeforeFreedom,
    annualNetInvestmentAtStart:
      annualContribution ?? derivedAnnualNetInvestment,
    monthlyInvestmentContribution: monthlyContribution,
    cpfLifeAnnualPayout: cpfLifeAnnual,
    cpfLifeCommencementAge: inputs.cpf?.lifeCommencementAge ?? null,
    plannedSaleProceeds: saleProceeds,
  };

  // Year-by-year portfolio, starting at the current age. Pushed
  // once starting capital is known; stays empty when the
  // simulation cannot start (no Freedom Number or no capital).
  const series: ProjectedWealthPoint[] = [];

  const notProjected = (reason: string): ProjectedFreedomAgeSimulation => ({
    projected: { age: null, status: "not-projected", reason, assumptions },
    series,
  });

  if (!isProvided(derived.freedomNumber))
    return notProjected(
      isProvided(inputs.annualRetirementExpenses) &&
        inputs.annualRetirementExpenses <= 0
        ? "Not yet projected — retirement spending must be above S$0, so there is no Freedom Number to reach."
        : "Not yet projected — annual retirement expenses were not provided, so there is no Freedom Number to reach.",
    );
  if (!isProvided(derived.accessibleInvestableAssets))
    return notProjected(
      "Unable to calculate projected Freedom Age — please provide current accessible investable assets",
    );

  series.push({
    age: inputs.currentAge,
    portfolio: derived.accessibleInvestableAssets,
  });

  if (!isProvided(inputs.realReturnBeforeFreedom))
    return notProjected(
      "Not yet projected — no real return assumption was provided for the projection.",
    );
  if (derived.accessibleInvestableAssets >= derived.freedomNumber)
    return {
      projected: {
        age: inputs.currentAge,
        status: "already-covered",
        reason:
          "Your accessible capital already covers your Freedom Number today.",
        assumptions,
      },
      series,
    };

  const expenses =
    inputs.annualCurrentExpenses ?? inputs.annualRetirementExpenses ?? 0;
  const baseIncome =
    (inputs.annualIncomeAfterTax ?? 0) +
    (derived.sustainablePassiveIncome ?? 0);
  // No positive-flow guard: growth on the existing portfolio can
  // close the gap even when the annual flow is zero or negative
  // (that is exactly the Coast FI case), and a later CPF LIFE payout
  // or property sale can rescue a declining path. The simulation
  // below decides — not-projected only when the Freedom Number is
  // genuinely not reached by the longevity age itself.

  const r = inputs.realReturnBeforeFreedom;
  const lastAge = Math.min(inputs.longevityAge, 100);
  let portfolio = derived.accessibleInvestableAssets;
  for (let age = inputs.currentAge + 1; age <= lastAge; age += 1) {
    const cpfLifeThisYear =
      isProvided(cpfLifeAnnual) &&
      isProvided(inputs.cpf?.lifeCommencementAge) &&
      age >= inputs.cpf.lifeCommencementAge
        ? cpfLifeAnnual
        : 0;
    let addition: number;
    if (isProvided(annualContribution)) {
      // Contribution path: invest exactly the stated contribution each
      // year, plus CPF LIFE from its commencement age. The surplus is
      // never substituted here.
      addition = annualContribution + cpfLifeThisYear;
    } else {
      let income = baseIncome + cpfLifeThisYear;
      // A sold property stops earning rent from the sale age.
      for (const p of derived.propertyResults) {
        if (
          isProvided(p.plannedSaleAge) &&
          age >= p.plannedSaleAge &&
          p.annualNetRental !== 0
        )
          income -= p.annualNetRental;
      }
      addition = income - expenses;
    }
    // No zero floor: a negative portfolio is net debt (starting
    // capital net of other liabilities, or cumulative overspend).
    // Flooring it at zero would forgive that debt in the projection;
    // instead it compounds at the real return until contributions
    // repay it.
    portfolio = portfolio * (1 + r) + addition;
    for (const sale of saleProceeds) {
      if (sale.age === age) portfolio += sale.amount;
    }
    series.push({ age, portfolio });
    if (portfolio >= derived.freedomNumber)
      return {
        projected: {
          age,
          status: "projected",
          reason: `Projected under your assumptions: ${((r ?? 0) * 100).toFixed(1)}% real return a year, with your current annual saving and any planned property sale included.`,
          assumptions,
        },
        series,
      };
  }
  return notProjected(
    `Not yet projected — the Freedom Number is not reached by age ${lastAge} (your longevity age) under these assumptions.`,
  );
}

/* Projected Freedom Age                                               */
/* ------------------------------------------------------------------ */

/**
 * Projected Freedom Age — method (documented choice, spec §12 left the
 * method open):
 *
 * Year-by-year simulation in today's dollars, from the current age to
 * the longevity age (capped at 100):
 *   portfolio(age+1) = portfolio(age) × (1 + realReturn)
 *                    + netInvestment(age)
 * where, when a monthly investment contribution is provided (calc-fix),
 * netInvestment(age) is exactly that contribution annualised, plus CPF
 * LIFE annual payout from its commencement age only — the surplus is
 * NEVER used as the contribution. When no contribution is provided,
 * netInvestment(age) = annualIncomeAfterTax
 *   + sustainablePassiveIncome
 *   + CPF LIFE annual payout (from its commencement age only)
 *   − annualCurrentExpenses (falling back to annualRetirementExpenses
 *   when current expenses are not provided), and
 *   portfolio starts at accessibleInvestableAssets.
 * Planned property sales add netSaleProceeds at the planned age, and
 * that property's net rental stops from that age (the property is sold)
 * — in the derived-flow path only; in the contribution path the annual
 * addition is the user-stated contribution, so there is no rental to
 * remove.
 * The first age at which portfolio ≥ Freedom Number is the projected
 * age. Already covered today → the current age.
 *
 * Calc-fix: when starting capital is MISSING (not zero — an explicit
 * zero is a real answer and simulates from zero), the projected age is
 * uncalculable: age null with the exact message "Unable to calculate
 * projected Freedom Age — please provide current accessible investable
 * assets". A missing balance is never substituted with zero.
 *
 * The Freedom Number here is the fixed multiple
 * annualRetirementExpenses / withdrawalRate (spec §5) — it does not
 * shrink with age, unlike the v1 present-value number.
 *
 * Returns "not yet projected" (age null) instead of inventing a number
 * when: the Freedom Number is missing, accessible capital is missing,
 * no real-return assumption was provided, or the simulation never
 * reaches the number by the longevity age itself, capped at 100
 * (growth alone is simulated, so zero or negative annual flow does
 * not by itself block a projection).
 */
export function projectedFreedomAgeV2(
  inputs: FreedomScoreV2Inputs,
  derived: {
    accessibleInvestableAssets: number | null;
    sustainablePassiveIncome: number | null;
    freedomNumber: number | null;
    propertyResults: PropertyResult[];
  },
): ProjectedFreedomAgeV2 {
  // The default simulation, unchanged since Phase 1 extracted it:
  // same inputs, same outputs, same reasons.
  return simulateProjectedFreedomAge(inputs, derived).projected;
}

/* ------------------------------------------------------------------ */
/* Main calculation                                                    */
/* ------------------------------------------------------------------ */

/**
 * Full v2 calculation. Throws FreedomScoreV2ValidationError when the
 * inputs fail validation — call validateFreedomScoreV2Inputs first if
 * you need the error list without throwing.
 *
 * Overall score: weighted sum of the calculable dimensions, with
 * missing / not-applicable dimensions contributing 0 and their weights
 * NOT redistributed, rounded to the nearest integer (flexibility with
 * no scenario income is scored on passive income alone, as if S$0
 * scenario income were entered). The result is flagged provisional
 * exactly when it is not definitive, with the missing inputs listed
 * so the UI can offer completion and recalculation. Calc-fix: `score.definitive` is true
 * only when every required dimension is complete (see
 * definitiveScoreAssessment); a non-definitive total must not be shown
 * as a final score. `fiStatus` assesses FI from assets only, and
 * `flow` carries the surplus / investment-contribution comparison.
 */
export function calculateFreedomScoreV2(
  inputs: FreedomScoreV2Inputs,
): FreedomScoreV2Result {
  const errors = validateFreedomScoreV2Inputs(inputs);
  if (errors.length > 0) throw new FreedomScoreV2ValidationError(errors);

  const liquid = liquidAssetsV2(inputs);
  const listed = listedInvestmentsV2(inputs);
  const accessible = accessibleInvestableAssetsV2(inputs);
  // Capital measures use accessible capital NET of non-property
  // liabilities, so borrowing to invest cannot raise the score.
  const netAccessible = netAccessibleInvestableAssetsV2(inputs);
  const cpfTotal = cpfTotalV2(inputs);
  const propertyResults = inputs.properties.map(classifyPropertyV2);
  const sustainable = sustainablePassiveIncomeV2(inputs, propertyResults);
  const freedomNum = freedomNumberV2(inputs);

  const ownerOccupied = sumProvided(
    propertyResults
      .filter((p) => p.type === "owner-occupied")
      .map((p) => p.equity),
  );
  const investmentEquity = sumProvided(
    propertyResults.filter((p) => p.type === "investment").map((p) => p.equity),
  );
  const otherEquity = sumProvided(
    propertyResults.filter((p) => p.type === "other").map((p) => p.equity),
  );
  const totalPropertyEquity = sumProvided([
    ownerOccupied,
    investmentEquity,
    otherEquity,
  ]);

  const netRental = propertyResults.reduce(
    (sum, p) => sum + p.annualNetRental,
    0,
  );
  const hasRentalInput = inputs.properties.some(
    (p) => isProvided(p.monthlyGrossRent) || isProvided(p.monthlyOperatingExpenses),
  );

  const lifestyleCoverage = lifestyleCoverageV2(
    sustainable,
    inputs.annualRetirementExpenses,
  );
  const essentialCoverage = essentialCoverageV2(
    sustainable,
    inputs.annualEssentialExpenses,
  );
  const emergencyMonths = emergencyFundMonthsV2(
    liquid,
    inputs.annualEssentialExpenses,
  );
  const savingsRate = savingsRateV2(
    inputs.annualIncomeAfterTax,
    inputs.annualCurrentExpenses,
  );
  const annualNetInvestment = annualNetInvestmentV2(
    inputs.annualIncomeAfterTax,
    sustainable,
    inputs.annualCurrentExpenses,
  );

  // Debt-obligation indicator: monthly debt payments relative to
  // recurring household income (after-tax income + sustainable passive).
  const monthlyRecurringIncome =
    isProvided(inputs.annualIncomeAfterTax) || isProvided(sustainable)
      ? ((inputs.annualIncomeAfterTax ?? 0) + (sustainable ?? 0)) / 12
      : null;
  const debtRatio =
    isProvided(inputs.monthlyDebtPayments) &&
    isProvided(monthlyRecurringIncome) &&
    monthlyRecurringIncome > 0
      ? inputs.monthlyDebtPayments / monthlyRecurringIncome
      : null;
  const debtReason =
    !isProvided(inputs.monthlyDebtPayments)
      ? "Monthly debt payments were not provided."
      : !isProvided(monthlyRecurringIncome) || monthlyRecurringIncome <= 0
        ? "Recurring household income was not provided, or is zero."
        : null;

  // Net worth: missing components count as 0 in the total, and the
  // result says so (complete: false) instead of pretending otherwise.
  const netWorthComponents = {
    accessibleInvestableAssets: accessible,
    cpfAssets: cpfTotal,
    propertyEquity: totalPropertyEquity,
    otherAssets: inputs.otherAssets,
    otherLiabilities: inputs.otherLiabilities,
  };
  const propertyEquityIncomplete = inputs.properties.some(
    (pr, i) =>
      (isProvided(pr.marketValue) || isProvided(pr.mortgageOutstanding)) &&
      !isProvided(propertyResults[i].equity),
  );
  const missingNetWorth = (
    Object.entries(netWorthComponents) as [string, number | null][]
  )
    .filter(([k, v]) => {
      if (isProvided(v)) return false;
      // No property figures entered at all is an answer (a renter —
      // the wizard always shows one empty property row), not a
      // missing component. A property with some figures but unknown
      // equity (e.g. value without mortgage) IS missing.
      if (
        k === "propertyEquity" &&
        !inputs.properties.some(
          (pr) =>
            isProvided(pr.marketValue) || isProvided(pr.mortgageOutstanding),
        )
      )
        return false;
      return true;
    })
    .map(([k]) => k);
  if (
    propertyEquityIncomplete &&
    !missingNetWorth.includes("propertyEquity")
  )
    missingNetWorth.push("propertyEquity");
  const missingAssetComponent = missingNetWorth.some(
    (k) => k !== "otherLiabilities",
  );
  const missingLiabilityComponent = missingNetWorth.includes(
    "otherLiabilities",
  );
  const netWorthBound = (
    missingNetWorth.length === 0
      ? "exact"
      : missingAssetComponent && missingLiabilityComponent
        ? "unknown"
        : missingLiabilityComponent
          ? "upper-bound"
          : "lower-bound"
  ) as "exact" | "lower-bound" | "upper-bound" | "unknown";
  const totalNetWorth =
    (accessible ?? 0) +
    (cpfTotal ?? 0) +
    (totalPropertyEquity ?? 0) +
    (inputs.otherAssets ?? 0) -
    (inputs.otherLiabilities ?? 0);

  const dimensions = dimensionScoresV2(inputs, {
    accessibleInvestableAssets: netAccessible,
    liquidAssets: liquid,
    sustainablePassiveIncome: sustainable,
    freedomNumber: freedomNum,
    lifestyleCoverage,
    emergencyFundMonths: emergencyMonths,
    savingsRate,
    liquidProvided: isProvided(liquid),
    listedProvided: isProvided(listed),
    otherLiabilities: inputs.otherLiabilities,
  });

  // Calc-fix: monthly cash flow — surplus vs the separate investment
  // contribution — and the assets-missing message. The surplus shows
  // the ability to accumulate assets; it is never an FI verdict.
  const monthlyIncome =
    isProvided(inputs.annualIncomeAfterTax)
      ? inputs.annualIncomeAfterTax / 12
      : null;
  const monthlyExpenses =
    isProvided(inputs.annualCurrentExpenses)
      ? inputs.annualCurrentExpenses / 12
      : null;
  const monthlySurplus = monthlySurplusV2(
    inputs.annualIncomeAfterTax,
    inputs.annualCurrentExpenses,
  );
  const annualSurplus =
    isProvided(inputs.annualIncomeAfterTax) &&
    isProvided(inputs.annualCurrentExpenses)
      ? inputs.annualIncomeAfterTax - inputs.annualCurrentExpenses
      : null;
  const monthlyContribution = inputs.monthlyInvestmentContribution ?? null;
  const assetsMissingMessage =
    isProvided(monthlySurplus) && !isProvided(accessible)
      ? monthlySurplus > 0
        ? `Your monthly surplus of ${formatSgd(monthlySurplus)} (${formatSgd(annualSurplus as number)} a year) shows you can build assets over time, but no accessible assets were provided, so financial independence cannot be assessed yet. Add your cash and investments to see where you stand.`
        : `No accessible assets were provided, so financial independence cannot be assessed yet — your annual surplus is ${formatSgd(annualSurplus as number)}. Add your cash and investments to see where you stand.`
      : null;
  const flow: FlowSummary = {
    monthlyIncomeAfterTax: monthlyIncome,
    monthlyCurrentExpenses: monthlyExpenses,
    monthlySurplus,
    annualSurplus,
    monthlyInvestmentContribution: monthlyContribution,
    annualInvestmentContribution: isProvided(monthlyContribution)
      ? monthlyContribution * 12
      : null,
    contributionMismatch: contributionMismatchV2(
      monthlyContribution,
      monthlySurplus,
    ),
    assetsMissingMessage,
  };

  // Calc-fix: current FI status from assets only — never from flow.
  const fiStatus = freedomFiStatusV2(
    netAccessible,
    inputs.annualRetirementExpenses,
    inputs.withdrawalRate,
    inputs.otherLiabilities,
  );

  // Calc-fix: definitive only when every required dimension is complete.
  const completeness = definitiveScoreAssessment(inputs, dimensions);

  // Overall: weighted sum over calculable dimensions only; missing
  // dimensions contribute 0 and weights are NOT redistributed.
  const total = clamp(
    Math.round(
      dimensions.reduce(
        (sum, d) => sum + (d.score ?? 0) * d.weight,
        0,
      ),
    ),
    0,
    100,
  );
  // Provisional is exactly "not definitive" — supplementary
  // incomplete / not-applicable dimensions never contradict a
  // definitive score.
  const provisionalDimensions = dimensions.filter((d) =>
    completeness.missingRequiredDimensions.includes(d.id),
  );
  const missingInputs = Array.from(
    new Set(dimensions.flatMap((d) => d.missingInputs)),
  );
  const calculable = dimensions.filter(
    (d) => d.status === "complete" && isProvided(d.score),
  );
  const weakest =
    calculable.length > 0
      ? calculable.reduce((worst, d) =>
          (d.score as number) < (worst.score as number) ? d : worst,
        )
      : null;
  const strongest =
    calculable.length > 0
      ? calculable.reduce((best, d) =>
          (d.score as number) > (best.score as number) ? d : best,
        )
      : null;

  const projected = projectedFreedomAgeV2(inputs, {
    accessibleInvestableAssets: netAccessible,
    sustainablePassiveIncome: sustainable,
    freedomNumber: freedomNum,
    propertyResults,
  });
  // Financial Independence Profile (spec §10, Freedom Score 2.0,
  // Phase 1) — six classifications computed from the same derived
  // values as the score. The profile never changes the score.
  const cpfLifeAnnual = isProvided(inputs.cpf?.lifeMonthlyPayout)
    ? inputs.cpf.lifeMonthlyPayout * 12
    : null;
  const capitalBased = capitalBasedFiClassification(fiStatus);
  const passiveIncomeFi = passiveIncomeFiClassification(
    sustainable,
    inputs.annualRetirementExpenses,
  );
  const coastFi = coastFiClassification(inputs, {
    accessibleInvestableAssets: netAccessible,
    sustainablePassiveIncome: sustainable,
    freedomNumber: freedomNum,
    propertyResults,
  });
  const partialFi = partialFiClassification(
    sustainable,
    cpfLifeAnnual,
    inputs.annualRetirementExpenses,
    {
      currentAge: inputs.currentAge,
      cpfLifeCommencementAge: inputs.cpf?.lifeCommencementAge ?? null,
    },
  );
  const resilienceDimension = dimensions.find(
    (d) => d.id === "resilience",
  );
  if (!resilienceDimension) {
    throw new Error("resilience dimension missing from dimensionScoresV2");
  }
  const workOptionalFi = workOptionalFiClassification({
    fiStatus,
    projectedFreedomAge: projected,
    resilienceDimension,
    emergencyFundMonths: emergencyMonths,
    debtRatio,
    targetFreedomAge: inputs.targetFreedomAge,
  });
  const resilienceFi = resilienceClassification(emergencyMonths);
  const fiProfile: FiProfile = {
    classifications: [
      capitalBased,
      passiveIncomeFi,
      coastFi,
      partialFi,
      workOptionalFi,
      resilienceFi,
    ],
    capitalBased,
    passiveIncome: passiveIncomeFi,
    coast: coastFi,
    partial: partialFi,
    workOptional: workOptionalFi,
    resilience: resilienceFi,
  };
  const freedomAgeScenarios = freedomAgeScenariosV2(inputs, {
    accessibleInvestableAssets: netAccessible,
    sustainablePassiveIncome: sustainable,
    freedomNumber: freedomNum,
    propertyResults,
  });
  const projectedWealthSeries = projectedWealthSeriesV2(inputs, {
    accessibleInvestableAssets: netAccessible,
    sustainablePassiveIncome: sustainable,
    freedomNumber: freedomNum,
    propertyResults,
  });


  return {
    inputs,
    liquidAssets: liquid,
    listedInvestments: listed,
    accessibleInvestableAssets: accessible,
    netAccessibleInvestableAssets: netAccessible,
    otherLiabilitiesProvided: isProvided(inputs.otherLiabilities),
    cpf: {
      oa: inputs.cpf?.oa ?? null,
      sa: inputs.cpf?.sa ?? null,
      ra: inputs.cpf?.ra ?? null,
      ma: inputs.cpf?.ma ?? null,
      total: cpfTotal,
      lifeAnnualPayout: cpfLifeAnnual,
      lifeCommencementAge: inputs.cpf?.lifeCommencementAge ?? null,
    },
    properties: propertyResults,
    propertyEquity: {
      ownerOccupied,
      investment: investmentEquity,
      other: otherEquity,
      total: totalPropertyEquity,
    },
    passiveIncome: {
      bankInterest: inputs.bankInterest,
      bondInterest: inputs.bondInterest,
      sustainableDividends: inputs.sustainableDividends,
      sustainableReitDistributions: inputs.sustainableReitDistributions,
      netRentalIncome: hasRentalInput ? netRental : 0,
      otherRecurringPassiveIncome: inputs.otherRecurringPassiveIncome,
      sustainablePassiveIncome: sustainable,
      grossDistributions: inputs.grossDistributions,
      returnOfCapital: inputs.returnOfCapital,
      selfReported: true,
    },
    netWorth: {
      ...netWorthComponents,
      totalNetWorth,
      complete: missingNetWorth.length === 0,
      missingComponents: missingNetWorth,
      bound: netWorthBound,
    },
    freedomNumber: {
      value: freedomNum,
      withdrawalRate: inputs.withdrawalRate,
      withdrawalRateIsAssumption: true,
      missingInputs:
        isProvided(inputs.annualRetirementExpenses) &&
        inputs.annualRetirementExpenses > 0
          ? []
          : [
              "annualRetirementExpenses (retirement spending must be above S$0)",
            ],
    },
    lifestyleCoverage,
    essentialCoverage,
    emergencyFundMonths: emergencyMonths,
    debtObligation: {
      ratio: debtRatio,
      monthlyDebtPayments: inputs.monthlyDebtPayments,
      monthlyRecurringHouseholdIncome: monthlyRecurringIncome,
      reason: debtReason,
    },
    savingsRate,
    annualNetInvestment,
    dimensions,
    score: {
      total,
      band: scoreBandForV2(total),
      provisional: !completeness.definitive,
      definitive: completeness.definitive,
      completeness,
      provisionalDimensions: provisionalDimensions.map((d) => d.id),
      missingInputs,
      weakest,
      strongest,
    },
    flow,
    fiStatus,
    flexibility: {
      selectedScenario: inputs.selectedScenario,
      scenarios: flexibilityScenariosV2(inputs, sustainable),
    },
    projectedFreedomAge: projected,
    fiProfile,
    freedomAgeScenarios,
    projectedWealthSeries,
  };
}

/** Default withdrawal rate (4%) for callers that do not set one. */
export const DEFAULT_WITHDRAWAL_RATE_V2 = DEFAULT_WITHDRAWAL_RATE;
