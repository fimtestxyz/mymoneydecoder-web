/**
 * Passive Income Calculator engine — pure functions, no UI, no
 * assumptions hard-coded here (defaults live in
 * config/passive-income-assumptions.ts).
 *
 * Model (all figures in S$, monthly unless stated):
 *
 * - Monthly investment income = investable portfolio x annual yield
 *   / 12. The yield is a figure the reader supplies — an assumption,
 *   not a forecast and not a typical or guaranteed return. The
 *   calculator never invents a yield.
 * - Total monthly passive income = monthly investment income +
 *   other monthly passive income (rent, dividends, interest or
 *   anything else the reader counts as recurring income that does
 *   not depend on working).
 * - Coverage = total monthly passive income / monthly income need.
 *   Above 100% the need is fully covered; below 100% there is a
 *   monthly gap. When the monthly need is 0 there is nothing to
 *   cover, so coverage is null rather than a made-up number.
 * - Monthly gap or surplus = total monthly passive income minus
 *   monthly income need. Positive is a surplus, negative is a gap.
 * - Years of needs covered: if the portfolio stopped growing and
 *   the reader drew the monthly need from it while it still earned
 *   the stated yield, how long it would last. When the annual yield
 *   alone covers the annual need, the portfolio is never drawn down
 *   and the answer is indefinite (null). Otherwise it is the
 *   depletion time of a fixed annual withdrawal A from a portfolio
 *   P earning rate r: t = -ln(1 - P*r/A) / ln(1+r), or P/A when
 *   r = 0. This is arithmetic on the reader's own assumptions, not
 *   a prediction — actual returns vary and the portfolio can fall
 *   as well as rise.
 * - Portfolio needed for full coverage = the portfolio size at
 *   which the stated yield alone would cover the need left after
 *   other passive income: (monthly need - other monthly passive
 *   income) x 12 / annual yield. Null when the yield is 0 (no
 *   portfolio, however large, produces income at a 0% yield) or
 *   when other passive income already covers the need.
 *
 * This is arithmetic on the user's own assumptions, not advice. All
 * outputs are illustrative estimates.
 */

import { clampMoneyInput } from "./money-limits";

export interface PassiveIncomeInputs {
  /** Investable portfolio value, S$. */
  investablePortfolio: number;
  /** Expected annual yield / return on the portfolio, e.g. 0.04 for 4%. Reader-supplied. */
  annualYield: number;
  /** Other monthly passive income (rent, dividends, interest, other), S$. */
  otherMonthlyPassiveIncome: number;
  /** Monthly income need / essential spending, S$. */
  monthlyIncomeNeed: number;
}

export interface PassiveIncomeResult {
  inputs: PassiveIncomeInputs;
  /** Monthly income from the portfolio at the stated yield, S$. */
  monthlyInvestmentIncome: number;
  /** Monthly investment income + other monthly passive income, S$. */
  totalMonthlyPassiveIncome: number;
  /** Total monthly passive income / monthly income need, as a fraction (e.g. 0.8 = 80%). Null when the need is 0. */
  coveragePercent: number | null;
  /** Total monthly passive income minus monthly income need, S$. Positive is a surplus, negative is a gap. */
  monthlyGapOrSurplus: number;
  /** True when total monthly passive income covers the monthly need. */
  fullyCovered: boolean;
  /**
   * Years the portfolio could cover the monthly need if income
   * stopped, at the stated yield. Null when the yield alone or
   * other passive income covers the need (indefinite), or when
   * there is no need to cover.
   */
  yearsCovered: number | null;
  /**
   * Portfolio size at which the stated yield alone would cover the
   * need left after other passive income, S$. Null when the yield
   * is 0 or other passive income already covers the need.
   */
  portfolioNeededForFullCoverage: number | null;
}

const nonNegative = (value: number): number =>
  Number.isFinite(value) ? Math.max(0, value) : 0;

/** Engine yield ceiling (25%). The UI slider limit may be lower. */
export const PASSIVE_YIELD_ENGINE_MAX = 0.25;

