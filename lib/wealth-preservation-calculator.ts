/**
 * Wealth-preservation maths — embedded calculator in the
 * article "Wealth Preservation in Singapore: Keep What You
 * Built".
 *
 * One question, answered plainly: what will today's capital
 * buy in the future, at a chosen return and inflation rate?
 * Nominal value compounds the return; real value divides by
 * compounded inflation, so both are shown side by side and
 * never confused.
 *
 * Return and inflation are illustrative assumptions chosen
 * by the reader, never promises. Inputs never leave the
 * device: no analytics, no storage.
 */

import { clampMoneyInput } from "./money-limits";

export interface PreservationPreset {
  label: string;
  /** Illustrative annual return as a percentage, e.g. 2.22 for 2.22%. */
  returnPct: number;
}

/** Article-example returns, labelled with their Dec 2026 source. */
export const PRESERVATION_PRESETS: PreservationPreset[] = [
  { label: "Idle cash 0.5%", returnPct: 0.5 },
  { label: "SSB average 2.22%", returnPct: 2.22 },
  { label: "CPF SA 4.0%", returnPct: 4 },
];

export interface PreservationInputs {
  /** Capital today, in S$. */
  capital: number;
  /** Illustrative annual return as a fraction. Not guaranteed. */
  returnRate: number;
  /** Illustrative annual inflation as a fraction. */
  inflationRate: number;
  /** Years ahead. */
  years: number;
}

export interface PreservationResult {
  /** Capital in future dollars (S$). */
  nominalValue: number;
  /** Purchasing power in today's dollars (S$). */
  realValue: number;
  /** Real gain or loss versus today's capital (S$). */
  realChange: number;
  /** Return needed each year just to match inflation (%). */
  breakEvenReturnPct: number;
}

function clampFinite(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function preservationOutcome(
  raw: PreservationInputs,
): PreservationResult {
  const capital = clampMoneyInput(raw.capital);
  const returnRate = clampFinite(raw.returnRate, -0.05, 0.15);
  const inflationRate = clampFinite(raw.inflationRate, 0, 0.1);
  const years = clampFinite(raw.years, 1, 40);

  const nominalValue = capital * Math.pow(1 + returnRate, years);
  const realValue = nominalValue / Math.pow(1 + inflationRate, years);

  return {
    nominalValue,
    realValue,
    realChange: realValue - capital,
    breakEvenReturnPct: inflationRate * 100,
  };
}
