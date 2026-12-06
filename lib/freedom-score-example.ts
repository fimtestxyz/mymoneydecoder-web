/**
 * The homepage Freedom Score section's ILLUSTRATIVE example.
 *
 * Every figure in the section comes from this one module, so the
 * section can never drift out of sync with itself. Nothing here
 * belongs to the visitor: the example is a fixed, labelled
 * illustration, and the homepage computes no personal score.
 *
 * Internal consistency — each figure is derived from the ones above
 * it, and lib/freedom-score-example.test.ts asserts every link:
 *
 * - Score 72 = the weighted sum of the five dimension scores:
 *   80×0.35 + 60×0.25 + 70×0.20 + 80×0.10 + 70×0.10 = 28+15+14+8+7.
 *   72 sits in the methodology's 60–79 band, "Approaching Financial
 *   Independence".
 * - Freedom Number S$1,500,000 = the explorer formula at the example
 *   inputs: S$5,000/month × 12 ÷ 4%.
 * - Financial Progress 80 = accessible assets ÷ Freedom Number:
 *   S$1,200,000 ÷ S$1,500,000.
 * - FI progress 80% = accessible assets ÷ Freedom Number:
 *   S$1,200,000 ÷ S$1,500,000 — the same ratio as Financial Progress,
 *   shown as the visual bar in the results preview (2.0 Phase 2 part 1).
 * - Freedom Gap S$300,000 = Freedom Number − accessible assets.
 * - Passive Income 60 = 60% coverage of retirement spending:
 *   S$36,000/year sustainable passive income ÷ S$60,000/year
 *   retirement spending.
 * - Current Financial Independence Status "Approaching Financial
 *   Independence": assets ÷ Freedom Number is 0.8 — above the 0.5
 *   approaching threshold, below 1.
 * - Projected Freedom Age 50: a simple real-terms illustration, not
 *   an engine projection — the example person is 45, saves S$2,000 a
 *   month, and earns a 2.91% real return (6% nominal less 3%
 *   inflation, the same assumptions as the full calculator). At that
 *   rate S$1,200,000 reaches S$1,500,000 in today's dollars in
 *   ≈4.8 years, i.e. age ≈50. The section footnotes these
 *   assumptions next to the figure.
 *
 * Dimension names are the spec's display names; they map to the
 * methodology's Resilience / Accumulation / Flexibility dimensions.
 * Explanations are shortened from /freedom-score-methodology §2.
 */

export interface FreedomScoreExampleDimension {
  id: string;
  name: string;
  /** Weight as a fraction (0.35 = 35%). */
  weight: number;
  /** Dimension score, 0–100. */
  score: number;
  explanation: string;
}

export const FREEDOM_SCORE_EXAMPLE_DIMENSIONS: FreedomScoreExampleDimension[] = [
  {
    id: "financial-progress",
    name: "Financial Progress",
    weight: 0.35,
    score: 80,
    explanation:
      "Accessible investable assets against the Freedom Number.",
  },
  {
    id: "passive-income",
    name: "Passive Income",
    weight: 0.25,
    score: 60,
    explanation:
      "How much of retirement spending sustainable passive income covers.",
  },
  {
    id: "financial-resilience",
    name: "Financial Resilience",
    weight: 0.2,
    score: 70,
    explanation:
      "How many months of essential spending liquid assets cover.",
  },
  {
    id: "wealth-accumulation",
    name: "Wealth Accumulation",
    weight: 0.1,
    score: 80,
    explanation: "Savings rate against a 50% reference rate.",
  },
  {
    id: "lifestyle-flexibility",
    name: "Lifestyle Flexibility",
    weight: 0.1,
    score: 70,
    explanation:
      "How much of retirement spending recurring income covers under a chosen way of working.",
  },
];

/** Weighted points a dimension contributes to the overall score. */
export function exampleDimensionPoints(
  dimension: FreedomScoreExampleDimension,
): number {
  return dimension.score * dimension.weight;
}

export const FREEDOM_SCORE_EXAMPLE = {
  score: 72,
  bandLabel: "Approaching Financial Independence",
  bandDescription:
    "An example in the 60–79 band: approaching financial independence under its own assumptions — not a guarantee of retirement.",
  /** Monthly retirement spending the example assumes, S$. */
  monthlyRetirementExpenses: 5_000,
  /** Withdrawal rate the example assumes, as a fraction. */
  withdrawalRate: 0.04,
  /** S$5,000 × 12 ÷ 4% — the explorer default. */
  freedomNumber: 1_500_000,
  /** 80% of the Freedom Number (Financial Progress 80). */
  accessibleInvestableAssets: 1_200_000,
  /** Freedom Number − accessible assets. */
  freedomGap: 300_000,
  /** Accessible investable assets ÷ Freedom Number (Financial Progress 80). */
  fiProgress: 0.8,
  /** Share of retirement spending covered by sustainable passive income. */
  passiveIncomeCoverage: 0.6,
  /** 60% × S$60,000/year retirement spending. */
  sustainablePassiveIncomeAnnual: 36_000,
  fiStatus: "Approaching Financial Independence",
  /** Illustrative, from the simple real-terms model above. */
  projectedFreedomAge: 50,
  /** Age the projected-age illustration starts from. */
  exampleAge: 45,
  /** Monthly saving the projected-age illustration assumes, S$. */
  exampleMonthlyContribution: 2_000,
  /** Real return the projected-age illustration assumes (6% nominal less 3% inflation). */
  exampleRealReturn: 0.0291,
  dimensions: FREEDOM_SCORE_EXAMPLE_DIMENSIONS,
} as const;

/**
 * The three educational next steps shown under the results preview.
 * Conditional wording throughout ("a person in this position might…")
 * — an illustration of what the example figures point at, never
 * instructions to the visitor.
 */
export const FREEDOM_SCORE_EXAMPLE_NEXT_STEPS: string[] = [
  "A person in this position might look at whether their emergency reserves cover 12 months of essential spending — the Financial Resilience dimension.",
  "They might explore what additional sustainable passive income would do to the 60% coverage figure — the Passive Income dimension.",
  "To see a definitive score, the full calculator asks for the actual assets, income and assumptions behind these illustrative figures.",
];
