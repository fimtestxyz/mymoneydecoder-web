/**
 * Freedom Accelerator tests (PRD §4G): each of the five levers moves
 * its scenario in the expected direction, with no fixed lever sizes
 * — every amount is supplied by the caller.
 *
 * Expected values are computed BY HAND from the Case A baseline
 * (see engine.test.ts): freedom month 290, FI target 1,500,000,
 * projected assets at target age 1,300,000.
 */
import { describe, expect, it } from "vitest";
import {
  runAccelerator,
  leverSaveMore,
  leverSpendLess,
  leverRetireLater,
  leverReturnRate,
  leverExtraIncome,
} from "./accelerator";
import { METHODOLOGY_VERSION } from "./methodology";
import { baseInputs } from "./test-fixtures";

function mustRun(inputs: ReturnType<typeof baseInputs>) {
  const outcome = runAccelerator(inputs, [
    leverSaveMore(1000),
    leverSpendLess(500),
    leverRetireLater(5),
    leverReturnRate(0.05),
    leverExtraIncome(1000),
  ]);
  if (!outcome.ok) {
    throw new Error(`expected ok:true, got ${JSON.stringify(outcome.errors)}`);
  }
  return outcome;
}

describe("accelerator levers move in the expected direction", () => {
  // Baseline (Case A): FI target 1,500,000; projected assets at
  // target age 1,300,000; freedom month 290.
  it("baseline matches the hand-computed Case A figures", () => {
    const { baseline } = mustRun(baseInputs());
    expect(baseline.fiTargetDesired).toBe(1500000);
    expect(baseline.projectedAssetsAtTargetAge).toBe(1300000);
    expect(baseline.freedomMonthsFromAsOf).toBe(290);
    expect(baseline.freedomDateLabel).toBe("2051-02");
    expect(baseline.methodologyVersion).toBe(METHODOLOGY_VERSION);
  });

  // Working (save +S$1,000/mo): contributions become 5,000/mo for
  // months 0-199 and 6,000/mo after the mortgage is gone, so
  // assets(C) = 100,000 + 6,000C for C > 200. Feasibility needs
  // 100,000 + 6,000C >= 5,000 x (600 - C) => C >= 263.64.
  // C = 263: assets 1,678,000 < need 1,685,000. C = 264: assets
  // 1,684,000 >= need 1,680,000. Freedom moves 290 -> 264.
  it("save-more brings freedom forward (290 -> 264)", () => {
    const { scenarios } = mustRun(baseInputs());
    const saveMore = scenarios.find((s) => s.id === "save-more");
    expect(saveMore?.freedomMonthsFromAsOf).toBe(264);
    expect(saveMore?.fiTargetDesired).toBe(1500000);
  });

  // Working (spend -S$500/mo): desired spending 4,500 => FI target
  // = 4,500 x 12 / 0.04 = 1,350,000 (down from 1,500,000).
  // Contributions become 4,500/mo then 5,500/mo, so projected
  // assets at target age = 300,000 + 4,500x200 + 5,500x40
  // = 1,420,000 (up from 1,300,000). Freedom moves earlier.
  it("spend-less lowers the FI target and raises projected assets", () => {
    const { baseline, scenarios } = mustRun(baseInputs());
    const spendLess = scenarios.find((s) => s.id === "spend-less");
    expect(spendLess?.fiTargetDesired).toBe(1350000);
    expect(spendLess?.projectedAssetsAtTargetAge).toBe(1420000);
    expect(spendLess?.projectedAssetsAtTargetAge).toBeGreaterThan(
      baseline.projectedAssetsAtTargetAge,
    );
    expect(spendLess?.freedomMonthsFromAsOf as number).toBeLessThan(290);
  });

  // Working (retire 5 years later): target age 65 (month 300).
  // Projected assets at the new target age = 300,000 + 4,000x200
  // + 5,000x100 = 1,600,000 (up from 1,300,000).
  // The freedom date is the EARLIEST feasible date (month 290),
  // which does not depend on the planned target age — so it stays
  // 290. Retiring later raises the assets at the planned date; it
  // cannot make the earliest feasible date later.
  it("retire-later raises projected assets at the target age; freedom date unchanged", () => {
    const { scenarios } = mustRun(baseInputs());
    const retireLater = scenarios.find((s) => s.id === "retire-later");
    expect(retireLater?.projectedAssetsAtTargetAge).toBe(1600000);
    expect(retireLater?.freedomMonthsFromAsOf).toBe(290);
  });

  // A 5% return (vs 0% baseline) grows the portfolio, so projected
  // assets at the target age rise and freedom moves earlier.
  // Exact figures need compounding, so direction is asserted.
  it("higher return raises projected assets and brings freedom forward", () => {
    const { baseline, scenarios } = mustRun(baseInputs());
    const higher = scenarios.find((s) => s.id === "return-rate");
    expect(higher?.projectedAssetsAtTargetAge).toBeGreaterThan(
      baseline.projectedAssetsAtTargetAge,
    );
    expect(higher?.freedomMonthsFromAsOf as number).toBeLessThan(290);
  });

  // Working (extra +S$1,000/mo passive income): contributions
  // become 5,000/mo then 6,000/mo, so assets(C) = 100,000 + 6,000C
  // for C > 200 — and the extra income also keeps flowing in
  // retirement, so withdrawals are 4,000/mo, not 5,000/mo.
  // Feasibility: 100,000 + 6,000C >= 4,000 x (600 - C)
  // => 10,000C >= 2,300,000 => C >= 230.
  // C = 229: assets 1,474,000 < need 1,484,000. C = 230: assets
  // 1,480,000 = need 1,480,000. Freedom moves 290 -> 230.
  it("extra income brings freedom forward (290 -> 230)", () => {
    const { scenarios } = mustRun(baseInputs());
    const extra = scenarios.find((s) => s.id === "extra-income");
    expect(extra?.freedomMonthsFromAsOf).toBe(230);
  });

  // Lever sizes are caller-supplied: doubling the save-more amount
  // moves freedom further forward than the S$1,000 version.
  it("lever sizes are caller-supplied, not fixed constants", () => {
    const outcome = runAccelerator(baseInputs(), [
      leverSaveMore(1000),
      leverSaveMore(2000),
    ]);
    if (!outcome.ok) throw new Error(JSON.stringify(outcome.errors));
    const [small, large] = outcome.scenarios;
    expect(large.freedomMonthsFromAsOf as number).toBeLessThan(
      small.freedomMonthsFromAsOf as number,
    );
  });

  it("every scenario carries the methodology version", () => {
    const { baseline, scenarios } = mustRun(baseInputs());
    expect(baseline.methodologyVersion).toBe("1.0.0");
    for (const s of scenarios) {
      expect(s.methodologyVersion).toBe("1.0.0");
    }
  });

  it("returns validation errors for invalid base inputs", () => {
    const inputs = baseInputs();
    inputs.assumptions.withdrawalRate = 0;
    const outcome = runAccelerator(inputs, [leverSaveMore(1000)]);
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) {
      expect(outcome.errors.length).toBeGreaterThan(0);
    }
  });
});

describe("spend-less lever limits", () => {
  // Working: discretionary spending is only 5,000 - 3,000 = 2,000/mo.
  // A requested 5,000/mo cut can only apply 2,000, so desired
  // spending falls to the essential 3,000 and the FI target becomes
  // 3,000 x 12 / 0.04 = 900,000 (not zero or negative).
  it("never cuts desired spending below essential", () => {
    const outcome = runAccelerator(baseInputs(), [leverSpendLess(5000)]);
    if (!outcome.ok) throw new Error(JSON.stringify(outcome.errors));
    expect(outcome.scenarios[0].fiTargetDesired).toBe(900000);
  });
});
