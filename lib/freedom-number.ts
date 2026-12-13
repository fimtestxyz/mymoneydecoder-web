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

/**
 * A fraction as a percent with the precision it needs, max 2dp,
 * trailing zeros trimmed: 0.04 -> "4%", 0.025 -> "2.5%",
 * 0.0355 -> "3.55%", 0.0004 -> "0.04%" (never a misleading "0%"
 * for a tiny but non-zero rate). A non-zero rate below 0.005%
 * rounds to 0 at 2dp, so it reads "<0.01%" (">-0.01%" when
 * negative) rather than claiming to be exactly zero.
 */
function formatPercentFraction(value: number): string {
  const pct = Number((value * 100).toFixed(2));
  if (pct === 0 && value !== 0) return value > 0 ? "<0.01%" : ">-0.01%";
  return `${pct.toString()}%`;
}

/** "4%" — the rate as a percent label for the selector buttons. */
export function formatWithdrawalRate(rate: number): string {
  return formatPercentFraction(rate);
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

/**
 * A ratio as a percent ("4%", "2.5%", "3.55%", "0.04%") — the rate
 * itself, never null. Up to 2dp, trailing zeros trimmed, so a tiny
 * rate never reads as "0%" and 3.55% is not flattened to "3.5%".
 */
export function formatPct(value: number): string {
  return formatPercentFraction(value);
}

/**
 * A Freedom Ratio to 2dp, capped at 0.99 until it reaches 1 — a
 * ratio of 0.996 must not read "1.00" beside a 99% coverage figure.
 */
export function formatFreedomRatio(ratio: number): string {
  return (ratio < 1 ? Math.min(ratio, 0.99) : ratio).toFixed(2);
}

/**
 * A component score out of 100 for display: capped at 99 until it
 * reaches 100, so 99.6 never rounds up to a "100 / 100" not yet
 * earned.
 */
export function displayComponentScore(score: number): number {
  return score < 100 ? Math.min(99, Math.round(score)) : Math.round(score);
}

/** A month count to one decimal ("100.0 months"), or an em dash. */
export function formatMonths(months: number | null | undefined): string {
  if (months === null || months === undefined || !Number.isFinite(months))
    return "—";
  return `${months.toFixed(1)} months`;
}
