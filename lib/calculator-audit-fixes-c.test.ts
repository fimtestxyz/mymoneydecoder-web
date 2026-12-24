/**
 * Regression tests for calculator audit fixes C1–C10
 * (FirstMillion / Cash / RTS / SRS). Engine-level where possible;
 * component copy helpers are tested through their exports.
 */
import { describe, expect, it } from "vitest";
import {
  PRESETS,
  firstMillionArrivalYear,
  firstMillionNeverCopy,
  fmtLeverYearsEarlier,
  fmtYears,
} from "@/components/FirstMillionCalculator";
import { fmtShiftedPoints } from "@/components/CashAllocationPlanner";
import { rtsBreakevenJbRentNote } from "@/components/RtsLifestyleCalculator";
import { srsDisplayReasons } from "@/components/SrsCalculator";
import { firstMillionOutcome } from "./first-million-calculator";
import {
  allocationDollars,
  clampAmount,
} from "./cash-allocation-calculator";
import { AMOUNT_LIMITS, type CashCategoryId } from "@/config/cash-allocation-assumptions";
import {
  cashInsights,
  rtsInsights,
  rtsOutcome,
} from "./result-insights-c";
import { srsDecision, type SrsInputs } from "./srs-calculator";

describe("C1 FirstMillion never copy is reason-specific", () => {
  it("monthly S$0 with growth above 0% does not claim growth is 0%", () => {
    const copy = firstMillionNeverCopy({
      startingAmount: 0,
      monthly: 0,
      returnPct: 5,
    });
    expect(copy).toContain("nothing invested yet");
    expect(copy).toContain("5.0%");
    expect(copy).not.toContain("growth is also 0%");
    // Engine agrees this is a never case.
    expect(
      firstMillionOutcome({
        age: 32,
        startingAmount: 0,
        monthlyInvesting: 0,
        annualReturn: 0.05,
      }).years,
    ).toBeNull();
  });

  it("starting amount with no saving and no growth names the amount", () => {
    const copy = firstMillionNeverCopy({
      startingAmount: 20_000,
      monthly: 0,
      returnPct: 0,
    });
    expect(copy).toContain("S$20,000 invested");
    expect(copy).toContain("stays at S$20,000");
    expect(
      firstMillionOutcome({
        age: 32,
        startingAmount: 20_000,
        monthlyInvesting: 0,
        annualReturn: 0,
      }).years,
    ).toBeNull();
  });

  it("both zero keeps the plain both-zero wording", () => {
    const copy = firstMillionNeverCopy({
      startingAmount: 0,
      monthly: 0,
      returnPct: 0,
    });
    expect(copy).toContain("save S$0");
    expect(copy).toContain("nothing invested yet");
    expect(copy).toContain("growth is also 0%");
  });
});

describe("C2 FirstMillion absurd horizons are capped in plain words", () => {
  it("S$1/mo at 0% is 'more than 60 years', never 83333 years", () => {
    const r = firstMillionOutcome({
      age: 32,
      startingAmount: 0,
      monthlyInvesting: 1,
      annualReturn: 0,
    });
    expect(r.years!).toBeGreaterThan(60);
    expect(fmtYears(r.years!)).toBe("more than 60 years");
    expect(fmtYears(83_333)).toBe("more than 60 years");
    expect(fmtLeverYearsEarlier(r.leverYearsEarlier!)).toBe(
      "more than 60 years",
    );
    expect(firstMillionArrivalYear(r.years, 2026)).toBeNull();
  });

  it("ordinary horizons keep their exact wording", () => {
    expect(fmtYears(25.9)).toBe("25.9 years");
    expect(fmtYears(60)).toBe("60.0 years");
    expect(fmtLeverYearsEarlier(1.7)).toBe("1.7 years");
  });
});

describe("C3 FirstMillion median preset reproduces the article", () => {
  it("sets age 30, start S$0, S$1,575/mo at 5% -> 25.9y, age ~56", () => {
    const preset = PRESETS.find((p) => p.monthly === 1575);
    expect(preset).toBeDefined();
    expect(preset!.age).toBe(30);
    expect(preset!.startingAmount).toBe(0);
    expect(preset!.returnPct).toBe(5);
    expect(preset!.label).toContain("age 30");
    expect(preset!.label).toContain("from S$0");
    const r = firstMillionOutcome({
      age: preset!.age!,
      startingAmount: preset!.startingAmount!,
      monthlyInvesting: preset!.monthly,
      annualReturn: preset!.returnPct! / 100,
    });
    expect(r.years!).toBeCloseTo(25.9, 1);
    expect(Math.round(r.ageAtMillion!)).toBe(56);
  });
});

