/**
 * Freedom Calculator assumptions — the only place calculator defaults,
 * presets and scenario levers live. Components import from here; nothing
 * is hard-coded in the UI. All figures are illustrative starting points
 * the user can change; they are not recommendations.
 */

export const FREEDOM_DEFAULTS = {
  currentAge: 42,
  targetFreedomAge: 55,
  /** Illustrative starting value (S$12,000 a month take-home); user-editable. */
  monthlyTakeHome: 12_000,
  monthlyOtherActiveIncome: 0,
  /** Illustrative starting values for recurring income, per month; user-editable. */
  monthlyDividends: 400,
  monthlyInterest: 100,
  monthlyRental: 0,
  monthlyBusiness: 0,
  monthlyOtherPassive: 0,
  /** Illustrative starting value (S$8,000 a month); user-editable. */
  monthlyCurrentSpending: 8_000,
  inflation: 0.03,
  returnBefore: 0.06,
  returnDuring: 0.05,
  longevityAge: 90,
  /** Illustrative starting asset values; user-editable. */
  cash: 50_000,
  investments: 400_000,
  cpf: 250_000,
  primaryResidenceValue: 1_200_000,
  investmentPropertyValue: 0,
  otherPropertyValue: 0,
  businessValue: 0,
  otherAssets: 0,
  mortgage: 400_000,
  otherLoans: 0,
  creditCardDebt: 0,
  otherLiabilities: 0,
} as const;

export const AGE_LIMITS = {
  current: { min: 18, max: 80 },
  target: { min: 25, max: 80 },
} as const;

export const LONGEVITY_LIMITS = { min: 70, max: 100 } as const;

export const ASSUMPTION_LIMITS = {
  inflation: { min: 0, max: 0.06 },
  returnBefore: { min: 0, max: 0.15 },
  returnDuring: { min: 0, max: 0.15 },
} as const;

/** Last age the projection runs to when looking for a Freedom Age. */
export const PROJECTION_HORIZON_AGE = 100;

export const COUNTRIES = [
  "Singapore",
  "Malaysia",
  "Australia",
  "United Kingdom",
  "United States",
  "Other",
] as const;

export const MARITAL_STATUSES = [
  "Single",
  "Married / partnered",
  "Divorced / separated",
  "Widowed",
] as const;

export const EMPLOYMENT_STATUSES = [
  "Employed full-time",
  "Employed part-time",
  "Self-employed",
  "Not currently working",
  "Semi-retired",
] as const;

export interface ExpenseCategory {
  id: string;
  label: string;
  /** Illustrative monthly starting value, S$. */
  defaultMonthly: number;
}

/** Spending-estimate categories (spec §6, Option B). Defaults sum to S$8,000 a month. */
export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  { id: "housing", label: "Housing", defaultMonthly: 2500 },
  { id: "food", label: "Food", defaultMonthly: 1200 },
  { id: "transport", label: "Transport", defaultMonthly: 600 },
  { id: "childcare", label: "Childcare / education", defaultMonthly: 800 },
  { id: "insurance", label: "Insurance", defaultMonthly: 500 },
  { id: "healthcare", label: "Healthcare", defaultMonthly: 300 },
  { id: "utilities", label: "Utilities", defaultMonthly: 250 },
  { id: "travel", label: "Travel", defaultMonthly: 500 },
  { id: "entertainment", label: "Entertainment", defaultMonthly: 300 },
  { id: "family-support", label: "Family support", defaultMonthly: 500 },
  { id: "other", label: "Other", defaultMonthly: 550 },
];

/**
 * Score weights and scenario levers for the v2 engine live below, so
 * there is a single source of truth for them.
 */

/* ------------------------------------------------------------------ */
/* Freedom Score v2 (lib/freedom-score-v2.ts)                          */
/* ------------------------------------------------------------------ */

/** Supported withdrawal rates for the v2 Freedom Number (spec §5). */
export const WITHDRAWAL_RATE_OPTIONS = [0.025, 0.03, 0.035, 0.04] as const;

/** Default withdrawal rate: 4% (spec §5). */
export const DEFAULT_WITHDRAWAL_RATE = 0.04 as const;

/** Five-dimension weights for the v2 Freedom Score (spec §2): 35/25/20/10/10. */
export const FREEDOM_SCORE_V2_WEIGHTS = {
  financialProgress: 0.35,
  passiveIncome: 0.25,
  resilience: 0.2,
  accumulation: 0.1,
  flexibility: 0.1,
} as const;

/** Target emergency-fund size for a full resilience score: 12 months. */
export const RESILIENCE_TARGET_MONTHS = 12;

/** Savings rate that earns a full accumulation score: 50% of after-tax income. */
export const ACCUMULATION_REFERENCE_RATE = 0.5;

/**
 * Accumulation phase-in: employment income below this annual amount
 * (S$1,000 a month) scales the accumulation score down linearly to
 * zero. Without it, S$1 of income with S$0 expenses scored a full
 * 100 for accumulation (+10 overall) while S$0 income was
 * not-applicable — a cliff at a meaningless income. At or above
 * this amount the dimension scores exactly as before.
 */
export const ACCUMULATION_INCOME_PHASE_IN = 12_000;

/** Flexibility scenarios (spec §10): each carries its own expected recurring income. */
export const FLEXIBILITY_SCENARIOS = [
  { id: "full-time", label: "Full-time work" },
  { id: "part-time", label: "Part-time work" },
  { id: "self-employment", label: "Self-employment" },
  { id: "career-break", label: "Career break" },
  { id: "complete-retirement", label: "Complete retirement" },
] as const;