/**
 * Basic Freedom Check — the simplified introductory calculator on the
 * homepage (Website Enhancement spec §3.3, Homepage Final Requirements
 * §2–§3).
 *
 * This is an INDICATIVE introductory calculator, NOT the Freedom Score.
 * It answers one question — "how close are you to financial freedom?"
 * — from four inputs and three editable assumptions. It never produces
 * a Freedom Score: the five-dimension scoring engine lives in
 * lib/freedom-score-v2.ts and the full calculator is the only source
 * of a personalised score. The homepage must never present this check
 * as a score, and the engine below must never be wired into one.
 *
 * Methodology (spec §3.3, Final Requirements §2–§3):
 *   A. Annual lifestyle expenses = monthly lifestyle expenses × 12.
 *   B. Indicative Freedom Number = annual lifestyle expenses ÷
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
 *   E. Estimated wealth gap = Freedom Number − existing investable
 *      assets, floored at S$0 (already covered when assets are at or
 *      above the Freedom Number).
 *   F. Illustrative age to financial independence: solved month by
 *      month in REAL (today's-dollar) terms for the first month
 *      projected wealth reaches the Freedom Number, capped at age
 *      100. The Freedom Number is in today's dollars, so the wealth
 *      path must be too: the monthly real rate is derived from
 *      (1 + annualReturn) / (1 + inflation) - 1, divided by 12 to
 *      match the monthly model in (D). Projecting nominal wealth
 *      against today's Freedom Number would systematically bring
 *      the age forward and make the inflation input meaningless.
 *      The monthly surplus is therefore treated as a today's-dollar
 *      amount (rising with inflation in nominal terms). It is an
 *      illustration of one deterministic path, not a guaranteed
 *      date — when the target is not reached by age 100 (or the
 *      Freedom Number cannot be calculated) there is no projected
 *      age.
 *
 * Pure functions, no DOM, all money in SGD, rates as fractions
 * (0.04 = 4%). Invalid inputs throw, like lib/freedom-number.ts —
 * the UI validates first and never passes them.
 *
 * Debt: this check has no debt input. Assets are taken as entered,
 * so the UI instructs visitors to subtract non-property debts
 * (loans, cards) from investable assets and to count debt
 * repayments inside monthly spending — the same netting the Full
 * Freedom Score applies automatically. A home mortgage is not
 * subtracted (the home is excluded too).
 */
import { MAX_MONEY_INPUT } from "./money-limits";

/** The projection runs from the visitor's current age to this age. */
export const BASIC_FREEDOM_CHECK_RETIREMENT_AGE = 65;

/** The projected age to financial independence is never shown past this age. */
export const BASIC_FREEDOM_CHECK_FREEDOM_AGE_CAP = 100;

/** Reasonable age range for the check (spec §3.3: validate the range). */
export const BASIC_FREEDOM_CHECK_AGE_MIN = 18;
export const BASIC_FREEDOM_CHECK_AGE_MAX = 99;

/** Default assumptions (spec §3.3) — illustrative, not guaranteed.
 * The withdrawal-rate default matches the hero example and the full
 * calculator (4%): S$5,000/mo implies S$1,500,000 in both. A lower
 * rate (e.g. 3.5%) remains user-editable in the assumptions panel. */
export const BASIC_FREEDOM_CHECK_DEFAULTS = {
  withdrawalRate: 0.04,
  annualReturn: 0.05,
  inflation: 0.025,
} as const;

export interface BasicFreedomCheckInput {
  /** The visitor's current age in years. */
  age: number;
  /** Monthly surplus AFTER deducting monthly expenses from monthly income — not salary or total income. */
  monthlySavingsSurplus: number;
  /** Existing investments and other assets set aside to fund financial independence — not the primary residence, and net of non-property debts (loans, cards). */
  investableAssets: number;
  /** Estimated monthly lifestyle expenses during financial independence. */
  monthlyRetirementExpenses: number;
  /** Annual withdrawal rate as a fraction, e.g. 0.04 for 4%. */
  withdrawalRate: number;
  /** Annual investment return as a fraction, e.g. 0.05 for 5%. */
  annualReturn: number;
  /** Annual inflation as a fraction, e.g. 0.025 for 2.5%. */
  inflation: number;
}

export interface ProjectedFreedom {
  /** Whole months from now until projected wealth first reaches the Freedom Number (0 when already covered). */
  monthsToFreedom: number;
  /** Projected age at that point, to one decimal place. */
  ageAtFreedom: number;
}

