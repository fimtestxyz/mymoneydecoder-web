/**
 * Cash allocation calculator engine — pure functions, no UI.
 * Defaults and bounds live in config/cash-allocation-assumptions.ts;
 * this file only does the arithmetic.
 *
 * Model: the user splits one cash total across five categories by
 * percentage. Dollar amounts are whole dollars, computed with the
 * largest-remainder method so they always sum exactly to the
 * ALLOCATED portion of the total (the whole total when the
 * percentages sum to 100). The unallocated portion, when the
 * percentages sum to less than 100, stays unallocated — it is never
 * spread across the categories. Percentages are clamped to 0–100.
 *
 * Invalid inputs never produce NaN or Infinity: a non-finite amount,
 * a negative amount, or a non-finite percentage returns a safe error
 * result (ok: false, all amounts zero) instead.
 *
 * This is arithmetic on the user's own allocation, not advice.
 */

import {
  AMOUNT_LIMITS,
  CASH_ALLOCATION_CATEGORIES,
  PERCENTAGE_LIMITS,
  type CashCategoryId,
} from "@/config/cash-allocation-assumptions";

export type { CashCategoryId };

/** Percentages per category; missing categories count as 0%. */
export type PercentageMap = Partial<Record<CashCategoryId, number>>;

export interface AllocationResult {
  /** False when an input was invalid (see `error`); amounts are 0 then. */
  ok: boolean;
  /** Human-readable reason when ok is false. */
  error?: string;
  /** The total after clamping to the amount bounds, in whole S$. */
  totalAmount: number;
  /** Per-category amounts in whole S$; sum to the allocated portion
      of totalAmount (the whole total when the percentages sum to
      100). */
  amounts: Record<CashCategoryId, number>;
  /** Sum of the clamped percentages, to 2 decimal places. */
  percentageTotal: number;
  /**
   * percentageTotal minus 100, in percentage points (2dp).
   * Negative = shortfall, positive = excess, 0 = complete.
   */
  difference: number;
  /** True when the percentages sum to exactly 100. */
  isComplete: boolean;
}

const ZERO_AMOUNTS: Record<CashCategoryId, number> = {
  savings: 0,
  "fixed-deposits": 0,
  "tbills-ssbs": 0,
  "cash-management": 0,
  "long-term-investments": 0,
};

const round2 = (value: number): number => Math.round(value * 100) / 100;

/** Clamp a percentage to 0–100; non-finite values stay non-finite. */
export function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) return value;
  return Math.min(
    PERCENTAGE_LIMITS.max,
    Math.max(PERCENTAGE_LIMITS.min, value),
  );
}

/** Clamp a cash amount to the configured bounds; non-finite stays so. */
export function clampAmount(value: number): number {
  if (!Number.isFinite(value)) return value;
  return Math.min(AMOUNT_LIMITS.max, Math.max(AMOUNT_LIMITS.min, value));
}

/**
 * Dollar amounts for each category from a cash total and a percentage
 * split. Whole dollars; the largest-remainder method distributes the
 * rounding residual so the amounts always sum exactly to the total.
 */
