import { describe, expect, it } from "vitest";
import {
  FREEDOM_NUMBER_EXAMPLE_MONTHLY_EXPENSES,
  FREEDOM_NUMBER_EXAMPLE_WITHDRAWAL_RATE,
  WITHDRAWAL_RATES,
  freedomNumber,
  formatSgd,
  formatWithdrawalRate,
} from "./freedom-number";

describe("freedomNumber", () => {
  it("computes monthly × 12 ÷ rate for the example defaults", () => {
    expect(
      freedomNumber(
        FREEDOM_NUMBER_EXAMPLE_MONTHLY_EXPENSES,
        FREEDOM_NUMBER_EXAMPLE_WITHDRAWAL_RATE,
      ),
    ).toBe(1_500_000);
  });

  it("computes the Freedom Number at every offered withdrawal rate", () => {
    expect(freedomNumber(5_000, 0.025)).toBe(2_400_000);
    expect(freedomNumber(5_000, 0.03)).toBe(2_000_000);
    expect(freedomNumber(5_000, 0.035)).toBe(1_714_286);
    expect(freedomNumber(5_000, 0.04)).toBe(1_500_000);
  });

  it("offers exactly the four spec rates, default 4%", () => {
    expect([...WITHDRAWAL_RATES]).toEqual([0.025, 0.03, 0.035, 0.04]);
    expect(FREEDOM_NUMBER_EXAMPLE_WITHDRAWAL_RATE).toBe(0.04);
  });

  it("scales with expenses and rounds to the nearest dollar", () => {
    expect(freedomNumber(2_000, 0.04)).toBe(600_000);
    expect(freedomNumber(15_000, 0.03)).toBe(6_000_000);
    expect(freedomNumber(0, 0.04)).toBe(0);
  });

  it("rejects invalid inputs instead of returning a misleading figure", () => {
    expect(() => freedomNumber(-1, 0.04)).toThrow();
    expect(() => freedomNumber(5_000, 0)).toThrow();
    expect(() => freedomNumber(5_000, -0.04)).toThrow();
    expect(() => freedomNumber(Number.NaN, 0.04)).toThrow();
  });
});

describe("formatting", () => {
  it("formats S$ with en-SG thousands separators", () => {
    expect(formatSgd(1_500_000)).toBe("S$1,500,000");
    expect(formatSgd(300_000)).toBe("S$300,000");
  });

  it("labels withdrawal rates as whole percents", () => {
    expect(formatWithdrawalRate(0.025)).toBe("2.5%");
    expect(formatWithdrawalRate(0.04)).toBe("4%");
  });
});
