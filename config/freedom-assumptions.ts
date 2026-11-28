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
 * Score weights (spec §13) and scenario levers (spec §18) live in the
 * engine (lib/freedom-calculator.ts) as calculation constants, so there
 * is a single source of truth for them.
 */