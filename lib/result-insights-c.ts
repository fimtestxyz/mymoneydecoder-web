/**
 * Group C result insights — top-lever and what-if maths for the RTS
 * lifestyle, SRS and cash-allocation calculators.
 *
 * Guardrail: no new financial maths. Every figure is the existing
 * engine re-run with modified inputs (RTS: the same arithmetic the
 * component always used, lifted here verbatim; SRS: srsDecision;
 * cash: allocationDollars + cashOutcome), so a what-if can never
 * disagree with the headline result it sits under. Equivalence is
 * pinned in lib/result-insights-c.test.ts.
 *
 * Education framing only: levers quantify sensitivities and
 * trade-offs on the reader's own inputs and assumed rates. Nothing
 * here recommends a product, a provider or a course of action.
 */

import {
  allocationDollars,
  cashOutcome,
  type CashOutcome,
  type PercentageMap,
  type RateMap,
} from "@/lib/cash-allocation-calculator";
import type { CashCategoryId } from "@/config/cash-allocation-assumptions";
import {
  SRS_ILLUSTRATIVE_RETURN,
  srsDecision,
  type SrsInputs,
  type SrsResult,
} from "@/lib/srs-calculator";

/* ------------------------------------------------------------------ */
/* RTS lifestyle                                                       */
/* ------------------------------------------------------------------ */

export interface RtsInputs {
  sgRent: number;
  jbRent: number;
  /** Round-trip fare in S$ (announced S$9 + RM9 ≈ S$11.79 at 22 Dec 2026 FX). */
  roundTripFare: number;
  days: number;
  weekendSaving: number;
  /** Commuters on the RTS. Defaults to 1 (the original model). */
  commuters?: number;
}

export interface RtsOutcome {
  commute: number;
  sgMonthly: number;
  jbMonthly: number;
  monthlySaving: number;
  annualSaving: number;
  /** Annual saving × 25 — Freedom Number impact of a lasting month. */
  freedomImpact: number;
  monthsOfSgRent: number;
}

/**
 * The RTS month comparison, exactly as the component computed it
 * inline (commuters = 1 reproduces the original figures to the
 * dollar; pinned by test against the family/solo presets).
 */
