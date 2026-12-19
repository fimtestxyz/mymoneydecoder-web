import { describe, expect, it } from "vitest";
import { computePaycheque, PAYCHEQUE_DEFAULTS } from "./paycheque-builder";

describe("Paycheque Builder", () => {
  it("defaults reproduce the article exactly", () => {
    const r = computePaycheque(PAYCHEQUE_DEFAULTS);
    expect(r.gap).toBe(4440);
    expect(r.portfolioNeeded).toBe(1_332_000);
    expect(r.noFloorNeeded).toBe(2_400_000);
    expect(Math.round(r.fundsPerMonth)).toBe(3667);
    expect(Math.round(r.guardrailCut)).toBe(773);
    expect(r.guardrailCutPctOfSpending).toBeCloseTo(9.7, 1);
    expect(r.lumpToClose).toBe(232_000);
    expect(r.topLever.label).toBe("Trim spending 10%");
    expect(r.sanityWarning).toBe(false);
  });

  it("floor covering spending gives zero gap and zero needed", () => {
    const r = computePaycheque({ spending: 5000, floor: 6000, portfolio: 0, rate: 0.04 });
    expect(r.gap).toBe(0);
    expect(r.portfolioNeeded).toBe(0);
    expect(r.guardrailCut).toBe(0);
  });

  it("zero portfolio makes guardrail the full gap", () => {
    const r = computePaycheque({ spending: 8000, floor: 3560, portfolio: 0, rate: 0.04 });
    expect(r.fundsPerMonth).toBe(0);
    expect(r.guardrailCut).toBe(4440);
  });

  it("zero spending does not divide by zero", () => {
    const r = computePaycheque({ spending: 0, floor: 0, portfolio: 100000, rate: 0.04 });
    expect(r.guardrailCutPctOfSpending).toBe(0);
    expect(Number.isFinite(r.diff)).toBe(true);
  });

  it("negative/NaN inputs treated as zero, never NaN out", () => {
    const r = computePaycheque({ spending: NaN, floor: -5, portfolio: Infinity, rate: 0.04 });
    expect(r.gap).toBe(0);
    expect(Number.isFinite(r.portfolioNeeded)).toBe(true);
  });

  it("above S$1bn warns but still computes as entered (no silent cap)", () => {
    const r = computePaycheque({ spending: 2_000_000_000, floor: 0, portfolio: 0, rate: 0.04 });
    expect(r.sanityWarning).toBe(true);
    expect(r.gap).toBe(2_000_000_000);
  });

  it("sensitivity is fixed-order scale only", () => {
    const r = computePaycheque(PAYCHEQUE_DEFAULTS);
    expect(r.sensitivity.map((s) => s.rate)).toEqual([0.03, 0.035, 0.04, 0.045]);
    expect(r.sensitivity[2].portfolioNeeded).toBe(1_332_000);
  });
});
