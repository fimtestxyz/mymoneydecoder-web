/**
 * Basic Freedom Check — the simplified introductory calculator on the
 * homepage (Website Enhancement spec §3.3).
 *
 * This is an INDICATIVE introductory calculator, NOT the Freedom Score.
 * It answers one question — "how close are you to financial freedom?"
 * — from four inputs and three editable assumptions. It never produces
 * a Freedom Score: the five-dimension scoring engine lives in
 * lib/freedom-score-v2.ts and the full calculator is the only source
 * of a personalised score. The homepage must never present this check
 * as a score, and the engine below must never be wired into one.
 *
 * Methodology (spec §3.3):
 *   A. Annual retirement expenses = monthly retirement expenses × 12.
 *   B. Indicative Freedom Number = annual retirement expenses ÷
 *      withdrawal rate.
 *   C. FI progress = existing investable assets ÷ Freedom Number ×
 *      100. The displayed progress is capped at 100% by the UI; the
 *      ratio itself is preserved uncapped here.
 *   D. Future wealth projection: existing investable assets plus
 *      monthly savings surplus, compounded monthly at the assumed
 *      annual return, from the visitor's current age to age 65.
 *      The projection is NOMINAL; the same figure is also deflated
 *      by the inflation assumption so the UI can show, separately,
 *      what it is worth in today's dollars. Nominal and
 *      inflation-adjusted values are never mixed into one figure.
 *
 * Pure functions, no DOM, all money in SGD, rates as fractions
 * (0.035 = 3.5%). Invalid inputs throw, like lib/freedom-number.ts —
 * the UI validates first and never passes them.
 */

/** The projection runs from the visitor's current age to this age. */
export const BASIC_FREEDOM_CHECK_RETIREMENT_AGE = 65;

/** Reasonable age range for the check (spec §3.3: validate the range). */
export const BASIC_FREEDOM_CHECK_AGE_MIN = 18;
export const BASIC_FREEDOM_CHECK_AGE_MAX = 99;

/** Default assumptions (spec §3.3) — illustrative, not guaranteed. */
export const BASIC_FREEDOM_CHECK_DEFAULTS = {
  withdrawalRate: 0.035,
  annualReturn: 0.05,
  inflation: 0.025,
} as const;

export interface BasicFreedomCheckInput {
  /** The visitor's current age in years. */
  age: number;
  /** Monthly surplus AFTER deducting monthly expenses from monthly income — not salary or total income. */
  monthlySavingsSurplus: number;
  /** Existing investments and other assets set aside to fund financial independence — not the primary residence. */
  investableAssets: number;
  /** Estimated monthly expenses during financial independence. */
  monthlyRetirementExpenses: number;
  /** Annual withdrawal rate as a fraction, e.g. 0.035 for 3.5%. */
  withdrawalRate: number;
  /** Annual investment return as a fraction, e.g. 0.05 for 5%. */
  annualReturn: number;
  /** Annual inflation as a fraction, e.g. 0.025 for 2.5%. */
  inflation: number;
}

export interface BasicFreedomCheckResult {
  /** A: monthly retirement expenses × 12. */
  annualRetirementExpenses: number;
  /** B: indicative Freedom Number, or null when it cannot be calculated (monthly retirement expenses of S$0). */
  freedomNumber: number | null;
  /** C: investable assets ÷ Freedom Number, uncapped (1.25 = 125%) — the UI caps the display at 100%. Null when the Freedom Number is null. */
  fiProgressRatio: number | null;
  /** Years from the visitor's current age to age 65 (0 when already 65 or older). */
  projectionYears: number;
  /** D: projected wealth at age 65, NOMINAL, rounded to the nearest dollar. */
  projectedWealthNominal: number;
  /** The same projection deflated by inflation — what it is worth in today's dollars, rounded to the nearest dollar. */
  projectedWealthTodayDollars: number;
  /** Why the Freedom Number could not be calculated, or null when it was calculated. */
  cannotCalculateReason: string | null;
}

export type BasicFreedomCheckField =
  | "age"
  | "monthlySavingsSurplus"
  | "investableAssets"
  | "monthlyRetirementExpenses"
  | "withdrawalRate"
  | "annualReturn"
  | "inflation";

/**
 * Field-level validation, one plain-language message per problem.
 * An empty result means the input is valid. Monthly retirement
 * expenses of S$0 pass validation — the calculation still runs and
 * reports the Freedom Number as uncalculable (see
 * calculateBasicFreedomCheck), rather than blocking the visitor.
 */
