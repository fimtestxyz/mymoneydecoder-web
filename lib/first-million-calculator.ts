/**
 * First-million maths — embedded calculator in the article
 * "Your First S$1 Million Is Probably Paper — Here's the Spendable One".
 *
 * Future value with monthly compounding and end-of-month
 * contributions. The return is an illustrative assumption chosen
 * by the reader, never a forecast: at 5% the article's derived
 * table must reproduce (S$3,000/mo from zero ≈ 17.5 years).
 *
 * Inputs never leave the device: no analytics, no storage.
 */

import { clampMoneyInput } from "./money-limits";

export const FIRST_MILLION_TARGET = 1_000_000;

export interface FirstMillionInputs {
  /** Current age, for the age/year read-out. */
  age: number;
  /** Liquid savings already invested today (S$). */
  startingAmount: number;
  /** Amount kept and invested every month (S$). */
  monthlyInvesting: number;
  /** Illustrative annual return, e.g. 0.05. Not guaranteed. */
  annualReturn: number;
}

export interface FirstMillionMilestone {
  amount: number;
  /** Years from now, or null if never reached on these inputs. */
  years: number | null;
}

export interface FirstMillionResult {
  /** Already at or past S$1m today. */
  alreadyThere: boolean;
  /** Years to S$1m; null if never reached (no growth, no saving). */
  years: number | null;
  /** Age at crossing; null when years is null. */
  ageAtMillion: number | null;
  /** Total paid in by crossing (starting amount + contributions). */
  contributions: number;
  /** Growth share of the S$1m at crossing. */
  growth: number;
  milestones: FirstMillionMilestone[];
  /** Years saved by investing S$500/mo more; null if not applicable. */
  leverYearsEarlier: number | null;
}

function clampFinite(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Exact months for `start` growing at `annualReturn` with
 * end-of-month contributions `monthly` to reach `target`.
 * Returns null when the target is never reached.
 */
export function monthsToTarget(
  target: number,
  startingAmount: number,
  monthly: number,
  annualReturn: number,
): number | null {
  if (startingAmount >= target) return 0;
  const r = annualReturn / 12;
  if (r <= 0) {
    if (monthly <= 0) return null;
    return (target - startingAmount) / monthly;
  }
  if (monthly <= 0 && startingAmount <= 0) return null;
  const numerator = target * r + monthly;
  const denominator = startingAmount * r + monthly;
  if (denominator <= 0) return null;
  return Math.log(numerator / denominator) / Math.log(1 + r);
}

export function firstMillionOutcome(
  raw: FirstMillionInputs,
): FirstMillionResult {
  const age = clampFinite(raw.age, 16, 90);
  // Money fields have no household-level cap: only the shared
  // S$1bn-per-field sanity limit that keeps arithmetic finite.
  const startingAmount = clampMoneyInput(raw.startingAmount);
  const monthlyInvesting = clampMoneyInput(raw.monthlyInvesting);
  const annualReturn = clampFinite(raw.annualReturn, 0, 0.15);

  const months = monthsToTarget(
    FIRST_MILLION_TARGET,
    startingAmount,
    monthlyInvesting,
    annualReturn,
  );
  const years = months === null ? null : months / 12;
  const alreadyThere = startingAmount >= FIRST_MILLION_TARGET;

  const contributions =
    months === null
      ? startingAmount
      : Math.min(
          FIRST_MILLION_TARGET,
          startingAmount + monthlyInvesting * months,
        );
  const growth = Math.max(0, FIRST_MILLION_TARGET - contributions);

  const milestones = [100_000, 500_000, FIRST_MILLION_TARGET].map(
    (amount) => {
      const m = monthsToTarget(
        amount,
        startingAmount,
        monthlyInvesting,
        annualReturn,
      );
      return { amount, years: m === null ? null : m / 12 };
    },
  );

  let leverYearsEarlier: number | null = null;
  if (months !== null && months > 0) {
    const faster = monthsToTarget(
      FIRST_MILLION_TARGET,
      startingAmount,
      monthlyInvesting + 500,
      annualReturn,
    );
    if (faster !== null) leverYearsEarlier = (months - faster) / 12;
  }

  return {
    alreadyThere,
    years,
    ageAtMillion: years === null ? null : age + years,
    contributions,
    growth,
    milestones,
    leverYearsEarlier,
  };
}
