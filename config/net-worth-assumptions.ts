/**
 * Net Worth Decoder assumptions — the only place calculator defaults
 * and definitions live. Components import from here; nothing is
 * hard-coded in the UI.
 *
 * Defaults are all S$0: a balance sheet starts empty, and every
 * figure on the page comes from the user's own entries. There are no
 * illustrative starting values here — a non-zero default would look
 * like a typical figure, and no such figure is claimed.
 */

export const NET_WORTH_DEFAULTS = {
  cashSavings: 0,
  cpf: 0,
  investments: 0,
  propertyValue: 0,
  otherAssets: 0,
  homeLoan: 0,
  otherLoans: 0,
  creditCardDebt: 0,
} as const;

/** localStorage key for the opt-in draft (see NetWorthCalculator). */
export const NET_WORTH_DRAFT_KEY = "mmd-net-worth-draft-v1";

/** Calculator identity for analytics (see lib/analytics.ts). */
export const NET_WORTH_CALCULATOR_TYPE = "net-worth";
export const NET_WORTH_CALCULATOR_VERSION = "1.0";

/**
 * The three headline definitions, in the exact words shown on the
 * page. Kept here so the engine, the UI and the page shell cannot
 * drift apart.
 */
export const NET_WORTH_DEFINITIONS = {
  netWorth:
    "Total assets minus total liabilities. It can be negative — that is a valid result, not an error.",
  investableWealth:
    "Cash & savings + investments + other assets. Property and CPF are excluded: you cannot spend your home, and CPF is set aside for retirement and cannot be freely used.",
  liquidWealth:
    "Cash & savings + other assets. This treats your other assets as reachable within days — if some of them would take longer to sell, the liquid figure here is an upper estimate.",
} as const;
