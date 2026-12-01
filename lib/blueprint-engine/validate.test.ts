/**
 * Validation tests: invalid inputs return a list of validation
 * errors (with field paths) instead of being silently clamped.
 * Sanitisation is limited to rounding ages.
 */
import { describe, expect, it } from "vitest";
import { calculateBlueprint, sanitizeBlueprintInputs } from "./engine";
import { validateBlueprintInputs } from "./validate";
import { baseInputs } from "./test-fixtures";

describe("validateBlueprintInputs", () => {
  it("accepts the valid Case A baseline with no errors", () => {
    expect(validateBlueprintInputs(baseInputs())).toEqual([]);
  });

  it("flags a target freedom age before the current age", () => {
    const inputs = baseInputs();
    inputs.persons[0].targetFreedomAge = 35;
    const outcome = calculateBlueprint(inputs);
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) {
      expect(outcome.errors.some((e) => e.path.includes("targetFreedomAge"))).toBe(true);
    }
  });

  it("flags longevity at or before the current age", () => {
    const inputs = baseInputs();
    inputs.persons[0].longevityAge = 40;
    const outcome = calculateBlueprint(inputs);
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) {
      expect(outcome.errors.some((e) => e.path.includes("longevityAge"))).toBe(true);
    }
  });

  it("flags negative amounts instead of clamping them", () => {
    const inputs = baseInputs();
    inputs.assets[0].value = -5000;
    const errors = validateBlueprintInputs(inputs);
    expect(errors.some((e) => e.path === "assets[0].value")).toBe(true);
  });

  it("flags a withdrawal rate of zero and one above the range", () => {
    const zero = baseInputs();
    zero.assumptions.withdrawalRate = 0;
    expect(
      validateBlueprintInputs(zero).some((e) =>
        e.path.includes("withdrawalRate"),
      ),
    ).toBe(true);
    const high = baseInputs();
    high.assumptions.withdrawalRate = 0.5;
    expect(
      validateBlueprintInputs(high).some((e) =>
        e.path.includes("withdrawalRate"),
      ),
    ).toBe(true);
  });

  it("flags desired spending below essential spending", () => {
    const inputs = baseInputs();
    inputs.expenses[0].monthlyDesired = 2000; // essential is 3,000
    const errors = validateBlueprintInputs(inputs);
    expect(errors.some((e) => e.path === "expenses[0]")).toBe(true);
  });

  it("flags a CPF LIFE start age other than 65/70 when an estimate is given", () => {
    const inputs = baseInputs();
    inputs.persons[0].cpf = {
      oa: 0,
      saRa: 0,
      lifeEstimateMonthly: 1000,
      lifeStartAge: 66,
    };
    const errors = validateBlueprintInputs(inputs);
    expect(errors.some((e) => e.path.includes("lifeStartAge"))).toBe(true);
  });

  it("flags an income line owned by nobody", () => {
    const inputs = baseInputs();
    inputs.income = [
      { id: "x", owner: "ghost", kind: "dividends", monthlyAmount: 100, reliability: "actual" },
    ];
    const errors = validateBlueprintInputs(inputs);
    expect(errors.some((e) => e.path === "income[0].owner")).toBe(true);
  });

  it("flags duplicate person ids and more than two people", () => {
    const inputs = baseInputs();
    inputs.persons = [
      { ...inputs.persons[0] },
      { ...inputs.persons[0] },
      { ...inputs.persons[0], id: "p3" },
    ];
    const errors = validateBlueprintInputs(inputs);
    expect(errors.some((e) => e.message.includes("Duplicate"))).toBe(true);
    expect(errors.some((e) => e.message.includes("At most two"))).toBe(true);
  });

  it("returns every error at once, not just the first", () => {
    const inputs = baseInputs();
    inputs.persons[0].targetFreedomAge = 30;
    inputs.assets[0].value = -1;
    inputs.assumptions.withdrawalRate = 0;
    const errors = validateBlueprintInputs(inputs);
    expect(errors.length).toBeGreaterThanOrEqual(3);
  });

  it("flags an asOf month outside 1-12", () => {
    const inputs = baseInputs();
    inputs.asOf = { year: 2026, month: 13 };
    expect(
      validateBlueprintInputs(inputs).some((e) => e.path === "asOf.month"),
    ).toBe(true);
  });
});

describe("sanitizeBlueprintInputs", () => {
  // Rounding ages is the one safe sanitisation: 40.6 -> 41.
  it("rounds fractional ages to whole years", () => {
    const inputs = baseInputs();
    inputs.persons[0].age = 40.6;
    const sanitised = sanitizeBlueprintInputs(inputs);
    expect(sanitised.persons[0].age).toBe(41);
  });

  it("does not silently fix a negative amount", () => {
    const inputs = baseInputs();
    inputs.assets[0].value = -5000;
    const sanitised = sanitizeBlueprintInputs(inputs);
    expect(sanitised.assets[0].value).toBe(-5000);
  });
});