/**
 * Clamp a typed/restored yield to the limits actually used, so the
 * displayed rate is always the rate in the maths. Typing 100% must
 * not leave a "100%" label over a calculation clamped to 25% (or to
 * the lower UI limit when one is passed). NaN sanitises to 0.
 */
export function clampPassiveYield(
  value: number,
  max: number = PASSIVE_YIELD_ENGINE_MAX,
): number {
  const ceiling = Number.isFinite(max)
    ? Math.min(PASSIVE_YIELD_ENGINE_MAX, Math.max(0, max))
    : PASSIVE_YIELD_ENGINE_MAX;
  return Math.min(ceiling, nonNegative(value));
}

/** Sanitise raw inputs: reject impossible values, clamp ranges, keep the engine total. */
export function sanitizePassiveIncomeInputs(
  raw: PassiveIncomeInputs,
): PassiveIncomeInputs {
  return {
    investablePortfolio: nonNegative(raw?.investablePortfolio),
    annualYield: clampPassiveYield(raw?.annualYield),
    otherMonthlyPassiveIncome: nonNegative(raw?.otherMonthlyPassiveIncome),
    monthlyIncomeNeed: nonNegative(raw?.monthlyIncomeNeed),
  };
}

/**
 * Shape-validate + sanitise a stored passive-income draft. Wrong
 * shape reads as null; numbers are sanitised (finite, non-negative,
 * yield clamped to the UI limit when given) so a corrupted draft
 * can never restore a rate the engine would not use.
 */
export function sanitizePassiveDraft(
  raw: unknown,
  maxYield: number = PASSIVE_YIELD_ENGINE_MAX,
): PassiveIncomeInputs | null {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }
  const draft = raw as Partial<PassiveIncomeInputs>;
  if (
    typeof draft.investablePortfolio !== "number" ||
    typeof draft.annualYield !== "number" ||
    typeof draft.otherMonthlyPassiveIncome !== "number" ||
    typeof draft.monthlyIncomeNeed !== "number"
  ) {
    return null;
  }
  const clean = sanitizePassiveIncomeInputs(draft as PassiveIncomeInputs);
  // Money fields clamp to the shared S$1bn input cap: a stored
  // 1e308 draft must not restore a figure no typed entry could
  // produce (and that would overflow downstream arithmetic).
  return {
    investablePortfolio: clampMoneyInput(clean.investablePortfolio),
    annualYield: clampPassiveYield(clean.annualYield, maxYield),
    otherMonthlyPassiveIncome: clampMoneyInput(
      clean.otherMonthlyPassiveIncome,
    ),
    monthlyIncomeNeed: clampMoneyInput(clean.monthlyIncomeNeed),
  };
}

/**
 * Coverage as a display percentage. Below full coverage the display
 * caps at 99.9% — 99.96% must not round to a "100%" that reads as
 * fully covered. NaN displays as 0%.
 */
export function formatCoveragePercent(coverage: number): string {
  if (!Number.isFinite(coverage)) return coverage > 0 ? "100%" : "0%";
  const pct = Math.max(0, coverage) * 100;
  if (coverage < 1 && pct >= 99.95) return "99.9%";
  return `${pct.toFixed(pct % 1 === 0 ? 0 : 1)}%`;
}

/** Monthly income the portfolio produces at the stated annual yield. */
export function monthlyInvestmentIncome(raw: PassiveIncomeInputs): number {
  const inputs = sanitizePassiveIncomeInputs(raw);
  return (inputs.investablePortfolio * inputs.annualYield) / 12;
}

/** Monthly investment income + other monthly passive income. */
export function totalMonthlyPassiveIncome(
  raw: PassiveIncomeInputs,
): number {
  const inputs = sanitizePassiveIncomeInputs(raw);
  return monthlyInvestmentIncome(inputs) + inputs.otherMonthlyPassiveIncome;
}

/**
 * Coverage of the monthly need as a fraction (0.8 = 80%).
 * Null when the monthly need is 0 — there is nothing to cover.
 */