export function validateBasicFreedomCheckInput(
  input: BasicFreedomCheckInput,
): Partial<Record<BasicFreedomCheckField, string>> {
  const errors: Partial<Record<BasicFreedomCheckField, string>> = {};
  const { age, monthlySavingsSurplus, investableAssets } = input;

  if (
    !Number.isFinite(age) ||
    age < BASIC_FREEDOM_CHECK_AGE_MIN ||
    age > BASIC_FREEDOM_CHECK_AGE_MAX
  ) {
    errors.age = `Enter an age between ${BASIC_FREEDOM_CHECK_AGE_MIN} and ${BASIC_FREEDOM_CHECK_AGE_MAX}.`;
  }
  if (!Number.isFinite(monthlySavingsSurplus) || monthlySavingsSurplus < 0) {
    errors.monthlySavingsSurplus =
      "Enter a monthly savings surplus of S$0 or more.";
  }
  if (!Number.isFinite(investableAssets) || investableAssets < 0) {
    errors.investableAssets =
      "Enter your existing investable assets (S$0 or more).";
  }
  if (
    !Number.isFinite(input.monthlyRetirementExpenses) ||
    input.monthlyRetirementExpenses < 0
  ) {
    errors.monthlyRetirementExpenses =
      "Enter your desired monthly retirement expenses (S$0 or more).";
  }
  if (
    !Number.isFinite(input.withdrawalRate) ||
    input.withdrawalRate <= 0 ||
    input.withdrawalRate > 0.2
  ) {
    errors.withdrawalRate =
      "Enter a withdrawal rate above 0% and no more than 20%.";
  }
  if (
    !Number.isFinite(input.annualReturn) ||
    input.annualReturn < 0 ||
    input.annualReturn > 0.3
  ) {
    errors.annualReturn =
      "Enter an annual investment return between 0% and 30%.";
  }
  if (
    !Number.isFinite(input.inflation) ||
    input.inflation < 0 ||
    input.inflation > 0.2
  ) {
    errors.inflation = "Enter an inflation rate between 0% and 20%.";
  }
  return errors;
}

/**
 * Project wealth with a consistent monthly compounding model:
 * existing assets grow at the monthly rate, and each month's savings
 * surplus is added and then grows too. A zero return still adds the
 * contributions; zero surplus still compounds the assets.
 */
export function projectWealth(
  investableAssets: number,
  monthlySavingsSurplus: number,
  annualReturn: number,
  years: number,
): number {
  if (!Number.isFinite(investableAssets) || investableAssets < 0) {
    throw new Error("investable assets must be a finite number ≥ 0");
  }
  if (!Number.isFinite(monthlySavingsSurplus) || monthlySavingsSurplus < 0) {
    throw new Error("monthly savings surplus must be a finite number ≥ 0");
  }
  if (!Number.isFinite(annualReturn) || annualReturn < 0) {
    throw new Error("annual return must be a finite number ≥ 0");
  }
  if (!Number.isFinite(years) || years < 0) {
    throw new Error("projection years must be a finite number ≥ 0");
  }
  const months = Math.round(years * 12);
  if (months === 0) return Math.round(investableAssets);
  const monthlyRate = annualReturn / 12;
  const growth = Math.pow(1 + monthlyRate, months);
  const futureAssets = investableAssets * growth;
  const futureContributions =
    monthlyRate === 0
      ? monthlySavingsSurplus * months
      : monthlySavingsSurplus * ((growth - 1) / monthlyRate);
  return Math.round(futureAssets + futureContributions);
}

/**
 * Run the Basic Freedom Check. Throws on invalid inputs (see
 * validateBasicFreedomCheckInput) instead of returning a misleading
 * figure. A monthly retirement expense of S$0 is valid input and
 * yields a null Freedom Number with a reason — the projection still
 * runs, because it does not depend on expenses.
 */
export function calculateBasicFreedomCheck(
  input: BasicFreedomCheckInput,
): BasicFreedomCheckResult {
  const errors = validateBasicFreedomCheckInput(input);
  const firstError = Object.values(errors)[0];
  if (firstError !== undefined) {
    throw new Error(firstError);
  }

  const annualRetirementExpenses = input.monthlyRetirementExpenses * 12;
  const projectionYears = Math.max(
    0,
    BASIC_FREEDOM_CHECK_RETIREMENT_AGE - Math.floor(input.age),
  );
  const projectedWealthNominal = projectWealth(
    input.investableAssets,
    input.monthlySavingsSurplus,
    input.annualReturn,
    projectionYears,
  );
  const projectedWealthTodayDollars =
    projectionYears === 0
      ? projectedWealthNominal
      : Math.round(
          projectedWealthNominal /
            Math.pow(1 + input.inflation, projectionYears),
        );

  if (input.monthlyRetirementExpenses === 0) {
    return {
      annualRetirementExpenses,
      freedomNumber: null,
      fiProgressRatio: null,
      projectionYears,
      projectedWealthNominal,
      projectedWealthTodayDollars,
      cannotCalculateReason:
        "Add your desired monthly retirement expenses — without them there is no Freedom Number to calculate.",
    };
  }

  const freedomNumber = Math.round(
    annualRetirementExpenses / input.withdrawalRate,
  );
  return {
    annualRetirementExpenses,
    freedomNumber,
    fiProgressRatio:
      freedomNumber === 0
        ? null
        : input.investableAssets / freedomNumber,
    projectionYears,
    projectedWealthNominal,
    projectedWealthTodayDollars,
    cannotCalculateReason: null,
  };
}
