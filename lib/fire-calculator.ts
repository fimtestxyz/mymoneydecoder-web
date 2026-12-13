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

const finiteOr = (value: number, fallback: number): number =>
  Number.isFinite(value) ? value : fallback;
const nonNegativeFinite = (value: number): number =>
  Math.max(0, finiteOr(value, 0));

/** Sanitise raw inputs: NaN/non-finite becomes 0, money floors at 0. */
export function sanitizeFireInputs(raw: FireInputs): FireInputs {
  return {
    currentAge: Math.round(nonNegativeFinite(raw?.currentAge)),
    targetFireAge: Math.round(nonNegativeFinite(raw?.targetFireAge)),
    investableAssets: nonNegativeFinite(raw?.investableAssets),
    annualSpending: nonNegativeFinite(raw?.annualSpending),
    annualInvestment: nonNegativeFinite(raw?.annualInvestment),
    expectedReturn: finiteOr(raw?.expectedReturn, 0),
    inflation: finiteOr(raw?.inflation, 0),
    withdrawalRate: finiteOr(raw?.withdrawalRate, 0),
  };
}

/**
 * Resolve current/target ages against the same limits: the target
 * stays after the current age where possible, but is never forced
 * past the target maximum (age 80 current must not force a target
 * of 81 when the maximum is 80 — target = 80, equal to current).
 */
export function resolveFireAges(
  currentAge: number,
  targetFireAge: number,
  limits: {
    current: { min: number; max: number };
    target: { min: number; max: number };
  },
): { currentAge: number; targetFireAge: number } {
  const current = Math.min(
    limits.current.max,
    Math.max(limits.current.min, Math.round(finiteOr(currentAge, limits.current.min))),
  );
  const wanted = Math.round(finiteOr(targetFireAge, limits.target.min));
  const floor = Math.min(limits.target.max, Math.max(limits.target.min, current + 1));
  const target = Math.min(limits.target.max, Math.max(floor, wanted));
  return { currentAge: current, targetFireAge: target };
}

/** Real (inflation-adjusted) return from a nominal return. */
export function realReturn(nominal: number, inflation: number): number {
  const n = finiteOr(nominal, 0);
  const i = finiteOr(inflation, 0);
  if (1 + i === 0) return 0;
  return (1 + n) / (1 + i) - 1;
}

/**
 * Freedom Number: the portfolio size at which the assumed withdrawal
 * rate covers the assumed annual retirement spending.
 */
export function freedomNumber(
  annualSpending: number,
  withdrawalRate: number,
): number {
  const rate = finiteOr(withdrawalRate, 0);
  if (rate <= 0) return Number.POSITIVE_INFINITY;
  return nonNegativeFinite(annualSpending) / rate;
}

/**
 * Year-by-year portfolio projection from the current age up to `toAge`
 * (inclusive), in today's dollars. The first point is the current age
 * with the current assets.
 *
 * This is the chart series: contributions stop once the portfolio
 * reaches the Freedom Number (the stated assumption is investing
 * every year until retirement), so past the Freedom Age the line
 * grows by return alone. portfolioAtAge deliberately keeps
 * contributing — it measures the gap / solves for extra investing
 * at the target age, where stopping early would change the answer.
 */
export function projectPortfolio(
  raw: FireInputs,
  toAge: number,
): YearPoint[] {
  const inputs = sanitizeFireInputs(raw);
  const horizon = finiteOr(toAge, inputs.currentAge);
  const r = realReturn(inputs.expectedReturn, inputs.inflation);
  const target = freedomNumber(inputs.annualSpending, inputs.withdrawalRate);
  const points: YearPoint[] = [];
  let portfolio = inputs.investableAssets;
  let reached = portfolio >= target;
  points.push({ age: inputs.currentAge, portfolio });
  for (let age = inputs.currentAge + 1; age <= horizon; age += 1) {
    portfolio =
      portfolio * (1 + r) + (reached ? 0 : inputs.annualInvestment);
    if (portfolio >= target) reached = true;
    points.push({ age, portfolio });
  }
  return points;
}

/** Projected portfolio at a single age, in today's S$. */
export function portfolioAtAge(raw: FireInputs, age: number): number {
  const inputs = sanitizeFireInputs(raw);
  const atAge = finiteOr(age, inputs.currentAge);
  if (atAge <= inputs.currentAge) return inputs.investableAssets;
  const r = realReturn(inputs.expectedReturn, inputs.inflation);
  let portfolio = inputs.investableAssets;
  for (let a = inputs.currentAge + 1; a <= atAge; a += 1) {
    portfolio = portfolio * (1 + r) + inputs.annualInvestment;
  }
  return portfolio;
}

/**
 * First age at which the projected portfolio reaches the Freedom
 * Number, or null when it is not reached by `horizonAge`.
 */
export function projectedFireAge(
  raw: FireInputs,
  horizonAge = 100,
): number | null {
  const inputs = sanitizeFireInputs(raw);
  const horizon = finiteOr(horizonAge, 100);
  const target = freedomNumber(inputs.annualSpending, inputs.withdrawalRate);
  if (!Number.isFinite(target)) return null;
  if (inputs.investableAssets >= target) return inputs.currentAge;
  const r = realReturn(inputs.expectedReturn, inputs.inflation);
  let portfolio = inputs.investableAssets;
  for (let age = inputs.currentAge + 1; age <= horizon; age += 1) {
    portfolio = portfolio * (1 + r) + inputs.annualInvestment;
    if (portfolio >= target) return age;
  }
  return null;
}

/**
 * Freedom Gap at the target FIRE age: Freedom Number minus the
 * projected portfolio then. Negative means the number is already
 * covered by that age.
 */
export function freedomGap(raw: FireInputs): number {
  const inputs = sanitizeFireInputs(raw);
  const target = freedomNumber(inputs.annualSpending, inputs.withdrawalRate);
  return target - portfolioAtAge(inputs, inputs.targetFireAge);
}

/**
 * Current assets as a percentage of the Freedom Number, capped at
 * 100. Zero spending gives a Freedom Number of S$0, which any asset
 * level (including S$0) fully funds — 100%, consistently with the
 * S$0 number, not 0%. An infinite number (withdrawal rate 0) is 0%.
 * NaN assets sanitise to 0, never a NaN percentage.
 */
export function fundedPercent(raw: FireInputs): number {
  const inputs = sanitizeFireInputs(raw);
  const target = freedomNumber(inputs.annualSpending, inputs.withdrawalRate);
  if (!Number.isFinite(target)) return 0;
  if (target <= 0) return 100;
  return Math.min(100, (inputs.investableAssets / target) * 100);
}

/**
 * Funded percentage for display (1dp). Below 100% the display caps
 * at 99.9% so 99.96% never rounds to a "100.0%" that reads as fully
 * funded. NaN displays as 0.0%.
 */
export function formatFundedPercent(funded: number): string {
  if (!Number.isFinite(funded)) return funded > 0 ? "100.0%" : "0.0%";
  const pct = Math.max(0, funded);
  if (pct < 100 && pct >= 99.95) return "99.9%";
  return `${pct.toFixed(1)}%`;
}
