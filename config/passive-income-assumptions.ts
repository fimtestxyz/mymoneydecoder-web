/**
 * Passive Income Calculator assumptions — the only place calculator
 * defaults and limits live. Components import from here; nothing is
 * hard-coded in the UI. All figures are illustrative starting points
 * the user can change; they are not recommendations.
 *
 * The annual yield has NO "typical" value here on purpose. It is a
 * figure the reader supplies: the default below is a neutral
 * starting point to edit, not a statement about what investments
 * usually return. Nothing on the page presents any yield as typical
 * or guaranteed.
 */

export const PASSIVE_INCOME_DEFAULTS = {
  /** Illustrative starting value; the user enters their own figure. */
  investablePortfolio: 500_000,
  /**
   * Neutral starting point for the reader to change — not a typical
   * or expected yield, and not a forecast.
   */
  annualYield: 0.04,
  /** Illustrative starting value; the user enters their own figure. */
  otherMonthlyPassiveIncome: 0,
  /** Illustrative starting value (S$5,000 a month); user-editable. */
  monthlyIncomeNeed: 5_000,
} as const;

/** Yield slider range, as fractions (0% to 12% a year). */
export const YIELD_LIMITS = { min: 0, max: 0.12 } as const;

/** Plain-language definitions shown next to the inputs. */
export const FIELD_DEFINITIONS = {
  investablePortfolio:
    "The money you have invested or available to invest — shares, funds, bonds, deposits and anything else that produces income. Your home is not included: you cannot spend it.",
  annualYield:
    "The annual income your portfolio produces as a percentage of its value. This is your assumption, not a forecast — change it to see how sensitive the answer is. No yield is guaranteed.",
  otherMonthlyPassiveIncome:
    "Recurring income outside your portfolio — rent, dividends paid out separately, interest, or anything else that keeps coming whether or not you work.",
  monthlyIncomeNeed:
    "What you need each month to cover your essential spending. This is the figure your passive income is measured against.",
} as const;
