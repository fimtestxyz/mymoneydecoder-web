/**
 * Freedom Score v2 engine — pure functions, no UI, no analytics.
 *
 * This is the Phase 1 + Phase 2 calculation engine for the Freedom Score
 * Calculator upgrade. The v1 engine (lib/freedom-calculator.ts) is
 * untouched; this module is additive so the current wizard keeps working
 * until the UI agent migrates it.
 *
 * Model (all figures in TODAY'S dollars, S$, unless stated otherwise):
 *
 * - Asset classification: liquid assets (cash + savings + fixed deposits
 *   + other liquid deposits) and listed investments (SG stocks, overseas
 *   stocks, ETFs, REITs, bonds, unit trusts / funds, other marketable
 *   securities at current market value) together form
 *   accessibleInvestableAssets — the capital that can fund freedom.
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
 *   flagged provisional. A provisional overall is a floor that can only
 *   rise as the user completes their inputs.
 * - Projected Freedom Age: year-by-year simulation in today's dollars
 *   (see projectedFreedomAgeV2). When the inputs cannot support a
 *   credible projection the result is "not yet projected", never an
 *   invented number.
 *
 * Missing vs zero: every optional numeric input is `number | null`.
 * `null` means "not provided" (missing); `0` means "provided as zero".
 * The engine never auto-zeroes a skipped optional input.
 *
 * Rounding: no intermediate rounding anywhere. Component scores are
 * returned unrounded (clamped 0–100); only the overall score is rounded
 * to the nearest integer. Display rounding (nearest dollar) is a UI
 * concern, not the engine's.
 *
 * This is arithmetic on the user's own assumptions, not advice. All
 * outputs are illustrative projections.
 */