describe("C4 FirstMillion arrival year follows the current year", () => {
  it("adds rounded years to the given current year, not 2026", () => {
    expect(firstMillionArrivalYear(25.9, 2030)).toBe(2056);
    expect(firstMillionArrivalYear(0.4, 2030)).toBe(2030);
    expect(firstMillionArrivalYear(null, 2030)).toBeNull();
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

describe("C5 Cash insights expose the points actually shifted", () => {
  it("drag bucket under 10 points shifts only what it holds", () => {
    const pct = {
      savings: 5,
      "fixed-deposits": 85,
      "tbills-ssbs": 0,
      "cash-management": 0,
      "long-term-investments": 10,
    } as Record<CashCategoryId, number>;
    const i = cashInsights(500_000, pct, CASH_RATES);
    expect(i.dragId).toBe("savings");
    expect(i.shiftedPoints).toBe(5);
    // 5 points of S$500k = S$25,000 at the 0.82% rate gap.
    expect(i.shiftTenPointsDelta).toBe(205);
    expect(fmtShiftedPoints(i.shiftedPoints)).toBe("5");
  });

  it("drag bucket over 10 points still shifts 10", () => {
    const i = cashInsights(500_000, CASH_PCT, CASH_RATES);
    expect(i.shiftedPoints).toBe(10);
    expect(i.shiftTenPointsDelta).toBe(410);
    expect(fmtShiftedPoints(2.5)).toBe("2.5");
  });
});

describe("C6 Cash total cap is the S$1bn sanity cap", () => {
  it("totals above the old S$10m cap are honoured", () => {
    expect(AMOUNT_LIMITS.max).toBe(1_000_000_000);
    expect(allocationDollars(50_000_000, CASH_PCT).totalAmount).toBe(
      50_000_000,
    );
    expect(clampAmount(2_000_000_000)).toBe(1_000_000_000);
  });
});

describe("C8 RTS negative break-even JB rent copy", () => {
  it("says even S$0 JB rent cannot break even", () => {
    const i = rtsInsights({
      sgRent: 200,
      jbRent: 615,
      roundTripFare: 14,
      days: 22,
      weekendSaving: 0,
    });
    expect(i.breakevenJbRent).toBeLessThan(0);
    const note = rtsBreakevenJbRentNote(i.breakevenJbRent);
    expect(note).toContain("Even at S$0 JB rent");
    expect(note).toContain("no JB rent can break even");
    expect(note).not.toContain("fall to about S$0");
  });

  it("positive break-even keeps the fall-to wording", () => {
    expect(rtsBreakevenJbRentNote(536)).toContain("fall to about S$536");
  });
});

describe("C9 RTS engine guards NaN and negative inputs", () => {
  it("non-finite and negative inputs never produce NaN", () => {
    const r = rtsOutcome({
      sgRent: Number.NaN,
      jbRent: -100,
      roundTripFare: Number.POSITIVE_INFINITY,
      days: -5,
      weekendSaving: Number.NaN,
      commuters: Number.NaN,
    });
    for (const value of Object.values(r)) {
      expect(Number.isFinite(value)).toBe(true);
    }
    expect(r.commute).toBe(0);
    expect(r.sgMonthly).toBe(0);
    expect(r.monthlySaving).toBe(0);
  });

  it("insights break-evens stay finite or null on guarded inputs", () => {
    const i = rtsInsights({
      sgRent: Number.NaN,
      jbRent: -1,
      roundTripFare: -12,
      days: Number.NaN,
      weekendSaving: -50,
    });
    expect(i.breakevenFare).toBeNull();
    expect(Number.isFinite(i.breakevenJbRent)).toBe(true);
    expect(Number.isFinite(i.base.monthlySaving)).toBe(true);
  });

  it("ordinary inputs are unchanged (family preset)", () => {
    const r = rtsOutcome({
      sgRent: 3100,
      jbRent: 850,
      roundTripFare: 11.79,
      days: 22,
      weekendSaving: 0,
    });
    expect(r.commute).toBeCloseTo(259.38, 6);
    expect(r.monthlySaving).toBeCloseTo(1990.62, 6);
  });
});

const SRS_BASE: SrsInputs = {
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

describe("C10 SRS widened slider bounds and zero-expenses copy", () => {
  it("engine accepts age 18-70 and FIRE age 30-75", () => {
    for (const patch of [
      { age: 18, targetFireAge: 30 },
      { age: 70, targetFireAge: 75 },
      { age: 18, targetFireAge: 75 },
      { age: 70, targetFireAge: 30 },
    ]) {
      const r = srsDecision({ ...SRS_BASE, ...patch });
      expect(Number.isFinite(r.taxSaving)).toBe(true);
      expect(Number.isFinite(r.futureValueAt64)).toBe(true);
      expect(Number.isFinite(r.bridgeCost)).toBe(true);
    }
    expect(srsDecision({ ...SRS_BASE, age: 70 }).yearsToPrescribedAge).toBe(0);
    expect(
      srsDecision({ ...SRS_BASE, targetFireAge: 75 }).bridgeYears,
    ).toBe(0);
  });

  it("zero expenses replaces S$0-buffer reasons, positive keeps them", () => {
    const reasons = [
      "After this contribution you would hold S$0 in investable assets — less than 3 months of expenses (S$0).",
      "A normal reason.",
    ];
    const fixed = srsDisplayReasons(reasons, 0);
    expect(fixed[0]).toContain("S$0 monthly expenses");
    expect(fixed[0]).not.toContain("3 months of expenses (S$0)");
    expect(fixed[1]).toBe("A normal reason.");
    expect(srsDisplayReasons(reasons, 5_000)).toEqual(reasons);
  });
});
