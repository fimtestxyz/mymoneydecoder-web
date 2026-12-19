/**
 * CPF LIFE living-cost example for "Hitting the Full Retirement Sum".
 * Payout estimates: CPF Board, turning 55 in 2026, male Standard Plan
 * from 65 — BRS about S$950, FRS about S$1,780, ERS about S$3,440.
 * Spending and inflation are reader-chosen examples, not forecasts.
 * Standard Plan payouts are broadly flat in nominal terms and may adjust,
 * so inflation erodes what the same payout buys.
 */
export const CPF_LIFE_PAYOUTS = { brs: 950, frs: 1780, ers: 3440 } as const;
export type PayoutTier = keyof typeof CPF_LIFE_PAYOUTS;

export function cpfLifeLivingOutcome(input: {
  tier: PayoutTier;
  people: 1 | 2;
  monthlySpending: number;
  monthlyRent: number;
  inflationPct: number;
}) {
  const payout = CPF_LIFE_PAYOUTS[input.tier] * input.people;
  const totalSpending = input.monthlySpending + input.monthlyRent;
  const gap = payout - totalSpending;
  const coverage = totalSpending > 0 ? payout / totalSpending : 0;
  const r = input.inflationPct / 100;
  const spendingIn = (years: number) => totalSpending * Math.pow(1 + r, years);
  const payoutInTodaysDollars = (years: number) => payout / Math.pow(1 + r, years);
  // Years until inflated spending overtakes a flat payout (if not already).
  const yearsUntilGap =
    gap < 0 ? 0 : r > 0 && totalSpending > 0 ? Math.log(payout / totalSpending) / Math.log(1 + r) : Infinity;
  return {
    payout,
    totalSpending,
    gap,
    coverage,
    spendingIn10: spendingIn(10),
    spendingIn20: spendingIn(20),
    payoutReal10: payoutInTodaysDollars(10),
    payoutReal20: payoutInTodaysDollars(20),
    yearsUntilGap,
  };
}
