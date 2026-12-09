import { describe, expect, it } from "vitest";
import {
  allocationDollars,
  barSegmentWidth,
  overallocatedDollars,
  parsePercentageText,
  unallocatedDollars,
} from "./cash-allocation-calculator";

const DEFAULTS = {
  savings: 20,
  "fixed-deposits": 30,
  "tbills-ssbs": 20,
  "cash-management": 20,
  "long-term-investments": 10,
} as const;

describe("parsePercentageText", () => {
  it("treats empty/partial text as editing, not zero (the clear-field bug)", () => {
    // Number("") === 0 used to zero the category on clear.
    expect(parsePercentageText("")).toBeNull();
    expect(parsePercentageText("  ")).toBeNull();
    expect(parsePercentageText("-")).toBeNull();
    expect(parsePercentageText(".")).toBeNull();
    expect(parsePercentageText("abc")).toBeNull();
  });

  it("commits real numbers, rounded and clamped to 0–100", () => {
    expect(parsePercentageText("0")).toBe(0);
    expect(parsePercentageText("25")).toBe(25);
    expect(parsePercentageText("25.6")).toBe(26);
    expect(parsePercentageText("150")).toBe(100);
    expect(parsePercentageText("-5")).toBe(0);
  });
});

describe("allocationDollars", () => {
  it("splits S$500,000 by the defaults exactly", () => {
    const result = allocationDollars(500_000, { ...DEFAULTS });
    expect(result.ok).toBe(true);
    expect(result.isComplete).toBe(true);
    expect(result.amounts).toEqual({
      savings: 100_000,
      "fixed-deposits": 150_000,
      "tbills-ssbs": 100_000,
      "cash-management": 100_000,
      "long-term-investments": 50_000,
    });
  });

  it("keeps the gap unallocated under 100%", () => {
    const result = allocationDollars(500_000, { ...DEFAULTS, savings: 10 });
    expect(result.percentageTotal).toBe(90);
    expect(unallocatedDollars(result)).toBe(50_000);
    expect(overallocatedDollars(result)).toBe(0);
    const sum = Object.values(result.amounts).reduce((a, b) => a + b, 0);
    expect(sum).toBe(450_000);
  });

  it("reports over-allocation in dollars over 100%", () => {
    const result = allocationDollars(500_000, { ...DEFAULTS, savings: 40 });
    expect(result.percentageTotal).toBe(120);
    expect(overallocatedDollars(result)).toBe(100_000);
    expect(unallocatedDollars(result)).toBe(0);
  });

  it("whole dollars always sum to the allocated portion", () => {
    const result = allocationDollars(333_333, { ...DEFAULTS });
    const sum = Object.values(result.amounts).reduce((a, b) => a + b, 0);
    expect(sum).toBe(333_333);
  });
});

describe("barSegmentWidth", () => {
  it("uses raw percentages at or under 100%", () => {
    expect(barSegmentWidth(30, 100)).toBe(30);
    expect(barSegmentWidth(30, 90)).toBe(30);
    expect(barSegmentWidth(0, 90)).toBe(0);
  });

  it("normalises proportions over 100% so the bar stays truthful", () => {
    expect(barSegmentWidth(60, 120)).toBe(50);
    expect(barSegmentWidth(30, 120)).toBe(25);
    const total = [60, 30, 30].reduce(
      (sum, p) => sum + barSegmentWidth(p, 120),
      0,
    );
    expect(total).toBe(100);
  });
});
