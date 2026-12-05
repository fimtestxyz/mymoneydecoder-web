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
   * stopped, at the stated yield. Null when the yield alone covers
   * the need (indefinite) or when there is no need to cover.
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

/** Sanitise raw inputs: reject impossible values, clamp ranges, keep the engine total. */
export function sanitizePassiveIncomeInputs(
  raw: PassiveIncomeInputs,
): PassiveIncomeInputs {
  return {
    investablePortfolio: nonNegative(raw.investablePortfolio),
    annualYield: Math.min(0.25, Math.max(0, raw.annualYield || 0)),
    otherMonthlyPassiveIncome: nonNegative(raw.otherMonthlyPassiveIncome),
    monthlyIncomeNeed: nonNegative(raw.monthlyIncomeNeed),
  };
}

/** Monthly income the portfolio produces at the stated annual yield. */
export function monthlyInvestmentIncome(inputs: PassiveIncomeInputs): number {
  return (inputs.investablePortfolio * inputs.annualYield) / 12;
}

/** Monthly investment income + other monthly passive income. */
export function totalMonthlyPassiveIncome(
  inputs: PassiveIncomeInputs,
): number {
  return monthlyInvestmentIncome(inputs) + inputs.otherMonthlyPassiveIncome;
}

/**
 * Coverage of the monthly need as a fraction (0.8 = 80%).
 * Null when the monthly need is 0 — there is nothing to cover.
 */
export function coveragePercent(inputs: PassiveIncomeInputs): number | null {
  if (inputs.monthlyIncomeNeed <= 0) return null;
  return totalMonthlyPassiveIncome(inputs) / inputs.monthlyIncomeNeed;
}

/** Total monthly passive income minus monthly income need. Positive is a surplus, negative is a gap. */
export function monthlyGapOrSurplus(inputs: PassiveIncomeInputs): number {
  return totalMonthlyPassiveIncome(inputs) - inputs.monthlyIncomeNeed;
}

/**
 * Years the portfolio could cover the monthly need if income
 * stopped, at the stated yield. Null when the yield alone covers
 * the need (the portfolio is never drawn down) or when the need
 * is 0. Returns 0 when there is no portfolio to draw on.
 */
export function yearsCovered(inputs: PassiveIncomeInputs): number | null {
  const annualNeed = inputs.monthlyIncomeNeed * 12;
  if (annualNeed <= 0) return null;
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
  inputs: PassiveIncomeInputs,
): number | null {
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
