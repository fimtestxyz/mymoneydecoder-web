/**
 * Wealth-ladder maths — embedded calculator in the article
 * "How to Become Rich and Richer in Singapore in 2027".
 *
 * Years from today to each rung (S$1m / S$3m / S$5m of
 * portfolio outside the home) with monthly compounding and
 * end-of-month contributions, reusing the first-million
 * engine so both articles agree: at 5% example growth,
 * S$3,000/mo from zero reaches S$1m in about 17.5 years,
 * S$3m in about 32.9 and S$5m in about 41.5.
 *
 * The return is an illustrative assumption chosen by the
 * reader, never a forecast. Monthly income per rung uses
 * the article's 3.5% example withdrawal. Inputs never leave
 * the device: no analytics, no storage.
 */

import { monthsToTarget } from "./first-million-calculator";
import { clampMoneyInput } from "./money-limits";

export const WEALTH_LADDER_RUNGS = [
  { label: "Rich", target: 1_000_000 },
  { label: "Richer", target: 3_000_000 },
  { label: "Richest", target: 5_000_000 },
] as const;

/** Example withdrawal rate used across the article. */
export const LADDER_WITHDRAWAL_RATE = 0.035;

export interface WealthLadderInputs {
  /** Current age, for the age read-out per rung. */
  age: number;
  /** Portfolio already invested today, outside CPF and home (S$). */
  startingAmount: number;
  /** Amount saved and invested every month (S$). */
  monthlyInvesting: number;
  /** Illustrative annual return, e.g. 0.05. Not guaranteed. */
  annualReturn: number;
}

export interface WealthLadderRung {
  label: string;
  target: number;
  /** Already at or past this rung today. */
  alreadyThere: boolean;
  /** Years from today; null if never reached on these inputs. */
  years: number | null;
  /** Age at crossing; null when years is null. */
  ageAtRung: number | null;
  /** Example monthly income at 3.5% withdrawal (S$). */
  monthlyIncome: number;
}

export interface WealthLadderResult {
  rungs: WealthLadderRung[];
  /** Years saved to the next unreached rung by investing S$500/mo more. */
  lever: { label: string; yearsEarlier: number } | null;
}

function clampFinite(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function wealthLadderOutcome(
  raw: WealthLadderInputs,
): WealthLadderResult {
  const age = clampFinite(raw.age, 16, 90);
  const startingAmount = clampMoneyInput(raw.startingAmount);
  const monthlyInvesting = clampMoneyInput(raw.monthlyInvesting);
  const annualReturn = clampFinite(raw.annualReturn, 0, 0.15);

  const rungs: WealthLadderRung[] = WEALTH_LADDER_RUNGS.map(
    ({ label, target }) => {
      const months = monthsToTarget(
        target,
        startingAmount,
        monthlyInvesting,
        annualReturn,
      );
      const years = months === null ? null : months / 12;
      return {
        label,
        target,
        alreadyThere: startingAmount >= target,
        years,
        ageAtRung: years === null ? null : age + years,
        monthlyIncome: (target * LADDER_WITHDRAWAL_RATE) / 12,
      };
    },
  );

  let lever: WealthLadderResult["lever"] = null;
  const next = rungs.find((r) => !r.alreadyThere && r.years !== null);
  if (next && next.years !== null && next.years > 0) {
    const fasterMonths = monthsToTarget(
      next.target,
      startingAmount,
      monthlyInvesting + 500,
      annualReturn,
    );
    if (fasterMonths !== null) {
      const yearsEarlier = next.years - fasterMonths / 12;
      if (yearsEarlier > 0.05) {
        lever = { label: next.label, yearsEarlier };
      }
    }
  }

  return { rungs, lever };
}
