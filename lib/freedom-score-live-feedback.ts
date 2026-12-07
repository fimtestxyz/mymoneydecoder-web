/**
 * Live-feedback ratios for the Freedom Calculator input steps (WP4).
 *
 * Pure functions — display-only computations from entered values and
 * existing engine outputs. No engine import, no React. The calculator
 * component already runs the full engine on every form change, so
 * these ratios re-compute live as the user types with no extra wiring.
 *
 * All ratios are uncapped (a coverage of 125% is honest and matches
 * the engine's uncapped coverage ratios); formatting happens at the
 * call site. The spec's example percentages (65% / 55% / 70%) are
 * illustrative only — never hard-code them as expected values.
 *
 * Do NOT substitute the engine's lifestyleCoverage /
 * essentialCoverage for these: they divide by annual *retirement*
 * expenses (or annual essential expenses), but the in-step indicators
 * are about *current monthly* spending — a different denominator.
 */

export function passiveIncomeCoverageRatio(
  sustainablePassiveIncome: number | null | undefined,
  annualCurrentExpenses: number | null | undefined,
): number | null {
  if (
    sustainablePassiveIncome === null ||
    sustainablePassiveIncome === undefined
  ) {
    return null;
  }
  if (
    annualCurrentExpenses === null ||
    annualCurrentExpenses === undefined ||
    annualCurrentExpenses <= 0
  ) {
    return null;
  }
  return sustainablePassiveIncome / annualCurrentExpenses;
}

export function accessibleAssetsRatio(
  accessibleInvestableAssets: number | null | undefined,
  freedomNumberValue: number | null | undefined,
): number | null {
  if (
    accessibleInvestableAssets === null ||
    accessibleInvestableAssets === undefined
  ) {
    return null;
  }
  if (
    freedomNumberValue === null ||
    freedomNumberValue === undefined ||
    freedomNumberValue <= 0
  ) {
    return null;
  }
  return accessibleInvestableAssets / freedomNumberValue;
}

export function essentialSpendingShare(
  annualEssentialExpenses: number | null | undefined,
  annualCurrentExpenses: number | null | undefined,
): number | null {
  if (
    annualEssentialExpenses === null ||
    annualEssentialExpenses === undefined
  ) {
    return null;
  }
  if (
    annualCurrentExpenses === null ||
    annualCurrentExpenses === undefined ||
    annualCurrentExpenses <= 0
  ) {
    return null;
  }
  return annualEssentialExpenses / annualCurrentExpenses;
}

/** Whole-% formatting for a ratio (uncapped), matching `formatCoverage` in FreedomCalculator. */
export function formatCoveragePercent(
  ratio: number | null | undefined,
): string {
  if (ratio === null || ratio === undefined || !Number.isFinite(ratio)) {
    return "—";
  }
  return `${Math.round(ratio * 100)}%`;
}
