/**
 * Canonical lifestyle ladder, site-wide: Lean S$60k/yr (S$5,000/mo,
 * the hero example), Comfortable S$120k, Fat S$240k. Articles, FAQ
 * and visuals use the same figures — change them together.
 *
 * FIRE calculator assumptions — the only place calculator defaults and
 * presets live. Components import from here; nothing is hard-coded in
 * the UI. All spending figures are illustrative starting points the
 * user can change; they are not recommendations.
 */

export const FIRE_DEFAULTS = {
  currentAge: 40,
  targetFireAge: 50,
  /** Illustrative starting value; the user enters their own figure. */
  investableAssets: 500_000,
  /** Illustrative starting value (S$3,000 a month); user-editable. */
  annualInvestment: 36_000,
  expectedReturn: 0.06,
  inflation: 0.025,
  withdrawalRate: 0.04,
} as const;

export const AGE_LIMITS = {
  current: { min: 18, max: 80 },
  target: { min: 25, max: 80 },
} as const;

export type LifestyleId = "lean" | "comfortable" | "fat" | "custom";

export interface Lifestyle {
  id: LifestyleId;
  label: string;
  /** Annual retirement spending in today's S$; null for Custom. */
  annualSpending: number | null;
  /** Short illustrative note shown under the label. */
  note: string;
}

export const LIFESTYLES: Lifestyle[] = [
  {
    id: "lean",
    label: "Lean FIRE",
    annualSpending: 60_000,
    note: "About S$5,000 a month",
  },
  {
    id: "comfortable",
    label: "Comfortable FIRE",
    annualSpending: 120_000,
    note: "About S$10,000 a month",
  },
  {
    id: "fat",
    label: "Fat FIRE",
    annualSpending: 240_000,
    note: "About S$20,000 a month",
  },
  {
    id: "custom",
    label: "Custom",
    annualSpending: null,
    note: "Enter your own annual spending",
  },
];

/** Nominal expected-return presets (fractions); Custom is user-entered. */
export const RETURN_PRESETS = [0.04, 0.06, 0.08] as const;

/** Withdrawal-rate presets (fractions); Custom is user-entered. */
export const WITHDRAWAL_PRESETS = [0.03, 0.035, 0.04] as const;

/** Last age the projection runs to when looking for a FIRE age. */
export const PROJECTION_HORIZON_AGE = 100;

/** What-if levers shown on the results dashboard. */
export const WHAT_IFS = {
  /** Extra monthly investment, in S$. */
  extraMonthlyInvestment: 500,
  /** Annual spending reduction, in S$. */
  spendingReduction: 10_000,
  /** Extra years worked past the target FIRE age. */
  retireLaterYears: 2,
} as const;
