/**
 * Freedom Number explorer — the educational scenario formula.
 *
 * Freedom Number = Monthly Retirement Expenses × 12 ÷ Withdrawal Rate.
 *
 * This is a deliberately small, pure module: it is the ONLY arithmetic
 * the homepage performs. The homepage never calls the Freedom Score
 * engine (lib/freedom-score-v2.ts) and never computes a personal
 * Freedom Score — the explorer answers "what assets would this
 * spending level need at this withdrawal rate?", which is a scenario
 * question, not a score.
 *
 * The withdrawal rate is an assumption the visitor picks, not a
 * recommendation: the UI must say it is illustrative and not a
 * guaranteed sustainable rate.
 */

/** Withdrawal rates the explorer offers, as fractions. */
export const WITHDRAWAL_RATES = [0.025, 0.03, 0.035, 0.04] as const;

export type WithdrawalRate = (typeof WITHDRAWAL_RATES)[number];

/** Default explorer inputs — the example in the results preview. */
export const FREEDOM_NUMBER_EXAMPLE_MONTHLY_EXPENSES = 5_000;
export const FREEDOM_NUMBER_EXAMPLE_WITHDRAWAL_RATE: WithdrawalRate = 0.04;

/** Explorer input ranges (slider bounds; typed input is not capped). */
export const FREEDOM_NUMBER_EXPENSES_MIN = 1_000;
export const FREEDOM_NUMBER_EXPENSES_MAX = 20_000;
export const FREEDOM_NUMBER_EXPENSES_STEP = 250;

/**
 * Freedom Number for a monthly retirement spending level and a
 * withdrawal rate: monthly × 12 ÷ rate, rounded to the nearest dollar.
 * Throws on non-finite, negative, or zero-rate inputs — the UI never
 * passes those (the rate comes from a fixed set of buttons, expenses
 * are floored at 0 by the input).
 */
export function freedomNumber(
  monthlyRetirementExpenses: number,
  withdrawalRate: number,
): number {
  if (!Number.isFinite(monthlyRetirementExpenses) || monthlyRetirementExpenses < 0) {
    throw new Error("monthly retirement expenses must be a finite number ≥ 0");
  }
  if (!Number.isFinite(withdrawalRate) || withdrawalRate <= 0) {
    throw new Error("withdrawal rate must be a finite number > 0");
  }
  return Math.round((monthlyRetirementExpenses * 12) / withdrawalRate);
}

/** S$ formatting, matching the site's existing `S$1,500,000` style. */
export function formatSgd(value: number): string {
  const rounded = Math.round(value);
  return rounded < 0
    ? `-S$${Math.abs(rounded).toLocaleString("en-SG")}`
    : `S$${rounded.toLocaleString("en-SG")}`;
}

/** "4%" — the rate as a percent label for the selector buttons. */
export function formatWithdrawalRate(rate: number): string {
  // One decimal, trailing ".0" trimmed: 0.025 -> "2.5%", 0.04 -> "4%".
  // (Math.round would turn 2.5% into "3%".)
  return `${Number((rate * 100).toFixed(1)).toString()}%`;
}

/**
 * Shared display formatters for the Freedom Score calculator results
 * (moved from components/FreedomCalculator.tsx so the extracted
 * results components and lib/freedom-score-results.ts format exactly
 * the same way). Missing values are never rendered as zero.
 */

/** S$ amount, or "Not provided" when the figure is missing. */
export function formatSGD(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value))
    return "Not provided";
  const rounded = Math.round(value);
  return rounded < 0
    ? `-S$${Math.abs(rounded).toLocaleString("en-SG")}`
    : `S$${rounded.toLocaleString("en-SG")}`;
}

/** S$ amount, or an em dash when the figure is missing. */
export function formatSGDOrDash(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value))
    return "—";
  const rounded = Math.round(value);
  return rounded < 0
    ? `-S$${Math.abs(rounded).toLocaleString("en-SG")}`
    : `S$${rounded.toLocaleString("en-SG")}`;
}

/** A ratio as a whole percent ("98%"), or an em dash when missing. */
export function formatCoverage(ratio: number | null | undefined): string {
  if (ratio === null || ratio === undefined || !Number.isFinite(ratio))
    return "—";
  return `${ratio < 1 ? Math.min(99, Math.round(ratio * 100)) : Math.round(ratio * 100)}%`;
}

/** A ratio as a percent ("4%", "2.5%") — the rate itself, never null. */
export function formatPct(value: number): string {
  const pct = value * 100;
  return `${pct.toFixed(pct % 1 === 0 ? 0 : 1)}%`;
}

/** A month count to one decimal ("100.0 months"), or an em dash. */
export function formatMonths(months: number | null | undefined): string {
  if (months === null || months === undefined || !Number.isFinite(months))
    return "—";
  return `${months.toFixed(1)} months`;
}