/** Non-finite or negative inputs sanitise to 0 — never a NaN result. */
function nonNegativeFinite(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function sanitizeRtsInputs(inputs: RtsInputs): Required<RtsInputs> {
  return {
    sgRent: nonNegativeFinite(inputs.sgRent),
    jbRent: nonNegativeFinite(inputs.jbRent),
    roundTripFare: nonNegativeFinite(inputs.roundTripFare),
    days: nonNegativeFinite(inputs.days),
    weekendSaving: nonNegativeFinite(inputs.weekendSaving),
    // A non-finite commuter count falls back to the 1-commuter model.
    commuters:
      inputs.commuters === undefined || !Number.isFinite(inputs.commuters)
        ? 1
        : Math.max(0, inputs.commuters),
  };
}

export function rtsOutcome(rawInputs: RtsInputs): RtsOutcome {
  const inputs = sanitizeRtsInputs(rawInputs);
  const commuters = inputs.commuters;
  const commute = inputs.roundTripFare * inputs.days * commuters;
  const sgMonthly = inputs.sgRent;
  const jbMonthly = inputs.jbRent + commute - inputs.weekendSaving;
  const monthlySaving = sgMonthly - jbMonthly;
  const annualSaving = monthlySaving * 12;
  const freedomImpact = annualSaving * 25;
  const monthsOfSgRent = sgMonthly > 0 ? annualSaving / sgMonthly : 0;
  return {
    commute,
    sgMonthly,
    jbMonthly,
    monthlySaving,
    annualSaving,
    freedomImpact,
    monthsOfSgRent,
  };
}

export type RtsLeverId =
  | "second-commuter"
  | "fare-range"
  | "jb-rent"
  | "commute-days"
  | "weekend-saving";

export interface RtsLever {
  id: RtsLeverId;
  /** Change in monthly saving (S$/month) for the stated step. */
  deltaMonthly: number;
  /** Same step in Freedom Number terms (deltaMonthly × 12 × 25). */
  deltaFreedom: number;
}

export interface RtsInsights {
  base: RtsOutcome;
  /** All levers, ranked by |deltaMonthly| descending. */
  levers: RtsLever[];
  topLever: RtsLever;
  /**
   * Round-trip fare (S$) at which the monthly saving is exactly S$0,
   * or null when there is no commute to price (days/commuters = 0).
   * Compared against the announced ≈S$11.79 round trip in the UI.
   */
  breakevenFare: number | null;
  /** JB rent at which the monthly saving is exactly S$0. */
  breakevenJbRent: number;
}

/**
 * Ranked sensitivities, each the engine re-run with one input moved
 * by a realistic step: a second commuter, the round-trip fare moving
 * S$1 (fare rise or ringgit move), JB rent S$100, two fewer commute
 * days, S$100 more weekend saving.
 */
export function rtsInsights(rawInputs: RtsInputs): RtsInsights {
  const inputs = sanitizeRtsInputs(rawInputs);
  const base = rtsOutcome(inputs);
  const commuters = inputs.commuters;
  const step = (id: RtsLeverId, modified: RtsInputs): RtsLever => {
    const deltaMonthly = rtsOutcome(modified).monthlySaving - base.monthlySaving;
    return { id, deltaMonthly, deltaFreedom: deltaMonthly * 12 * 25 };
  };
  const levers = [
    step("second-commuter", { ...inputs, commuters: commuters + 1 }),
    step("fare-range", { ...inputs, roundTripFare: inputs.roundTripFare + 1 }),
    step("jb-rent", { ...inputs, jbRent: Math.max(0, inputs.jbRent - 100) }),
    step("commute-days", { ...inputs, days: Math.max(0, inputs.days - 2) }),
    step("weekend-saving", {
      ...inputs,
      weekendSaving: inputs.weekendSaving + 100,
    }),
  ].sort((a, b) => Math.abs(b.deltaMonthly) - Math.abs(a.deltaMonthly));

  const trips = inputs.days * commuters;
  const breakevenFare =
    trips > 0
      ? (inputs.sgRent - inputs.jbRent + inputs.weekendSaving) / trips
      : null;
  const breakevenJbRent =
    inputs.sgRent - base.commute + inputs.weekendSaving;

  return { base, levers, topLever: levers[0], breakevenFare, breakevenJbRent };
}

/* ------------------------------------------------------------------ */
/* SRS                                                                 */
/* ------------------------------------------------------------------ */

export type SrsLeverId =
  | "trim-wasted"
  | "top-up"
  | "timing"
  | "no-benefit";

export interface SrsInsights {
  base: SrsResult;
  topLeverId: SrsLeverId;
  /**
   * Cash that could stay out of SRS with the estimated tax saving
   * unchanged: the part of the contribution clipped by the relief
   * cap or wasted against the S$20,000 zero-rate floor.
   */
  cashFreedAtSameSaving: number;
  /** Largest contribution that still earns relief above 0%. */
  maxUsefulContribution: number;
  /** Extra estimated tax saving from topping up to that maximum. */
  topUpExtraSaving: number;
  /** Extra contribution needed to reach that maximum (S$). */
  topUpAmount: number;
  /** Estimated saving on the next S$1,000 contributed (S$). */
  nextThousandSaving: number;
  /**
   * Illustrative cost of delaying this contribution by five years:
   * value at 64 if contributed now minus value at 64 if the same
   * amount goes in five years later, both at the engine's labelled
   * illustrative return. Growth on the reader's own money — not a
   * tax saving and never ranked against one.
   */
  delayFiveYearsCost: number;
  /** Estimated saving if the maximum useful amount were contributed. */
  savingAtMaxUseful: number;
}

/**
 * SRS lever ranking (units kept honest — cash freed, tax saved and
 * illustrative growth are different things):
 * 1. Trim wasted/clipped relief — cash back at zero cost to the
 *    estimated saving. Strictly first when it exists.
 * 2. Top up toward the largest amount that still earns relief,
 *    when the next dollars actually save tax.
 * 3. Timing — already at the useful maximum, so when the money
 *    goes in is the remaining lever.
 * The zero-tax guard is preserved: when the estimated saving is
 * S$0 the lever says so and quantifies the maximum, rather than
 * nudging a bigger contribution.
 */
export function srsInsights(inputs: SrsInputs): SrsInsights {
  const base = srsDecision(inputs);
  // Largest amount earning relief above 0%: bounded by the status
  // cap, the relief-cap room and chargeable income above the
  // S$20,000 zero-rate floor (the engine's own bounds).
  const maxUseful = Math.max(
    0,
    Math.min(
      base.statusCap,
      base.capRoom,
      Math.max(0, inputs.chargeableIncome - 20_000),
    ),
  );

  const atMax = srsDecision({ ...inputs, contribution: maxUseful });
  const savingAtMaxUseful = atMax.taxSaving;
  const topUpAmount = Math.max(0, maxUseful - base.contributedAmount);
  const topUpExtraSaving = Math.max(0, savingAtMaxUseful - base.taxSaving);

  const nextThousand = srsDecision({
    ...inputs,
    contribution: base.contributedAmount + 1_000,
  });
  const nextThousandSaving = Math.max(
    0,
    nextThousand.taxSaving - base.taxSaving,
  );

  // Contributed amount that earns nothing: clipped by the relief
  // cap, or wasted against the zero-rate floor.
  const cashFreedAtSameSaving = Math.max(
    0,
    base.contributedAmount - base.taxBenefitingContribution,
  );

  const years = base.yearsToPrescribedAge;
  const delayedYears = Math.max(0, years - 5);
  const delayFiveYearsCost =
    base.contributedAmount *
    (Math.pow(1 + SRS_ILLUSTRATIVE_RETURN, years) -
      Math.pow(1 + SRS_ILLUSTRATIVE_RETURN, delayedYears));

  let topLeverId: SrsLeverId;
  if (base.taxSaving <= 0 && savingAtMaxUseful <= 0) {
    topLeverId = "no-benefit";
  } else if (cashFreedAtSameSaving > 0 && base.taxSaving > 0) {
    topLeverId = "trim-wasted";
  } else if (topUpAmount > 0 && topUpExtraSaving > 0) {
    topLeverId = "top-up";
  } else if (base.taxSaving <= 0) {
    // Saving is S$0 at the entered amount but positive at the
    // useful maximum (e.g. contribution entered as S$0).
    topLeverId = "top-up";
  } else {
    topLeverId = "timing";
  }

  return {
    base,
    topLeverId,
    cashFreedAtSameSaving,
    maxUsefulContribution: maxUseful,
    topUpExtraSaving,
    topUpAmount,
    nextThousandSaving,
    delayFiveYearsCost,
    savingAtMaxUseful,
  };
}

/* ------------------------------------------------------------------ */
/* Cash allocation                                                     */
/* ------------------------------------------------------------------ */

const CASH_BUCKET_IDS: CashCategoryId[] = [
  "savings",
  "fixed-deposits",
  "tbills-ssbs",
  "cash-management",
];

export interface CashShiftScenario {
  /** Bucket the shift leaves (largest rate drag), or null if none. */
  fromId: CashCategoryId | null;
  /** Bucket the shift enters (highest assumed cash rate), or null. */
  toId: CashCategoryId | null;
  /** Points actually shifted after clamping to the source bucket. */
  shiftedPoints: number;
  percentages: Record<CashCategoryId, number>;
  outcome: CashOutcome;
  /** Scenario annual interest minus base annual interest (S$/yr). */
  deltaAnnual: number;
}

/**
 * What-if: move `shiftPoints` percentage points from the largest
 * rate-drag cash bucket to the highest assumed cash-rate bucket,
 * and/or move every assumed cash rate by `rateShiftPp` points.
 * Re-runs allocationDollars + cashOutcome on the modified inputs —
 * the same engine, so the scenario can never disagree with the
 * headline. Rates stay the reader's assumed (dated-example) rates;
 * caps and conditions are not modelled, as in the base outcome.
 */
export function cashShiftScenario(
  totalAmount: number,
  percentages: Record<CashCategoryId, number>,
  rates: Record<CashCategoryId, number>,
  shiftPoints: number,
  rateShiftPp: number,
): CashShiftScenario {
  const baseResult = allocationDollars(totalAmount, percentages as PercentageMap);
  const baseOutcome = cashOutcome(baseResult, rates as RateMap);

  const fromId = baseOutcome.largestDrag?.id ?? null;
  let toId: CashCategoryId | null = null;
  if (fromId) {
    let bestRate = Number.NEGATIVE_INFINITY;
    for (const id of CASH_BUCKET_IDS) {
      const rate = Number.isFinite(rates[id]) ? rates[id] : 0;
      if (rate > bestRate) {
        bestRate = rate;
        toId = id;
      }
    }
    if (toId === fromId) toId = null;
  }

  const shiftedPoints =
    fromId && toId
      ? Math.max(0, Math.min(shiftPoints, percentages[fromId] ?? 0))
      : 0;
  const nextPercentages = { ...percentages };
  if (fromId && toId && shiftedPoints > 0) {
    nextPercentages[fromId] = (percentages[fromId] ?? 0) - shiftedPoints;
    nextPercentages[toId] = (percentages[toId] ?? 0) + shiftedPoints;
  }

  const nextRates = { ...rates };
  if (rateShiftPp !== 0) {
    for (const id of CASH_BUCKET_IDS) {
      const rate = Number.isFinite(rates[id]) ? rates[id] : 0;
      nextRates[id] = Math.min(20, Math.max(0, rate + rateShiftPp));
    }
  }

  const outcome = cashOutcome(
    allocationDollars(totalAmount, nextPercentages as PercentageMap),
    nextRates as RateMap,
  );

  return {
    fromId,
    toId,
    shiftedPoints,
    percentages: nextPercentages,
    outcome,
    deltaAnnual: outcome.annualInterest - baseOutcome.annualInterest,
  };
}

export interface CashInsights {
  base: CashOutcome;
  /** Idle-cash drag of the worst bucket vs the best assumed cash rate. */
  dragAnnual: number;
  dragId: CashCategoryId | null;
  benchmarkRate: number;
  /** Extra S$/yr from shifting 10 points out of the drag bucket. */
  shiftTenPointsDelta: number;
  /**
   * Points actually shifted by that scenario — less than 10 when
   * the drag bucket holds less than 10 points. Copy must use this,
   * not a hardcoded "10 points".
   */
  shiftedPoints: number;
  shiftTenPointsFrom: CashCategoryId | null;
  shiftTenPointsTo: CashCategoryId | null;
  /** Accessible/near-access money left after that 10-point shift. */
  accessibleAfterShift: number;
  /** What 1 percentage point on the whole total is worth (S$/yr). */
  onePointOnTotal: number;
  /** Bank-deposit buckets above the S$100,000 per-bank SDIC cover. */
  sdicExcess: number;
}

export function cashInsights(
  totalAmount: number,
  percentages: Record<CashCategoryId, number>,
  rates: Record<CashCategoryId, number>,
): CashInsights {
  const result = allocationDollars(totalAmount, percentages as PercentageMap);
  const base = cashOutcome(result, rates as RateMap);
  const shift = cashShiftScenario(totalAmount, percentages, rates, 10, 0);
  return {
    base,
    dragAnnual: base.largestDrag?.annualDrag ?? 0,
    dragId: base.largestDrag?.id ?? null,
    benchmarkRate: base.largestDrag?.benchmarkRate ?? 0,
    shiftTenPointsDelta: shift.deltaAnnual,
    shiftedPoints: shift.shiftedPoints,
    shiftTenPointsFrom: shift.fromId,
    shiftTenPointsTo: shift.toId,
    accessibleAfterShift: shift.outcome.accessibleNow,
    onePointOnTotal: Math.round(result.totalAmount / 100),
    sdicExcess: Math.max(0, base.bankDeposits - 100_000),
  };
}