export function coveragePercent(raw: PassiveIncomeInputs): number | null {
  const inputs = sanitizePassiveIncomeInputs(raw);
  if (inputs.monthlyIncomeNeed <= 0) return null;
  return totalMonthlyPassiveIncome(inputs) / inputs.monthlyIncomeNeed;
}

/** Total monthly passive income minus monthly income need. Positive is a surplus, negative is a gap. */
export function monthlyGapOrSurplus(raw: PassiveIncomeInputs): number {
  const inputs = sanitizePassiveIncomeInputs(raw);
  return totalMonthlyPassiveIncome(inputs) - inputs.monthlyIncomeNeed;
}

/**
 * Years the portfolio could cover the monthly need if income
 * stopped, at the stated yield. Null when the yield alone or
 * other passive income covers the need (the portfolio is never
 * drawn down) or when the need is 0. Returns 0 when there is no
 * portfolio to draw on and nothing else covers the need.
 */
export function yearsCovered(raw: PassiveIncomeInputs): number | null {
  const inputs = sanitizePassiveIncomeInputs(raw);
  const annualNeed = inputs.monthlyIncomeNeed * 12;
  if (annualNeed <= 0) return null;
  // Other passive income alone meeting the need is indefinite
  // coverage, even with an empty portfolio — never "0.0 years".
  if (inputs.otherMonthlyPassiveIncome >= inputs.monthlyIncomeNeed) {
    return null;
  }
  const annualYieldIncome = inputs.investablePortfolio * inputs.annualYield;
  if (annualYieldIncome >= annualNeed) return null;
  if (inputs.investablePortfolio <= 0) return 0;
  if (inputs.annualYield <= 0) {
    return inputs.investablePortfolio / annualNeed;
  }
  const years =
    -Math.log(1 - annualYieldIncome / annualNeed) /
    Math.log(1 + inputs.annualYield);
  return years;
}

/**
 * Portfolio size at which the stated yield alone would cover the
 * need left after other passive income. Null when the yield is 0
 * or other passive income already covers the need.
 */
export function portfolioNeededForFullCoverage(
  raw: PassiveIncomeInputs,
): number | null {
  const inputs = sanitizePassiveIncomeInputs(raw);
  const remainingMonthlyNeed =
    inputs.monthlyIncomeNeed - inputs.otherMonthlyPassiveIncome;
  if (remainingMonthlyNeed <= 0) return null;
  if (inputs.annualYield <= 0) return null;
  return (remainingMonthlyNeed * 12) / inputs.annualYield;
}

/** Full calculation for a set of raw inputs. */
export function calculatePassiveIncome(
  raw: PassiveIncomeInputs,
): PassiveIncomeResult {
  const inputs = sanitizePassiveIncomeInputs(raw);
  const investmentIncome = monthlyInvestmentIncome(inputs);
  const total = totalMonthlyPassiveIncome(inputs);
  const coverage = coveragePercent(inputs);
  const years = yearsCovered(inputs);
  return {
    inputs,
    monthlyInvestmentIncome: investmentIncome,
    totalMonthlyPassiveIncome: total,
    coveragePercent: coverage,
    monthlyGapOrSurplus: total - inputs.monthlyIncomeNeed,
    fullyCovered: coverage !== null && coverage >= 1,
    yearsCovered: years === null ? null : Math.round(years * 10) / 10,
    portfolioNeededForFullCoverage: portfolioNeededForFullCoverage(inputs),
  };
}

/**
 * S$ display for passive-income figures: sign-aware ("−S$500",
 * never "S$-500"), sub-dollar amounts shown as "<S$1" so a S$0.40
 * gap does not render as "S$0", NaN as S$0.
 */
export function formatPassiveSGD(value: number): string {
  if (!Number.isFinite(value)) return "S$0";
  if (value > 0 && value < 1) return "<S$1";
  if (value < 0 && value > -1) return "−<S$1";
  const sign = value < 0 ? "−" : "";
  return `${sign}S$${Math.abs(Math.round(value)).toLocaleString("en-SG")}`;
}
