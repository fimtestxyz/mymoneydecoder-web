/**
 * Net Worth Decoder engine — pure functions, no UI, no assumptions
 * hard-coded here (defaults live in config/net-worth-assumptions.ts).
 *
 * Model (all figures in S$, as entered by the user):
 *
 * - Total assets = cash & savings + CPF + investments + property
 *   value + other assets.
 * - Total liabilities = home loan / mortgage + other loans +
 *   credit cards & other debts.
 * - Net worth = total assets − total liabilities. It can be
 *   negative; that is a valid result.
 * - Investable wealth = cash & savings + investments + other
 *   assets. Property and CPF are excluded: you cannot spend your
 *   home, and CPF is set aside for retirement and cannot be freely
 *   used. This matches the Freedom calculator's treatment of the
 *   primary residence and is stated on the results page.
 * - Liquid wealth = cash & savings + other assets. This treats
 *   "other assets" as reachable within days — if some of them would
 *   take longer to sell, the liquid figure here is an upper
 *   estimate. That limitation is stated on the results page.
 *
 * This is arithmetic on the user's own figures, not advice. All
 * outputs are illustrative estimates. Each field is capped at
 * S$1 billion (lib/money-limits.ts) so arithmetic stays finite.
 */
import { clampMoneyInput } from "./money-limits";

export interface NetWorthInputs {
  /** Cash in bank accounts and savings, S$. */
  cashSavings: number;
  /** CPF balances (Ordinary, Special, MediSave), S$. */
  cpf: number;
  /** Shares, ETFs, REITs, bonds, funds and other investments, S$. */
  investments: number;
  /** Property value (home and any other property combined), S$. */
  propertyValue: number;
  /** Other assets that could be turned into cash within days, S$. */
  otherAssets: number;
  /** Home loan / mortgage outstanding, S$. */
  homeLoan: number;
  /** Other loans (car, personal, study and similar), S$. */
  otherLoans: number;
  /** Credit card balances and other short-term debts, S$. */
  creditCardDebt: number;
}

export interface NetWorthResult {
  inputs: NetWorthInputs;
  totalAssets: number;
  totalLiabilities: number;
  /** Total assets minus total liabilities; can be negative. */
  netWorth: number;
  /** Cash & savings + investments + other assets (excludes property and CPF). */
  investableWealth: number;
  /** Cash & savings + other assets (treated as reachable within days). */
  liquidWealth: number;
  /** Total liabilities as a share of total assets, 0–1; null when assets are 0. */
  debtRatio: number | null;
  /** True when every input is 0 — nothing entered yet. */
  isEmpty: boolean;
}

const nonNegative = clampMoneyInput;

/** Sanitise raw inputs: reject impossible values, keep the engine total. */
export function sanitizeNetWorthInputs(
  raw: NetWorthInputs,
): NetWorthInputs {
  return {
    cashSavings: nonNegative(raw?.cashSavings),
    cpf: nonNegative(raw?.cpf),
    investments: nonNegative(raw?.investments),
    propertyValue: nonNegative(raw?.propertyValue),
    otherAssets: nonNegative(raw?.otherAssets),
    homeLoan: nonNegative(raw?.homeLoan),
    otherLoans: nonNegative(raw?.otherLoans),
    creditCardDebt: nonNegative(raw?.creditCardDebt),
  };
}

export function totalAssets(raw: NetWorthInputs): number {
  const inputs = sanitizeNetWorthInputs(raw);
  return (
    inputs.cashSavings +
    inputs.cpf +
    inputs.investments +
    inputs.propertyValue +
    inputs.otherAssets
  );
}

export function totalLiabilities(raw: NetWorthInputs): number {
  const inputs = sanitizeNetWorthInputs(raw);
  return inputs.homeLoan + inputs.otherLoans + inputs.creditCardDebt;
}

export function netWorth(inputs: NetWorthInputs): number {
  return totalAssets(inputs) - totalLiabilities(inputs);
}

/** Assets excluding property and CPF. */
export function investableWealth(raw: NetWorthInputs): number {
  const inputs = sanitizeNetWorthInputs(raw);
  return inputs.cashSavings + inputs.investments + inputs.otherAssets;
}

/** Cash & savings plus other assets, treated as reachable within days. */
export function liquidWealth(raw: NetWorthInputs): number {
  const inputs = sanitizeNetWorthInputs(raw);
  return inputs.cashSavings + inputs.otherAssets;
}

/** Liabilities as a share of assets; null when there are no assets. */
export function debtRatio(inputs: NetWorthInputs): number | null {
  const assets = totalAssets(inputs);
  if (assets <= 0) return null;
  return totalLiabilities(inputs) / assets;
}

/** Full calculation for a set of raw inputs. Values are rounded to whole dollars. */
export function calculateNetWorth(raw: NetWorthInputs): NetWorthResult {
  const inputs = sanitizeNetWorthInputs(raw);
  const round = (value: number): number => Math.round(value);
  return {
    inputs,
    totalAssets: round(totalAssets(inputs)),
    totalLiabilities: round(totalLiabilities(inputs)),
    netWorth: round(netWorth(inputs)),
    investableWealth: round(investableWealth(inputs)),
    liquidWealth: round(liquidWealth(inputs)),
    debtRatio: debtRatio(inputs),
    isEmpty:
      totalAssets(inputs) === 0 && totalLiabilities(inputs) === 0,
  };
}

/**
 * Sign-aware S$ display, consistent with the rest of the site:
 * negative net worth renders "−S$500,000", never "S$-500,000".
 * NaN displays as S$0.
 */
export function formatNetWorthSGD(value: number): string {
  if (!Number.isFinite(value)) return "S$0";
  const sign = value < 0 ? "−" : "";
  return `${sign}S$${Math.abs(Math.round(value)).toLocaleString("en-SG")}`;
}
