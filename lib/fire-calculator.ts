/**
 * FIRE calculator engine — pure functions, no UI, no assumptions hard-coded
 * here (defaults and presets live in config/fire-assumptions.ts).
 *
 * Model (all figures in TODAY'S dollars):
 * - The Freedom Number is annual retirement spending / withdrawal rate.
 * - The portfolio projection uses the REAL return
 *   (1 + nominal return) / (1 + inflation) - 1, with the annual
 *   investment held constant in real terms. That keeps the Freedom
 *   Number and the projected portfolio in the same dollars, so they
 *   can be compared directly.
 * - Contributions are added at the end of each year.
 *
 * This is arithmetic on the user's own assumptions, not advice.
 */

export interface FireInputs {
  /** Age today. */
  currentAge: number;
  /** Age the user aims to reach financial independence. */
  targetFireAge: number;
  /** Liquid / investable assets today, in S$ (home excluded). */
  investableAssets: number;
  /** Annual retirement spending in today's S$. */
  annualSpending: number;
  /** Annual amount invested, in S$ (constant in real terms). */
  annualInvestment: number;
  /** Expected nominal investment return, e.g. 0.06 for 6%. */
  expectedReturn: number;
  /** Expected inflation, e.g. 0.025 for 2.5%. */
  inflation: number;
  /** Withdrawal rate in retirement, e.g. 0.04 for 4%. */
  withdrawalRate: number;
}

export interface YearPoint {
  age: number;
  /** Projected portfolio at this age, in today's S$. */
  portfolio: number;
}

/** Real (inflation-adjusted) return from a nominal return. */
export function realReturn(nominal: number, inflation: number): number {
  return (1 + nominal) / (1 + inflation) - 1;
}

/**
 * Freedom Number: the portfolio size at which the assumed withdrawal
 * rate covers the assumed annual retirement spending.
 */
export function freedomNumber(
  annualSpending: number,
  withdrawalRate: number,
): number {
  if (withdrawalRate <= 0) return Number.POSITIVE_INFINITY;
  return annualSpending / withdrawalRate;
}

/**
 * Year-by-year portfolio projection from the current age up to `toAge`
 * (inclusive), in today's dollars. The first point is the current age
 * with the current assets.
 */
export function projectPortfolio(
  inputs: FireInputs,
  toAge: number,
): YearPoint[] {
  const r = realReturn(inputs.expectedReturn, inputs.inflation);
  const points: YearPoint[] = [];
  let portfolio = Math.max(0, inputs.investableAssets);
  points.push({ age: inputs.currentAge, portfolio });
  for (let age = inputs.currentAge + 1; age <= toAge; age += 1) {
    portfolio = portfolio * (1 + r) + Math.max(0, inputs.annualInvestment);
    points.push({ age, portfolio });
  }
  return points;
}

/** Projected portfolio at a single age, in today's S$. */
export function portfolioAtAge(inputs: FireInputs, age: number): number {
  if (age <= inputs.currentAge) return Math.max(0, inputs.investableAssets);
  const r = realReturn(inputs.expectedReturn, inputs.inflation);
  let portfolio = Math.max(0, inputs.investableAssets);
  for (let a = inputs.currentAge + 1; a <= age; a += 1) {
    portfolio = portfolio * (1 + r) + Math.max(0, inputs.annualInvestment);
  }
  return portfolio;
}

/**
 * First age at which the projected portfolio reaches the Freedom
 * Number, or null when it is not reached by `horizonAge`.
 */
export function projectedFireAge(
  inputs: FireInputs,
  horizonAge = 100,
): number | null {
  const target = freedomNumber(inputs.annualSpending, inputs.withdrawalRate);
  if (!Number.isFinite(target)) return null;
  if (inputs.investableAssets >= target) return inputs.currentAge;
  const r = realReturn(inputs.expectedReturn, inputs.inflation);
  let portfolio = Math.max(0, inputs.investableAssets);
  for (let age = inputs.currentAge + 1; age <= horizonAge; age += 1) {
    portfolio = portfolio * (1 + r) + Math.max(0, inputs.annualInvestment);
    if (portfolio >= target) return age;
  }
  return null;
}

/**
 * Freedom Gap at the target FIRE age: Freedom Number minus the
 * projected portfolio then. Negative means the number is already
 * covered by that age.
 */
export function freedomGap(inputs: FireInputs): number {
  const target = freedomNumber(inputs.annualSpending, inputs.withdrawalRate);
  return target - portfolioAtAge(inputs, inputs.targetFireAge);
}

/** Current assets as a percentage of the Freedom Number, capped at 100. */
export function fundedPercent(inputs: FireInputs): number {
  const target = freedomNumber(inputs.annualSpending, inputs.withdrawalRate);
  if (!Number.isFinite(target) || target <= 0) return 0;
  return Math.min(100, (Math.max(0, inputs.investableAssets) / target) * 100);
}
