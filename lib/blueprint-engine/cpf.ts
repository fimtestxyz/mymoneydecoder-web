/**
 * CPF modelling for the Freedom Blueprint engine.
 *
 * MVP assumptions (stated here and in METHODOLOGY.md — the simplified
 * treatment is deliberate, and the real CPF rules are more complex):
 *
 * - OA and SA/RA balances grow at the user-supplied `cpfGrowthRate`
 *   assumption, compounded monthly.
 * - CPF balances are NOT investable or eligible before age 55.
 * - From age 55, the full OA + SA/RA balances are treated as eligible
 *   retirement assets. The real rules involve minimum sums (Full
 *   Retirement Sum etc.) — those are NOT modelled in the MVP; the
 *   simplification is stated, not hidden.
 * - CPF LIFE is a USER-SUPPLIED monthly estimate (`lifeEstimateMonthly`)
 *   starting at `lifeStartAge` (65 or 70). There is no built-in
 *   estimator and no CPF payout table in the engine.
 * - At the CPF LIFE start age the SA/RA balance is treated as
 *   annuitised: it leaves the asset pool and the monthly payout begins.
 *   Counting both the balance AND the payout would double-count the
 *   same money. The OA balance is unaffected and stays eligible.
 *
 * This is arithmetic on the user's own assumptions, not advice.
 */

import { CPF_ACCESSIBILITY_AGE } from "./methodology";
import type { CpfDetails } from "./types";

/** Monthly growth rate implied by an annual rate: (1 + annual)^(1/12) - 1. */
export function monthlyRate(annualRate: number): number {
  return Math.pow(1 + annualRate, 1 / 12) - 1;
}

/** True once a person has reached the CPF accessibility age. */
export function isCpfAccessible(ageYears: number): boolean {
  return ageYears >= CPF_ACCESSIBILITY_AGE;
}

/**
 * CPF balances eligible as retirement assets at a given age, in S$.
 * Zero before 55. From 55, OA + SA/RA — except once CPF LIFE has
 * started (age >= lifeStartAge with a positive estimate), when the
 * SA/RA balance has been annuitised and only OA remains.
 */
export function cpfEligibleAmount(cpf: CpfDetails, ageYears: number): number {
  if (!isCpfAccessible(ageYears)) return 0;
  const lifeStarted =
    cpf.lifeEstimateMonthly > 0 && ageYears >= cpf.lifeStartAge;
  return lifeStarted ? cpf.oa : cpf.oa + cpf.saRa;
}

/** CPF balances NOT yet eligible (the locked portion), in S$. */
export function cpfLockedAmount(cpf: CpfDetails, ageYears: number): number {
  if (isCpfAccessible(ageYears)) return 0;
  return cpf.oa + cpf.saRa;
}

/** Months from a person's current age until a target age (whole months). */
export function monthsUntilAge(currentAge: number, targetAge: number): number {
  return Math.max(0, Math.round((targetAge - currentAge) * 12));
}
