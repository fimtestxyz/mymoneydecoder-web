/**
 * Group C insights — equivalence and lever maths.
 *
 * The contract: insights are the existing engines re-run with
 * modified inputs, never new maths. RTS figures pin to the
 * component's original preset arithmetic; SRS and cash figures pin
 * to srsDecision / allocationDollars + cashOutcome directly.
 */
import { describe, expect, it } from "vitest";
import {
  cashInsights,
  cashShiftScenario,
  rtsInsights,
  rtsOutcome,
  srsInsights,
} from "./result-insights-c";
import { srsDecision, type SrsInputs } from "./srs-calculator";
import {
  allocationDollars,
  cashOutcome,
} from "./cash-allocation-calculator";
import type { CashCategoryId } from "@/config/cash-allocation-assumptions";

const FAMILY = { sgRent: 3100, jbRent: 850, roundTripFare: 11.79, days: 22, weekendSaving: 0 };
const SOLO = { sgRent: 800, jbRent: 615, roundTripFare: 11.79, days: 22, weekendSaving: 0 };

describe("RTS outcome equivalence", () => {
  it("family preset reproduces the original figures exactly", () => {
    const r = rtsOutcome(FAMILY);
    expect(r.commute).toBeCloseTo(259.38, 6);
    expect(r.jbMonthly).toBeCloseTo(1109.38, 6);
    expect(r.monthlySaving).toBeCloseTo(1990.62, 6);
    expect(r.annualSaving).toBeCloseTo(23_887.44, 6);
    expect(r.freedomImpact).toBeCloseTo(597_186, 6);
  });

  it("solo preset reproduces the original negative month", () => {
    const r = rtsOutcome(SOLO);
    expect(r.monthlySaving).toBeCloseTo(-74.38, 6);
    expect(r.freedomImpact).toBeCloseTo(-22_314, 6);
  });

  it("commuters defaults to 1 and scales only the commute", () => {
    expect(rtsOutcome({ ...FAMILY, commuters: 1 })).toEqual(rtsOutcome(FAMILY));
    const two = rtsOutcome({ ...FAMILY, commuters: 2 });
    expect(two.commute).toBeCloseTo(518.76, 6);
    expect(two.monthlySaving).toBeCloseTo(1990.62 - 259.38, 6);
  });
});

describe("RTS levers", () => {
  it("ranks a second commuter above a S$1 fare move (family)", () => {
    const { levers, topLever } = rtsInsights(FAMILY);
    expect(topLever.id).toBe("second-commuter");
    expect(topLever.deltaMonthly).toBeCloseTo(-259.38, 6);
    expect(topLever.deltaFreedom).toBeCloseTo(-259.38 * 12 * 25, 6);
    const fare = levers.find((l) => l.id === "fare-range");
    expect(fare?.deltaMonthly).toBe(-22); // S$1 round trip × 22 days
    // Ranked by absolute swing.
    const swings = levers.map((l) => Math.abs(l.deltaMonthly));
    expect(swings).toEqual([...swings].sort((a, b) => b - a));
  });

  it("break-even round-trip fare: family far above announced, solo below it", () => {
    expect(rtsInsights(FAMILY).breakevenFare).toBeCloseTo(2250 / 22, 6);
    expect(rtsInsights(FAMILY).breakevenFare).toBeGreaterThan(11.79);
    expect(rtsInsights(SOLO).breakevenFare).toBeCloseTo(185 / 22, 6);
    expect(rtsInsights(SOLO).breakevenFare).toBeLessThan(11.79);
    // Solo JB rent must fall to about S$541 to break even at S$11.79 round trip.
    expect(rtsInsights(SOLO).breakevenJbRent).toBeCloseTo(540.62, 6);
  });

  it("break-even fare is null with no commute, and solves to S$0 saving", () => {
    expect(rtsInsights({ ...FAMILY, days: 0 }).breakevenFare).toBeNull();
    const be = rtsInsights(SOLO).breakevenFare as number;
    expect(rtsOutcome({ ...SOLO, roundTripFare: be }).monthlySaving).toBeCloseTo(0, 6);
  });

  it("what-if scenario equals the engine on modified inputs", () => {
    const scenario = rtsOutcome({ ...FAMILY, roundTripFare: 14, commuters: 2, jbRent: 950 });
    expect(scenario.commute).toBe(616);
    expect(scenario.monthlySaving).toBe(3100 - (950 + 616));
  });
});

const SRS_DEFAULT: SrsInputs = {
  age: 35,
  status: "citizenPR",
  annualIncome: 120_000,
  chargeableIncome: 90_000,
  existingReliefs: 30_000,
  contribution: 15_300,
  targetFireAge: 50,
  monthlyExpenses: 5_000,
  investableAssets: 300_000,
};