export interface BasicFreedomCheckResult {
  /** A: monthly lifestyle expenses × 12. */
  annualRetirementExpenses: number;
  /** B: indicative Freedom Number, or null when it cannot be calculated (monthly lifestyle expenses of S$0). */
  freedomNumber: number | null;
  /** C: investable assets ÷ Freedom Number, uncapped (1.25 = 125%) — the UI caps the display at 100%. Null when the Freedom Number is null. */
  fiProgressRatio: number | null;
  /** E: Freedom Number − investable assets, floored at S$0. Null when the Freedom Number is null. */
  wealthGap: number | null;
  /** F: illustrative projected age to financial independence, or null when it cannot be projected. */
  projectedFreedom: ProjectedFreedom | null;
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
 * An empty result means the input is valid. Monthly lifestyle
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
  if (
    !Number.isFinite(monthlySavingsSurplus) ||
    monthlySavingsSurplus < 0 ||
    monthlySavingsSurplus > MAX_MONEY_INPUT
  ) {
    errors.monthlySavingsSurplus =
      "Enter a monthly savings surplus of S$0 or more (up to S$1 billion).";
  }
  if (
    !Number.isFinite(investableAssets) ||
    investableAssets < 0 ||
    investableAssets > MAX_MONEY_INPUT
  ) {
    errors.investableAssets =
      "Enter your existing investable assets (S$0 or more, up to S$1 billion).";
  }
  if (
    !Number.isFinite(input.monthlyRetirementExpenses) ||
    input.monthlyRetirementExpenses < 0 ||
    input.monthlyRetirementExpenses > MAX_MONEY_INPUT
  ) {
    errors.monthlyRetirementExpenses =
      "Enter your desired monthly lifestyle expenses (S$0 or more, up to S$1 billion).";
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
 * Solve month by month for when projected wealth first reaches the
 * Freedom Number, in real (today's-dollar) terms: assets grow at
 * the monthly real rate derived from
 * (1 + annualReturn) / (1 + inflation) - 1 (divided by 12, matching
 * projectWealth's monthly convention), and each month's surplus —
 * a today's-dollar amount — is added at the end of the month and
 * then grows too. The target stays today's Freedom Number, so a
 * higher inflation assumption pushes the projected age later.
 *
 * Returns null when the Freedom Number cannot be calculated
 * (monthly lifestyle expenses of S$0) or when the target is not
 * reached by age 100. Returns 0 months when existing assets already
 * cover the Freedom Number. Throws on invalid inputs.
 */
export function projectedFreedomAge(
  input: BasicFreedomCheckInput,
): ProjectedFreedom | null {
  const errors = validateBasicFreedomCheckInput(input);
  const firstError = Object.values(errors)[0];
  if (firstError !== undefined) {
    throw new Error(firstError);
  }
  if (input.monthlyRetirementExpenses === 0) {
    return null;
  }
  const freedomNumber = Math.round(
    (input.monthlyRetirementExpenses * 12) / input.withdrawalRate,
  );
  if (input.investableAssets >= freedomNumber) {
    return { monthsToFreedom: 0, ageAtFreedom: input.age };
  }
  const maxMonths = Math.max(
    0,
    (BASIC_FREEDOM_CHECK_FREEDOM_AGE_CAP - input.age) * 12,
  );
  const annualRealReturn =
    (1 + input.annualReturn) / (1 + input.inflation) - 1;
  const monthlyRate = annualRealReturn / 12;
  let wealth = input.investableAssets;
  for (let month = 1; month <= maxMonths; month++) {
    wealth = wealth * (1 + monthlyRate) + input.monthlySavingsSurplus;
    if (wealth >= freedomNumber) {
      return {
        monthsToFreedom: month,
        ageAtFreedom: Math.round((input.age + month / 12) * 10) / 10,
      };
    }
  }
  return null;
}

/**
 * Run the Basic Freedom Check. Throws on invalid inputs (see
 * validateBasicFreedomCheckInput) instead of returning a misleading
 * figure. A monthly lifestyle expense of S$0 is valid input and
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
      wealthGap: null,
      projectedFreedom: null,
      projectionYears,
      projectedWealthNominal,
      projectedWealthTodayDollars,
      cannotCalculateReason:
        "Add your desired monthly lifestyle expenses — without them there is no Freedom Number to calculate.",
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
    wealthGap: Math.max(0, freedomNumber - input.investableAssets),
    projectedFreedom: projectedFreedomAge(input),
    projectionYears,
    projectedWealthNominal,
    projectedWealthTodayDollars,
    cannotCalculateReason: null,
  };
}
