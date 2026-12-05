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
  return `S$${Math.round(value).toLocaleString("en-SG")}`;
}

/** "4%" — the rate as a percent label for the selector buttons. */
export function formatWithdrawalRate(rate: number): string {
  // One decimal, trailing ".0" trimmed: 0.025 -> "2.5%", 0.04 -> "4%".
  // (Math.round would turn 2.5% into "3%".)
  return `${Number((rate * 100).toFixed(1)).toString()}%`;
}
