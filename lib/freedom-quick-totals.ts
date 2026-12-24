/**
 * Quick totals for the Full Freedom Score lead-magnet flow.
 *
 * One figure per group replaces the split with a single bucket.
 * The engine only ever scores group totals (liquid, listed,
 * passive), so same total -> same score, whichever bucket holds it.
 * CPF is net-worth only, so its total is likewise bucket-neutral
 * for the score — but a quick CPF total must never become a
 * claimed OA/SA/RA/MA split (PR B): the split fields stay null,
 * the total is held separately with provenance
 * "quick-total-only", and the Blueprint is told the split was
 * not entered. No invented splits, ever.
 * Null = not provided (never zero), matching the engine contract.
 */

export type QuickTotalKind = "liquid" | "investments" | "cpf";

/** How the CPF figures were entered — carried through the
 *  Score → Blueprint payload so the Blueprint never claims a
 *  split is known when only a total was given. */
export type CpfSplitProvenance =
  | "split-entered"
  | "split-partial"
  | "quick-total-only"
  | "not-entered";

export function cpfSplitProvenance(
  split: {
    cpfOa: number | null;
    cpfSa: number | null;
    cpfRa: number | null;
    cpfMa: number | null;
  },
  quickTotal: number | null,
): CpfSplitProvenance {
  const entered = [split.cpfOa, split.cpfSa, split.cpfRa, split.cpfMa]
    .filter((v) => v !== null).length;
  // A split is only "entered" when OA, SA and MediSave are all
  // present (RA is optional). One field alone is a partial split —
  // the rest is unknown, not S$0.
  if (split.cpfOa !== null && split.cpfSa !== null && split.cpfMa !== null) {
    return "split-entered";
  }
  if (entered > 0) return "split-partial";
  return quickTotal !== null ? "quick-total-only" : "not-entered";
}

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
  // CPF quick total: the split fields stay null (not entered).
  // The caller stores `value` as the separate quick total with
  // provenance "quick-total-only" — parking it in cpfOa would
  // claim a 100% OA split the reader never entered.
  void value;
  return { cpfOa: null, cpfSa: null, cpfRa: null, cpfMa: null };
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
