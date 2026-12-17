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
  blurb: string;
  defaultRate: number;
  rateNote: string;
  job: string;
}

export const CASH_ALLOCATION_CATEGORIES: CashAllocationCategory[] = [
  {
    id: "savings",
    label: "Instant-access savings (incl. digital banks)",
    defaultPercentage: 20,
    blurb: "Emergency and everyday money you can reach straight away.",
    defaultRate: 1.48,
    rateNote: "MariBank ongoing example; caps/conditions apply",
    job: "Reachable now · SDIC to S$100k/bank",
  },
  {
    id: "fixed-deposits",
    label: "Fixed deposits",
    defaultPercentage: 30,
    blurb: "Known-date money locked until maturity.",
    defaultRate: 2.3,
    rateNote: "CIMB/RHB 12-month example",
    job: "Locked/dated · SDIC to S$100k/bank",
  },
  {
    id: "tbills-ssbs",
    label: "T-bills / SSBs",
    defaultPercentage: 20,
    blurb: "Government-backed dated money; SSB can redeem monthly.",
    defaultRate: 2.18,
    rateNote: "6-month T-bill cut-off, 17 Dec 2026 auction",
    job: "Dated · government-backed",
  },
  {
    id: "cash-management",
    label: "Cash management funds",
    defaultPercentage: 20,
    blurb: "Near-access invested cash; yield projected, not guaranteed.",
    defaultRate: 1.7,
    rateNote: "StashAway Simple projected example; comparison range 1.4–2.2% target/projected",
    job: "Near-access · not SDIC-covered",
  },
  {
    id: "long-term-investments",
    label: "Longer-term investments",
    defaultPercentage: 10,
    blurb: "Money with no near-term job, invested for years; value can fall.",
    defaultRate: 4,
    rateNote: "Illustrative assumed return, not a cash rate",
    job: "Invested · risk, not SDIC-covered",
  },
];

/**
 * Bounds for the total-cash input, in S$. The max is the shared
 * S$1bn sanity cap (lib/money-limits MAX_MONEY_INPUT), not a
 * household limit — typed totals above the old S$10m cap are
 * honoured, and only absurd values are clamped to keep the
 * arithmetic finite.
 */
export const AMOUNT_LIMITS = {
  min: 0,
  max: 1_000_000_000,
} as const;

/** Bounds for each percentage input. */
export const PERCENTAGE_LIMITS = {
  min: 0,
  max: 100,
} as const;