describe("SRS levers", () => {
  it("default inputs: at the useful maximum, so timing is the lever", () => {
    const i = srsInsights(SRS_DEFAULT);
    expect(i.base).toEqual(srsDecision(SRS_DEFAULT));
    expect(i.base.taxSaving).toBeCloseTo(1521, 6);
    expect(i.maxUsefulContribution).toBe(15_300);
    expect(i.topUpAmount).toBe(0);
    expect(i.cashFreedAtSameSaving).toBe(0);
    expect(i.topLeverId).toBe("timing");
    // 15,300 × (1.05^29 − 1.05^24), illustrative return only.
    expect(i.delayFiveYearsCost).toBeCloseTo(13_633, 0);
  });

  it("top-up lever quantifies the extra saving via the engine", () => {
    const inputs = { ...SRS_DEFAULT, contribution: 10_000, chargeableIncome: 120_000, existingReliefs: 0 };
    const i = srsInsights(inputs);
    expect(i.topLeverId).toBe("top-up");
    expect(i.topUpAmount).toBe(5_300);
    const expected =
      srsDecision({ ...inputs, contribution: 15_300 }).taxSaving -
      srsDecision(inputs).taxSaving;
    expect(i.topUpExtraSaving).toBe(expected);
    expect(i.topUpExtraSaving).toBeGreaterThan(0);
    expect(i.nextThousandSaving).toBe(
      srsDecision({ ...inputs, contribution: 11_000 }).taxSaving -
        srsDecision(inputs).taxSaving,
    );
  });

  it("trim lever frees wasted relief at the same saving", () => {
    const inputs = { ...SRS_DEFAULT, chargeableIncome: 25_000, existingReliefs: 0 };
    const i = srsInsights(inputs);
    expect(i.topLeverId).toBe("trim-wasted");
    expect(i.cashFreedAtSameSaving).toBe(10_300);
    // Contributing only the tax-benefiting part saves the same tax.
    const trimmed = srsDecision({ ...inputs, contribution: 5_000 });
    expect(trimmed.taxSaving).toBe(i.base.taxSaving);
    expect(i.base.taxSaving).toBe(100);
  });

  it("zero-tax guard: no-benefit lever, never a top-up nudge", () => {
    const inputs = { ...SRS_DEFAULT, chargeableIncome: 18_000, existingReliefs: 0 };
    const i = srsInsights(inputs);
    expect(i.base.taxSaving).toBe(0);
    expect(i.savingAtMaxUseful).toBe(0);
    expect(i.topLeverId).toBe("no-benefit");
  });

  it("relief-cap clipping counts as cash freed at the same saving", () => {
    const inputs = { ...SRS_DEFAULT, existingReliefs: 75_000, chargeableIncome: 150_000 };
    const i = srsInsights(inputs);
    // Cap room is S$5,000, so S$10,300 of the contribution earns nothing.
    expect(i.base.capRoom).toBe(5_000);
    expect(i.cashFreedAtSameSaving).toBe(10_300);
    expect(i.topLeverId).toBe("trim-wasted");
  });
});

const CASH_PCT: Record<CashCategoryId, number> = {
  savings: 20,
  "fixed-deposits": 30,
  "tbills-ssbs": 20,
  "cash-management": 20,
  "long-term-investments": 10,
};
const CASH_RATES: Record<CashCategoryId, number> = {
  savings: 1.48,
  "fixed-deposits": 2.3,
  "tbills-ssbs": 2.09,
  "cash-management": 1.7,
  "long-term-investments": 4,
};

describe("cash levers", () => {
  it("default split: savings drag, 10-point shift, SDIC excess", () => {
    const i = cashInsights(500_000, CASH_PCT, CASH_RATES);
    expect(i.base.annualInterest).toBe(10_720);
    expect(i.dragId).toBe("savings");
    expect(i.dragAnnual).toBe(820); // 100,000 × (2.30 − 1.48)%
    expect(i.benchmarkRate).toBe(2.3);
    expect(i.shiftTenPointsDelta).toBe(410); // 50,000 × 0.82%
    expect(i.accessibleAfterShift).toBe(150_000);
    expect(i.onePointOnTotal).toBe(5_000);
    expect(i.sdicExcess).toBe(150_000); // 250,000 bank buckets − 100,000
  });

  it("shift scenario equals the engine on modified percentages", () => {
    const s = cashShiftScenario(500_000, CASH_PCT, CASH_RATES, 10, 0);
    expect(s.fromId).toBe("savings");
    expect(s.toId).toBe("fixed-deposits");
    expect(s.percentages.savings).toBe(10);
    expect(s.percentages["fixed-deposits"]).toBe(40);
    const direct = cashOutcome(
      allocationDollars(500_000, s.percentages),
      CASH_RATES,
    );
    expect(s.outcome).toEqual(direct);
    expect(s.outcome.annualInterest).toBe(11_130);
    expect(s.deltaAnnual).toBe(410);
  });

  it("rate-shift scenario moves cash buckets only, via the engine", () => {
    const s = cashShiftScenario(500_000, CASH_PCT, CASH_RATES, 0, -1);
    // Cash buckets at 0.48/1.30/1.09/0.70%, investments unchanged.
    expect(s.outcome.annualInterest).toBe(480 + 1950 + 1090 + 700 + 2000);
    expect(s.deltaAnnual).toBe(-4_500);
  });

  it("shift clamps to the source bucket and is a no-op without drag", () => {
    const clamped = cashShiftScenario(500_000, CASH_PCT, CASH_RATES, 50, 0);
    expect(clamped.shiftedPoints).toBe(20);
    const flat = { ...CASH_RATES, savings: 2.3, "tbills-ssbs": 2.3, "cash-management": 2.3 };
    const none = cashShiftScenario(500_000, CASH_PCT, flat, 10, 0);
    expect(none.fromId).toBeNull();
    expect(none.deltaAnnual).toBe(0);
    expect(cashInsights(500_000, CASH_PCT, flat).dragId).toBeNull();
  });
});
