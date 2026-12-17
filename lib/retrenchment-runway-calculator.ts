/**
 * Retrenchment-runway maths — embedded calculator in the
 * article "Retrenchment Runway in Singapore: How Long Can
 * You Last Without a Salary?".
 *
 * One question, answered plainly: how many months can
 * savings plus a retrenchment payout cover monthly
 * spending, and how much longer if spending is trimmed or
 * part-time income covers part of it?
 *
 * Examples only. Inputs never leave the device: no
 * analytics, no storage.
 */

import { clampMoneyInput } from "./money-limits";

export interface RunwayPreset {
  label: string;
  savings: number;
  payout: number;
  expenses: number;
}

/** Article worked examples, labelled as examples. */
export const RUNWAY_PRESETS: RunwayPreset[] = [
  { label: "Example: S$30k saved", savings: 30000, payout: 0, expenses: 4000 },
  { label: "Plus S$24k payout", savings: 30000, payout: 24000, expenses: 4000 },
  { label: "Leaner S$3,200/mo", savings: 30000, payout: 24000, expenses: 3200 },
];

export interface RunwayInputs {
  savings: number;
  payout: number;
  monthlyExpenses: number;
  monthlyBridgeIncome: number;
}

export interface RunwayResult {
  totalCash: number;
  /** Months at full spending, no bridge income. */
  months: number;
  /** Months if bridge income covers part of spending. */
  monthsWithBridge: number;
  /** Cash needed for 6 and 12 months at this spending. */
  sixMonthTarget: number;
  twelveMonthTarget: number;
}

function clampFinite(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function runwayOutcome(raw: RunwayInputs): RunwayResult {
  const savings = clampMoneyInput(raw.savings);
  const payout = clampMoneyInput(raw.payout);
  const expenses = clampFinite(raw.monthlyExpenses, 100, 100000);
  const bridge = clampFinite(raw.monthlyBridgeIncome, 0, 100000);
  const totalCash = savings + payout;
  const netBurn = Math.max(expenses - bridge, 1);
  return {
    totalCash,
    months: totalCash / expenses,
    monthsWithBridge: totalCash / netBurn,
    sixMonthTarget: expenses * 6,
    twelveMonthTarget: expenses * 12,
  };
}