import {
  ACCUMULATION_REFERENCE_RATE,
  DEFAULT_WITHDRAWAL_RATE,
  FREEDOM_SCORE_V2_WEIGHTS,
  RESILIENCE_TARGET_MONTHS,
  WITHDRAWAL_RATE_OPTIONS,
} from "../config/freedom-assumptions";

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
  /** Age the plan runs to (> targetFreedomAge, ≤ 100). */
  longevityAge: number;

  /* Income — annual, after tax */
  /** Annual take-home + other after-tax income, S$, or null. */
  annualIncomeAfterTax: number | null;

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
    cpfLifeAnnualPayout: number | null;
    cpfLifeCommencementAge: number | null;
    plannedSaleProceeds: { age: number; amount: number }[];
  };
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
    /** False when any component is missing (total is then a lower bound). */
    complete: boolean;
    missingComponents: string[];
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
    /** True when any dimension is provisional or not-applicable. */
    provisional: boolean;
    provisionalDimensions: string[];
    /** Every input still missing across all dimensions. */
    missingInputs: string[];
    /** Lowest-scoring calculable dimension, or null when none is calculable. */
    weakest: DimensionResult | null;
    /** Highest-scoring calculable dimension, or null when none is calculable. */
    strongest: DimensionResult | null;
  };

  /* Flexibility scenarios */
  flexibility: {
    selectedScenario: FlexibilityScenarioId;
    scenarios: FlexibilityScenarioResult[];
  };

  /* Projected Freedom Age */
  projectedFreedomAge: ProjectedFreedomAgeV2;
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
  else if (inputs.longevityAge > 100)
    errors.push("longevityAge must be 100 or younger");

  // Withdrawal rate.
  if (
    !(WITHDRAWAL_RATE_OPTIONS as readonly number[]).includes(
      inputs.withdrawalRate,
    )
  )
    errors.push(
      `withdrawalRate must be one of ${WITHDRAWAL_RATE_OPTIONS.map((r) => `${r * 100}%`).join(", ")}`,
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
    ["otherRecurringPassiveIncome", inputs.otherRecurringPassiveIncome],
    ["grossDistributions", inputs.grossDistributions],
    ["returnOfCapital", inputs.returnOfCapital],
  ];
  for (const [label, value] of money) {
    errors.push(...moneyFieldErrors(label, value));
  }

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
  const equity =
    isProvided(p.marketValue) && isProvided(p.mortgageOutstanding)
      ? p.marketValue - p.mortgageOutstanding
      : isProvided(p.marketValue) && !isProvided(p.mortgageOutstanding)
        ? p.marketValue
        : null;
  const grossRent = annualise(p.monthlyGrossRent) ?? 0;
  const operating = annualise(p.monthlyOperatingExpenses) ?? 0;
  const annualNetRental = grossRent - operating;
  const netSaleProceeds =
    p.salePlan && isProvided(p.salePlan.salePrice)
      ? p.salePlan.salePrice -
        (p.mortgageOutstanding ?? 0) -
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
  if (inputs.annualRetirementExpenses <= 0) return 0;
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
  if (annualRetirementExpenses <= 0)
    return sustainablePassiveIncome > 0 ? 1 : 0;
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
  if (monthly <= 0) return null;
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
 * - financialProgress = MIN(accessible / freedomNumber × 100, 100).
 * - passiveIncome = MIN(lifestyleCoverage × 100, 100); zero income with
 *   expenses provided scores 0 (complete); missing expenses or missing
 *   income inputs → provisional.
 * - resilience = MIN(emergencyFundMonths / 12 × 100, 100), liquid only.
 * - accumulation = MIN(MAX(savingsRate, 0) / 0.50 × 100, 100). Zero
 *   annual income → NOT-APPLICABLE ("financially independent / retired"),
 *   never auto-zeroed. Missing income or expenses → provisional.
 * - flexibility = MIN(MAX((passive + selected scenario income) /
 *   annualRetirementExpenses, 0) × 100, 100). Never described as a
 *   probability of success.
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
  },
): DimensionResult[] {
  const dimensions: DimensionResult[] = [];

  // 1 — Financial Progress (35%).
  const fpMissing: string[] = [];
  if (!isProvided(derived.accessibleInvestableAssets))
    fpMissing.push("liquid assets or listed investments");
  if (!isProvided(derived.freedomNumber)) {
    if (!isProvided(inputs.annualRetirementExpenses))
      fpMissing.push("annualRetirementExpenses");
  }
  let fpScore: number | null = null;
  if (fpMissing.length === 0 && isProvided(derived.freedomNumber)) {
    fpScore =
      derived.freedomNumber <= 0
        ? 100
        : clamp(
            ((derived.accessibleInvestableAssets ?? 0) / derived.freedomNumber) *
              100,
            0,
            100,
          );
  }
  dimensions.push({
    id: "financial-progress",
    label: "Financial Progress",
    weight: FREEDOM_SCORE_V2_WEIGHTS.financialProgress,
    score: fpScore,
    status: fpMissing.length > 0 ? "provisional" : "complete",
    missingInputs: fpMissing,
    reason:
      fpMissing.length > 0
        ? `Cannot be calculated yet — missing: ${fpMissing.join(", ")}.`
        : null,
  });

  // 2 — Passive Income (25%).
  const piMissing: string[] = [];
  if (!isProvided(derived.sustainablePassiveIncome))
    piMissing.push("passive income (interest, dividends, REIT distributions, rental or other recurring income)");
  if (!isProvided(inputs.annualRetirementExpenses))
    piMissing.push("annualRetirementExpenses");
  let piScore: number | null = null;
  if (piMissing.length === 0 && isProvided(derived.lifestyleCoverage)) {
    piScore = clamp(derived.lifestyleCoverage * 100, 0, 100);
  }
  dimensions.push({
    id: "passive-income",
    label: "Passive Income",
    weight: FREEDOM_SCORE_V2_WEIGHTS.passiveIncome,
    score: piScore,
    status: piMissing.length > 0 ? "provisional" : "complete",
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
  dimensions.push({
    id: "resilience",
    label: "Resilience",
    weight: FREEDOM_SCORE_V2_WEIGHTS.resilience,
    score: resScore,
    status: resMissing.length > 0 ? "provisional" : "complete",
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
    accScore = clamp(
      (Math.max(derived.savingsRate, 0) / ACCUMULATION_REFERENCE_RATE) * 100,
      0,
      100,
    );
  }
  dimensions.push({
    id: "accumulation",
    label: "Accumulation",
    weight: FREEDOM_SCORE_V2_WEIGHTS.accumulation,
    score: accScore,
    status: accStatus,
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
  if (!isProvided(inputs.annualRetirementExpenses))
    flexMissing.push("annualRetirementExpenses");
  let flexScore: number | null = null;
  if (
    flexMissing.length === 0 &&
    isProvided(derived.sustainablePassiveIncome) &&
    isProvided(selectedIncome) &&
    isProvided(inputs.annualRetirementExpenses)
  ) {
    // MIN(MAX((passive + scenario income) / annualRetirementExpenses, 0) × 100, 100).
    // Zero retirement expenses with some income scores 100; with none, 0.
    if (inputs.annualRetirementExpenses <= 0) {
      flexScore =
        derived.sustainablePassiveIncome + selectedIncome > 0 ? 100 : 0;
    } else {
      flexScore = clamp(
        (Math.max(
          derived.sustainablePassiveIncome + selectedIncome,
          0,
        ) /
          inputs.annualRetirementExpenses) *
          100,
        0,
        100,
      );
    }
  }
  dimensions.push({
    id: "flexibility",
    label: "Flexibility",
    weight: FREEDOM_SCORE_V2_WEIGHTS.flexibility,
    score: flexScore,
    status: flexMissing.length > 0 ? "provisional" : "complete",
    missingInputs: flexMissing,
    reason:
      flexMissing.length > 0
        ? `Cannot be calculated yet — missing: ${flexMissing.join(", ")}.`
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
      isProvided(combined) && isProvided(inputs.annualRetirementExpenses)
        ? combined - inputs.annualRetirementExpenses
        : null;
    const essentialCovered =
      isProvided(combined) && isProvided(inputs.annualEssentialExpenses)
        ? combined >= inputs.annualEssentialExpenses
        : null;
    const lifestyleCovered =
      isProvided(combined) && isProvided(inputs.annualRetirementExpenses)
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
 * where netInvestment(age) = annualIncomeAfterTax
 *   + sustainablePassiveIncome
 *   + CPF LIFE annual payout (from its commencement age only)
 *   − annualCurrentExpenses (falling back to annualRetirementExpenses
 *   when current expenses are not provided), and
 *   portfolio starts at accessibleInvestableAssets.
 * Planned property sales add netSaleProceeds at the planned age, and
 * that property's net rental stops from that age (the property is sold).
 * The first age at which portfolio ≥ Freedom Number is the projected
 * age. Already covered today → the current age.
 *
 * The Freedom Number here is the fixed multiple
 * annualRetirementExpenses / withdrawalRate (spec §5) — it does not
 * shrink with age, unlike the v1 present-value number.
 *
 * Returns "not yet projected" (age null) instead of inventing a number
 * when: the Freedom Number is missing, accessible capital is missing,
 * no real-return assumption was provided, or the plan never reaches the
 * number (no positive net investment and no sale proceeds).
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
  const assumptions = {
    startingAccessibleCapital: derived.accessibleInvestableAssets,
    freedomNumber: derived.freedomNumber,
    realReturn: inputs.realReturnBeforeFreedom,
    annualNetInvestmentAtStart: annualNetInvestmentV2(
      inputs.annualIncomeAfterTax,
      derived.sustainablePassiveIncome,
      inputs.annualCurrentExpenses ?? inputs.annualRetirementExpenses,
    ),
    cpfLifeAnnualPayout: cpfLifeAnnual,
    cpfLifeCommencementAge: inputs.cpf?.lifeCommencementAge ?? null,
    plannedSaleProceeds: saleProceeds,
  };

  const notProjected = (reason: string): ProjectedFreedomAgeV2 => ({
    age: null,
    status: "not-projected",
    reason,
    assumptions,
  });

  if (!isProvided(derived.freedomNumber))
    return notProjected(
      "Not yet projected — annual retirement expenses were not provided, so there is no Freedom Number to reach.",
    );
  if (!isProvided(derived.accessibleInvestableAssets))
    return notProjected(
      "Not yet projected — no liquid assets or listed investments were provided, so there is no starting capital to project from.",
    );
  if (!isProvided(inputs.realReturnBeforeFreedom))
    return notProjected(
      "Not yet projected — no real return assumption was provided for the projection.",
    );
  if (derived.accessibleInvestableAssets >= derived.freedomNumber)
    return {
      age: inputs.currentAge,
      status: "already-covered",
      reason:
        "Your accessible capital already covers your Freedom Number today.",
      assumptions,
    };

  const expenses =
    inputs.annualCurrentExpenses ?? inputs.annualRetirementExpenses ?? 0;
  const baseIncome =
    (inputs.annualIncomeAfterTax ?? 0) +
    (derived.sustainablePassiveIncome ?? 0);
  const hasPositiveFlow =
    baseIncome - expenses > 0 ||
    (isProvided(cpfLifeAnnual) &&
      baseIncome + cpfLifeAnnual - expenses > 0) ||
    saleProceeds.length > 0;
  if (!hasPositiveFlow)
    return notProjected(
      "Not yet projected — nothing is being invested each year and no property sale is planned, so the capital gap does not close under these assumptions.",
    );

  const r = inputs.realReturnBeforeFreedom;
  const lastAge = Math.min(inputs.longevityAge - 1, 100);
  let portfolio = derived.accessibleInvestableAssets;
  for (let age = inputs.currentAge + 1; age <= lastAge; age += 1) {
    let income = baseIncome;
    if (
      isProvided(cpfLifeAnnual) &&
      isProvided(inputs.cpf?.lifeCommencementAge) &&
      age >= inputs.cpf.lifeCommencementAge
    )
      income += cpfLifeAnnual;
    // A sold property stops earning rent from the sale age.
    for (const p of derived.propertyResults) {
      if (
        isProvided(p.plannedSaleAge) &&
        age >= p.plannedSaleAge &&
        p.annualNetRental !== 0
      )
        income -= p.annualNetRental;
    }
    portfolio = portfolio * (1 + r) + (income - expenses);
    if (portfolio < 0) portfolio = 0;
    for (const sale of saleProceeds) {
      if (sale.age === age) portfolio += sale.amount;
    }
    if (portfolio >= derived.freedomNumber)
      return {
        age,
        status: "projected",
        reason: `Projected under your assumptions: ${((r ?? 0) * 100).toFixed(1)}% real return a year, with your current annual saving and any planned property sale included.`,
        assumptions,
      };
  }
  return notProjected(
    "Not yet projected — the Freedom Number is not reached by the longevity age under these assumptions.",
  );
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
 * NOT redistributed, rounded to the nearest integer. The result is
 * flagged provisional whenever any dimension is provisional or
 * not-applicable, with the missing inputs listed so the UI can offer
 * completion and recalculation.
 */
export function calculateFreedomScoreV2(
  inputs: FreedomScoreV2Inputs,
): FreedomScoreV2Result {
  const errors = validateFreedomScoreV2Inputs(inputs);
  if (errors.length > 0) throw new FreedomScoreV2ValidationError(errors);

  const liquid = liquidAssetsV2(inputs);
  const listed = listedInvestmentsV2(inputs);
  const accessible = accessibleInvestableAssetsV2(inputs);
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
  const missingNetWorth = (
    Object.entries(netWorthComponents) as [string, number | null][]
  )
    .filter(([, v]) => !isProvided(v))
    .map(([k]) => k);
  const totalNetWorth =
    (accessible ?? 0) +
    (cpfTotal ?? 0) +
    (totalPropertyEquity ?? 0) +
    (inputs.otherAssets ?? 0) -
    (inputs.otherLiabilities ?? 0);

  const dimensions = dimensionScoresV2(inputs, {
    accessibleInvestableAssets: accessible,
    liquidAssets: liquid,
    sustainablePassiveIncome: sustainable,
    freedomNumber: freedomNum,
    lifestyleCoverage,
    emergencyFundMonths: emergencyMonths,
    savingsRate,
  });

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
  const provisionalDimensions = dimensions.filter(
    (d) => d.status !== "complete",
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
    accessibleInvestableAssets: accessible,
    sustainablePassiveIncome: sustainable,
    freedomNumber: freedomNum,
    propertyResults,
  });

  return {
    inputs,
    liquidAssets: liquid,
    listedInvestments: listed,
    accessibleInvestableAssets: accessible,
    cpf: {
      oa: inputs.cpf?.oa ?? null,
      sa: inputs.cpf?.sa ?? null,
      ra: inputs.cpf?.ra ?? null,
      ma: inputs.cpf?.ma ?? null,
      total: cpfTotal,
      lifeAnnualPayout: isProvided(inputs.cpf?.lifeMonthlyPayout)
        ? inputs.cpf.lifeMonthlyPayout * 12
        : null,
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
    },
    freedomNumber: {
      value: freedomNum,
      withdrawalRate: inputs.withdrawalRate,
      withdrawalRateIsAssumption: true,
      missingInputs: isProvided(inputs.annualRetirementExpenses)
        ? []
        : ["annualRetirementExpenses"],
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
      provisional: provisionalDimensions.length > 0,
      provisionalDimensions: provisionalDimensions.map((d) => d.id),
      missingInputs,
      weakest,
      strongest,
    },
    flexibility: {
      selectedScenario: inputs.selectedScenario,
      scenarios: flexibilityScenariosV2(inputs, sustainable),
    },
    projectedFreedomAge: projected,
  };
}

/** Default withdrawal rate (4%) for callers that do not set one. */
export const DEFAULT_WITHDRAWAL_RATE_V2 = DEFAULT_WITHDRAWAL_RATE;
