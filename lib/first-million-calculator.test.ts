import { describe, expect, it } from "vitest";
import {
  firstMillionOutcome,
  monthsToTarget,
} from "./first-million-calculator";

describe("firstMillionOutcome", () => {
  it("reproduces the article table: S$3,000/mo at illustrative 5% ≈ 17.5 years", () => {
    const r = firstMillionOutcome({
      age: 32,
      startingAmount: 0,
      monthlyInvesting: 3000,
      annualReturn: 0.05,
    });
    expect(r.years).not.toBeNull();
    expect(r.years!).toBeCloseTo(17.45, 1);
    expect(r.ageAtMillion!).toBeCloseTo(49.45, 1);
  });

  it("reproduces the corrected table row: S$4,000/mo at 5% ≈ 14.3 years", () => {
    const r = firstMillionOutcome({
      age: 32,
      startingAmount: 0,
      monthlyInvesting: 4000,
      annualReturn: 0.05,
    });
    expect(r.years!).toBeCloseTo(14.31, 1);
  });

  it("split: contributions + growth = S$1m, growth ≈ 37% at S$3,000/mo, 5%", () => {
    const r = firstMillionOutcome({
      age: 32,
      startingAmount: 0,
      monthlyInvesting: 3000,
      annualReturn: 0.05,
    });
    expect(r.contributions + r.growth).toBeCloseTo(1_000_000, 0);
    expect(r.growth / 1_000_000).toBeCloseTo(0.372, 2);
  });

  it("phase milestones: first S$100k is the slow part", () => {
    const r = firstMillionOutcome({
      age: 32,
      startingAmount: 0,
      monthlyInvesting: 3000,
      annualReturn: 0.05,
    });
    const [m100, m500, m1000] = r.milestones;
    expect(m100.years!).toBeCloseTo(2.61, 1);
    expect(m500.years!).toBeCloseTo(10.57, 1);
    expect(m1000.years!).toBeCloseTo(17.45, 1);
    // Last S$500k takes less time than the first S$500k.
    expect(m1000.years! - m500.years!).toBeLessThan(m500.years!);
  });

  it("top lever: +S$500/mo at S$3,000/mo, 5% arrives ≈1.7 years earlier", () => {
    const r = firstMillionOutcome({
      age: 32,
      startingAmount: 0,
      monthlyInvesting: 3000,
      annualReturn: 0.05,
    });
    expect(r.leverYearsEarlier!).toBeCloseTo(1.74, 1);
  });

  it("median-pay example: save 30% of S$5,250 (S$1,575/mo) at 5% ≈ 25.9 years", () => {
    const r = firstMillionOutcome({
      age: 30,
      startingAmount: 0,
      monthlyInvesting: 1575,
      annualReturn: 0.05,
    });
    expect(r.years!).toBeCloseTo(25.92, 1);
    expect(r.ageAtMillion!).toBeCloseTo(55.92, 1);
  });

  it("dual median-pay example: save 30% of S$10,500 (S$3,150/mo) at 5% ≈ 16.9 years", () => {
    const r = firstMillionOutcome({
      age: 30,
      startingAmount: 0,
      monthlyInvesting: 3150,
      annualReturn: 0.05,
    });
    expect(r.years!).toBeCloseTo(16.89, 1);
    expect(r.ageAtMillion!).toBeCloseTo(46.89, 1);
  });

  it("zero return is plain division", () => {
    expect(monthsToTarget(1_000_000, 0, 3000, 0)).toBeCloseTo(333.33, 1);
  });

  it("never arrives with no saving and no growth", () => {
    const r = firstMillionOutcome({
      age: 32,
      startingAmount: 20000,
      monthlyInvesting: 0,
      annualReturn: 0,
    });
    expect(r.years).toBeNull();
    expect(r.ageAtMillion).toBeNull();
    expect(r.leverYearsEarlier).toBeNull();
  });

  it("growth alone can arrive with no monthly saving", () => {
    const r = firstMillionOutcome({
      age: 32,
      startingAmount: 500000,
      monthlyInvesting: 0,
      annualReturn: 0.05,
    });
    expect(r.years!).toBeCloseTo(13.89, 1);
    expect(r.contributions).toBe(500000);
  });

  it("already there", () => {
    const r = firstMillionOutcome({
      age: 45,
      startingAmount: 1_200_000,
      monthlyInvesting: 0,
      annualReturn: 0.05,
    });
    expect(r.alreadyThere).toBe(true);
    expect(r.years).toBe(0);
  });

  it("starting amount shortens the path", () => {
    const fromZero = firstMillionOutcome({
      age: 32,
      startingAmount: 0,
      monthlyInvesting: 3000,
      annualReturn: 0.05,
    });
    const from100k = firstMillionOutcome({
      age: 32,
      startingAmount: 100000,
      monthlyInvesting: 3000,
      annualReturn: 0.05,
    });
    expect(from100k.years!).toBeCloseTo(14.85, 1);
    expect(from100k.years!).toBeLessThan(fromZero.years!);
  });

  it("no low monthly cap: S$50,000/mo arrives in about 1.6 years", () => {
    const r = firstMillionOutcome({
      age: 32,
      startingAmount: 0,
      monthlyInvesting: 50_000,
      annualReturn: 0.05,
    });
    expect(r.years!).toBeGreaterThan(1.5);
    expect(r.years!).toBeLessThan(1.7);
    expect(r.contributions + r.growth).toBeCloseTo(1_000_000, 0);
  });

  it("huge monthly: S$500,000/mo arrives in about 2 months, all finite", () => {
    const r = firstMillionOutcome({
      age: 32,
      startingAmount: 0,
      monthlyInvesting: 500_000,
      annualReturn: 0.05,
    });
    expect(r.years!).toBeGreaterThan(0.1);
    expect(r.years!).toBeLessThan(0.25);
    expect(Number.isFinite(r.contributions)).toBe(true);
    expect(Number.isFinite(r.growth)).toBe(true);
    expect(r.milestones.every((m) => m.years !== null && m.years >= 0)).toBe(
      true,
    );
    if (r.leverYearsEarlier !== null) {
      expect(Number.isFinite(r.leverYearsEarlier)).toBe(true);
      expect(r.leverYearsEarlier).toBeGreaterThanOrEqual(0);
    }
  });

  it("monthly above the S$1bn sanity cap clamps, never Infinity", () => {
    const r = firstMillionOutcome({
      age: 32,
      startingAmount: 0,
      monthlyInvesting: 2_000_000_000,
      annualReturn: 0.05,
    });
    expect(r.years).not.toBeNull();
    expect(Number.isFinite(r.years!)).toBe(true);
    expect(r.years!).toBeGreaterThan(0);
  });

  it("negative monthly is treated as zero", () => {
    const r = firstMillionOutcome({
      age: 32,
      startingAmount: 20000,
      monthlyInvesting: -5000,
      annualReturn: 0,
    });
    expect(r.years).toBeNull();
  });

  it("sanitises non-finite inputs", () => {
    const r = firstMillionOutcome({
      age: Number.NaN,
      startingAmount: Number.POSITIVE_INFINITY,
      monthlyInvesting: 3000,
      annualReturn: 0.05,
    });
    expect(Number.isFinite(r.contributions)).toBe(true);
    expect(r.years).not.toBeNull();
  });
});
