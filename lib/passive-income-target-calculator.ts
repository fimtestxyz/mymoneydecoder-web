/**
 * Passive-income target maths — embedded calculator in the
 * article "Ways to Make Passive Income in Singapore in 2027".
 *
 * One question, answered plainly: how much capital does a
 * target monthly income need at a chosen yield, and what
 * does each S$100,000 pay at that yield? Capital needed is
 * annual income divided by yield — at example yields from
 * the article (SSB about 2.2%, STI ETF about 3.3%, a blended
 * 4%, S-REIT ETF about 5.9%), S$1,000/mo needs about
 * S$545,000, S$364,000, S$300,000 and S$203,000.
 *
 * The yield is an illustrative assumption chosen by the
 * reader, never a promise: dividends and distributions can
 * be cut, and a high yield usually means a fallen price.
 * Inputs never leave the device: no analytics, no storage.
 */

import { clampMoneyInput } from "./money-limits";

export interface PassiveIncomePreset {
  label: string;
  /** Illustrative yield as a percentage, e.g. 2.2 for 2.2%. */
  yieldPct: number;
}

/** Article-example yields, labelled with their Dec 2026 source. */
export const PASSIVE_INCOME_PRESETS: PassiveIncomePreset[] = [
  { label: "SSB about 2.2%", yieldPct: 2.2 },
  { label: "STI ETF about 3.3%", yieldPct: 3.3 },
  { label: "Blended 4%", yieldPct: 4 },
  { label: "S-REIT ETF about 5.9%", yieldPct: 5.9 },
];

export interface PassiveIncomeInputs {
  /** Monthly income the reader wants, in S$. */
  targetMonthlyIncome: number;
  /** Illustrative annual yield as a fraction, e.g. 0.04. Not guaranteed. */
  yieldRate: number;
  /** Capital already set aside for income today, in S$. */
  currentCapital: number;
}

export interface PassiveIncomeResult {
  /** Capital that pays the target at this yield (S$); null at 0% yield. */
  capitalNeeded: number | null;
  /** Still to build beyond current capital (S$); null at 0% yield. */
  capitalGap: number | null;
  /** Monthly income each S$100,000 pays at this yield (S$). */
  incomePer100k: number;
  /** Monthly income current capital pays at this yield (S$). */
  currentMonthlyIncome: number;
  /** Capital needed if the yield were 1 point lower — the fragility check. */
  capitalAtYieldMinusOne: number | null;
}

function clampFinite(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function passiveIncomeOutcome(
  raw: PassiveIncomeInputs,
): PassiveIncomeResult {
  const targetMonthlyIncome = clampMoneyInput(raw.targetMonthlyIncome);
  const currentCapital = clampMoneyInput(raw.currentCapital);
  const yieldRate = clampFinite(raw.yieldRate, 0, 0.15);

  const capitalNeeded =
    yieldRate > 0 ? (targetMonthlyIncome * 12) / yieldRate : null;
  const lowerYield = yieldRate - 0.01;

  return {
    capitalNeeded,
    capitalGap:
      capitalNeeded === null
        ? null
        : Math.max(0, capitalNeeded - currentCapital),
    incomePer100k: (100_000 * yieldRate) / 12,
    currentMonthlyIncome: (currentCapital * yieldRate) / 12,
    capitalAtYieldMinusOne:
      lowerYield > 0 ? (targetMonthlyIncome * 12) / lowerYield : null,
  };
}
