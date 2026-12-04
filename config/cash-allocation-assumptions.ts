/**
 * Cash allocation planner assumptions — the only place calculator
 * defaults, category definitions and input bounds live. Components
 * import from here; nothing is hard-coded in the UI. All figures are
 * illustrative starting points the user can change; they are not
 * recommendations, and no category implies a product suggestion.
 */

export const CASH_ALLOCATION_DEFAULTS = {
  /** Illustrative starting value — the article's S$500,000 example. */
  totalAmount: 500_000,
} as const;

export type CashCategoryId =
  | "savings"
  | "fixed-deposits"
  | "tbills-ssbs"
  | "cash-management"
  | "long-term-investments";

export interface CashAllocationCategory {
  id: CashCategoryId;
  label: string;
  /** Illustrative starting percentage; defaults sum to 100. */
  defaultPercentage: number;
  /** Neutral description of what the category is for — not advice. */
  blurb: string;
}

export const CASH_ALLOCATION_CATEGORIES: CashAllocationCategory[] = [
  {
    id: "savings",
    label: "Savings accounts",
    defaultPercentage: 20,
    blurb: "Money you can reach straight away, for emergencies and everyday spending.",
  },
  {
    id: "fixed-deposits",
    label: "Fixed deposits",
    defaultPercentage: 30,
    blurb: "Cash set aside for a fixed term, usually for a known future expense.",
  },
  {
    id: "tbills-ssbs",
    label: "T-bills / SSBs",
    defaultPercentage: 20,
    blurb: "Short-term Singapore government securities, often used for cash needed within a year or two.",
  },
  {
    id: "cash-management",
    label: "Cash management funds",
    defaultPercentage: 20,
    blurb: "Low-risk funds that hold cash-like instruments, for money between uses.",
  },
  {
    id: "long-term-investments",
    label: "Longer-term investments",
    defaultPercentage: 10,
    blurb: "Cash you can afford to leave invested for years, for growth over time.",
  },
];

/** Bounds for the total-cash input, in S$. */
export const AMOUNT_LIMITS = {
  min: 0,
  max: 10_000_000,
} as const;

/** Bounds for each percentage input. */
export const PERCENTAGE_LIMITS = {
  min: 0,
  max: 100,
} as const;
