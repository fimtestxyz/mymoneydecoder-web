/**
 * FRS gap example maths for "Hitting the Full Retirement Sum".
 * 2026 FRS S$220,400 (turning 55 in 2026, CPF Board).
 * Assumptions, labelled in the UI: SA/RA interest 4% a year
 * (extra interest ignored), future FRS grows 3.5% a year
 * (the announced 2026→2027 rise; not guaranteed beyond).
 * No contributions from salary are included.
 */

export const FRS_2026 = 220400;
export const SA_INTEREST = 0.04;
export const FRS_GROWTH = 0.035;

export type FrsInputs = {
  age: number;
  saBalance: number;
  monthlyTopUp: number;
};

export function frsOutcome(inputs: FrsInputs) {
  const years = Math.max(0, 55 - inputs.age);
  const months = Math.round(years * 12);
  const projectedBalance =
    inputs.saBalance * Math.pow(1 + SA_INTEREST, years);
  const cohortFrs = FRS_2026 * Math.pow(1 + FRS_GROWTH, years);
  const r = SA_INTEREST / 12;
  const topUpValue =
    months > 0
      ? inputs.monthlyTopUp * ((Math.pow(1 + r, months) - 1) / r)
      : 0;
  const projectedWithTopUps = projectedBalance + topUpValue;
  const gap = Math.max(0, cohortFrs - projectedBalance);
  const monthlyNeeded =
    months > 0 && gap > 0
      ? gap / ((Math.pow(1 + r, months) - 1) / r)
      : 0;
  return {
    years,
    projectedBalance,
    cohortFrs,
    projectedWithTopUps,
    gap,
    surplus: Math.max(0, projectedWithTopUps - cohortFrs),
    monthlyNeeded,
    onTrack: projectedWithTopUps >= cohortFrs,
  };
}