export function allocationDollars(
  totalAmount: number,
  percentages: PercentageMap,
): AllocationResult {
  const fail = (error: string): AllocationResult => ({
    ok: false,
    error,
    totalAmount: 0,
    amounts: { ...ZERO_AMOUNTS },
    percentageTotal: 0,
    difference: -100,
    isComplete: false,
  });

  if (!Number.isFinite(totalAmount)) {
    return fail("Enter a valid cash amount.");
  }
  if (totalAmount < 0) {
    return fail("The cash amount cannot be negative.");
  }

  const clamped: Record<CashCategoryId, number> = { ...ZERO_AMOUNTS };
  for (const category of CASH_ALLOCATION_CATEGORIES) {
    const raw = percentages[category.id];
    if (raw === undefined) continue;
    if (!Number.isFinite(raw)) {
      return fail("Each percentage must be a number.");
    }
    clamped[category.id] = clampPercentage(raw);
  }

  const total = Math.round(clampAmount(totalAmount));
  const percentageTotal = round2(
    CASH_ALLOCATION_CATEGORIES.reduce(
      (sum, c) => sum + clamped[c.id],
      0,
    ),
  );
  const difference = round2(percentageTotal - 100);

  // Largest-remainder apportionment: floor each share, then hand
  // the ROUNDING residual — at most one dollar per category, to the
  // largest fractional remainders — so the amounts sum exactly to
  // the allocated portion of the total. The target sum is the
  // total times the percentage total (rounded), NOT the total
  // itself: when the percentages sum to less than 100, the gap is
  // unallocated money and must stay unallocated. (An earlier
  // version distributed total - flooredSum, which spread the whole
  // unallocated gap across the categories.)
  const targetSum = Math.round((total * percentageTotal) / 100);
  const floors: Record<CashCategoryId, number> = { ...ZERO_AMOUNTS };
  const remainders: { id: CashCategoryId; remainder: number }[] = [];
  let flooredSum = 0;
  for (const category of CASH_ALLOCATION_CATEGORIES) {
    const exact = (total * clamped[category.id]) / 100;
    const floored = Math.floor(exact);
    floors[category.id] = floored;
    flooredSum += floored;
    remainders.push({ id: category.id, remainder: exact - floored });
  }
  remainders.sort((a, b) => b.remainder - a.remainder);
  const amounts: Record<CashCategoryId, number> = { ...floors };
  // The rounding residual is always smaller than the number of
  // categories, so one pass over the largest remainders suffices.
  let leftover = targetSum - flooredSum;
  for (let i = 0; i < remainders.length && leftover > 0; i += 1) {
    amounts[remainders[i].id] += 1;
    leftover -= 1;
  }

  return {
    ok: true,
    totalAmount: total,
    amounts,
    percentageTotal,
    difference,
    isComplete: percentageTotal === 100,
  };
}

/**
 * True when an allocation result is a genuine, complete allocation:
 * valid inputs, percentages summing to 100, and every amount finite.
 */
export function isValidAllocation(result: AllocationResult): boolean {
  if (!result.ok || !result.isComplete) return false;
  return CASH_ALLOCATION_CATEGORIES.every((c) =>
    Number.isFinite(result.amounts[c.id]),
  );
}

/** S$ left unallocated when the percentages sum to less than 100. */
export function unallocatedDollars(result: AllocationResult): number {
  if (!result.ok || result.difference >= 0) return 0;
  return Math.round((result.totalAmount * -result.difference) / 100);
}

/** S$ over-allocated when the percentages sum to more than 100. */
export function overallocatedDollars(result: AllocationResult): number {
  if (!result.ok || result.difference <= 0) return 0;
  return Math.round((result.totalAmount * result.difference) / 100);
}

/**
 * Parse the raw text of a percentage field while the user is typing.
 * Returns the clamped whole percentage to commit, or null when the
 * text is empty/partial ("", "-", ".") and must NOT commit yet.
 *
 * Regression guard: Number("") === 0, so treating empty text as a
 * number silently zeroed the category the moment the user cleared
 * the field to type a new value.
 */
export function parsePercentageText(text: string): number | null {
  const trimmed = text.trim();
  if (trimmed === "" || trimmed === "-" || trimmed === ".") return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) return null;
  return Math.min(
    PERCENTAGE_LIMITS.max,
    Math.max(PERCENTAGE_LIMITS.min, Math.round(parsed)),
  );
}

/**
 * Display width (%) for one allocation-bar segment. When the
 * percentages sum to more than 100 the segments are normalised so
 * the bar still shows true proportions instead of flex-shrinking
 * unevenly; at or under 100 the raw percentage is the width and any
 * remainder stays visibly empty.
 */
export function barSegmentWidth(
  percentage: number,
  percentageTotal: number,
): number {
  if (percentage <= 0) return 0;
  if (percentageTotal <= 100) return percentage;
  return (percentage / percentageTotal) * 100;
}

