/**
 * Quick totals for the Full Freedom Score lead-magnet flow.
 *
 * One figure per group replaces the split with a single bucket.
 * The engine only ever scores group totals (liquid, listed,
 * passive), so same total -> same score, whichever bucket holds it.
 * CPF is net-worth only, so its total is likewise bucket-neutral.
 * Null = not provided (never zero), matching the engine contract.
 */

export type QuickTotalKind = "liquid" | "investments" | "cpf";

export interface QuickTotalFields {
  cash: number | null;
  savings: number | null;
  fixedDeposits: number | null;
  otherLiquidDeposits: number | null;
  sgStocks: number | null;
  overseasStocks: number | null;
  etfs: number | null;
  reits: number | null;
  bonds: number | null;
  unitTrusts: number | null;
  otherMarketableSecurities: number | null;
  cpfOa: number | null;
  cpfSa: number | null;
  cpfRa: number | null;
  cpfMa: number | null;
  bankInterest: number | null;
  bondInterest: number | null;
  sustainableDividends: number | null;
  sustainableReitDistributions: number | null;
  otherRecurringPassiveIncome: number | null;
}

/** Sum of provided values, or null when none were provided. */
export function sumProvided(
  values: (number | null | undefined)[],
): number | null {
  let total: number | null = null;
  for (const v of values) {
    if (v !== null && v !== undefined) total = (total ?? 0) + v;
  }
  return total;
}

export function quickTotalPatch(
  kind: QuickTotalKind,
  value: number | null,
): Partial<QuickTotalFields> {
  if (kind === "liquid")
    return {
      cash: value,
      savings: null,
      fixedDeposits: null,
      otherLiquidDeposits: null,
    };
  if (kind === "investments")
    return {
      sgStocks: null,
      overseasStocks: null,
      etfs: null,
      reits: null,
      bonds: null,
      unitTrusts: null,
      otherMarketableSecurities: value,
    };
  return { cpfOa: value, cpfSa: null, cpfRa: null, cpfMa: null };
}

export function passiveTotalPatch(
  annual: number | null,
): Partial<QuickTotalFields> {
  return {
    bankInterest: null,
    bondInterest: null,
    sustainableDividends: null,
    sustainableReitDistributions: null,
    otherRecurringPassiveIncome: annual,
  };
}