export type RateMap = Partial<Record<CashCategoryId, number>>;
export interface CashOutcome {
  ok: boolean;
  /**
   * True only when the allocation sums to exactly 100%. Outcome
   * figures (blended yield, accessible + locked + invested) are
   * only meaningful then — at 200% they would describe twice the
   * money the reader has. UI must hide or qualify the outcome
   * panel unless this is true.
   */
  isComplete: boolean;
  annualInterest: number;
  monthlyInterest: number;
  blendedYield: number;
  baselineAnnualInterest: number;
  upliftAnnual: number;
  accessibleNow: number;
  lockedOrDated: number;
  invested: number;
  bankDeposits: number;
  perCategory: Record<CashCategoryId, number>;
  largestDrag: { id: CashCategoryId; annualDrag: number; benchmarkRate: number } | null;
}
export const BOARD_BASELINE_RATE = 0.05;
export function parseRateText(text: string): number | null {
  const t=text.trim(); if(t===""||t==="-"||t===".") return null;
  const n=Number(t); if(!Number.isFinite(n)) return null;
  return Math.min(20, Math.max(0, Math.round(n*100)/100));
}
export function cashOutcome(result: AllocationResult, rates: RateMap): CashOutcome {
  const zero={...ZERO_AMOUNTS};
  if(!result.ok || result.totalAmount<=0) return {ok:false,isComplete:false,annualInterest:0,monthlyInterest:0,blendedYield:0,baselineAnnualInterest:0,upliftAnnual:0,accessibleNow:0,lockedOrDated:0,invested:0,bankDeposits:0,perCategory:zero,largestDrag:null};
  const perCategory={...ZERO_AMOUNTS}; let annual=0;
  for(const c of CASH_ALLOCATION_CATEGORIES){
    const raw=rates[c.id]; const rate=Number.isFinite(raw)?Math.min(20,Math.max(0,raw as number)):0;
    perCategory[c.id]=Math.round(result.amounts[c.id]*rate/100); annual+=perCategory[c.id];
  }
  const baseline=Math.round(result.totalAmount*BOARD_BASELINE_RATE/100);
  const cashIds:CashCategoryId[]=["savings","fixed-deposits","tbills-ssbs","cash-management"];
  const benchmark=Math.max(...cashIds.map(id=>Number.isFinite(rates[id])?Math.min(20,Math.max(0,rates[id] as number)):0));
  let largestDrag:CashOutcome["largestDrag"]=null;
  for(const id of cashIds){
    const rate=Number.isFinite(rates[id])?Math.min(20,Math.max(0,rates[id] as number)):0;
    const drag=Math.round(result.amounts[id]*Math.max(0,benchmark-rate)/100);
    if(drag>0 && (!largestDrag||drag>largestDrag.annualDrag)) largestDrag={id,annualDrag:drag,benchmarkRate:benchmark};
  }
  return {ok:true,isComplete:result.isComplete,annualInterest:annual,monthlyInterest:Math.round(annual/12),blendedYield:round2(annual/result.totalAmount*100),baselineAnnualInterest:baseline,upliftAnnual:annual-baseline,
    accessibleNow:result.amounts.savings+result.amounts["cash-management"],
    lockedOrDated:result.amounts["fixed-deposits"]+result.amounts["tbills-ssbs"],
    invested:result.amounts["long-term-investments"],
    bankDeposits:result.amounts.savings+result.amounts["fixed-deposits"],perCategory,largestDrag};
}

/**
 * Sign-aware S$ formatting: "+S$250", "−S$250", "S$0". A negative
 * uplift must never render as "+S$-250".
 */
export function formatSignedSGD(value: number): string {
  if (!Number.isFinite(value) || Math.round(value) === 0) return "S$0";
  const sign = value > 0 ? "+" : "−";
  return `${sign}S$${Math.abs(Math.round(value)).toLocaleString("en-SG")}`;
}

/** Sign-aware S$ without a leading +: "S$250", "−S$250", "S$0". */
export function formatSGD(value: number): string {
  if (!Number.isFinite(value)) return "S$0";
  const sign = value < 0 ? "−" : "";
  return `${sign}S$${Math.abs(Math.round(value)).toLocaleString("en-SG")}`;
}
