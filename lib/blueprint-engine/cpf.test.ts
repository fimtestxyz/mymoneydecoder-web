/**
 * CPF tests: balances before 55 are NOT investable/eligible; from 55
 * they are counted; CPF LIFE annuitises the SA/RA balance at its
 * start age; CPF balances grow at the cpfGrowthRate assumption.
 *
 * Every expected value is computed BY HAND — the working is in the
 * comment above each assertion.
 */
import { describe, expect, it } from "vitest";
import { calculateBlueprint, incomeAtMonth, simulate } from "./engine";
import { cpfEligibleAmount, cpfLockedAmount, monthlyRate } from "./cpf";
import { baseInputs, makePerson } from "./test-fixtures";

function mustCalculate(inputs: ReturnType<typeof baseInputs>) {
  const outcome = calculateBlueprint(inputs);
  if (!outcome.ok) {
    throw new Error(`expected ok:true, got ${JSON.stringify(outcome.errors)}`);
  }
  return outcome.result;
}

function cpfOnlyInputs(age: number) {
  const inputs = baseInputs();
  // Person.cpf is the modelling source of truth for CPF balances;
  // the CPF-kind asset entries below carry the same figures into
  // total assets / net worth. The questionnaire writes both from
  // the same input (see METHODOLOGY.md §3/§7).
  inputs.persons = [
    makePerson({
      age,
      targetFreedomAge: 65,
      longevityAge: 90,
      employmentIncomeMonthly: 0,
      cpf: { oa: 100000, saRa: 60000, lifeEstimateMonthly: 0, lifeStartAge: 65 },
    }),
  ];
  inputs.assets = [
    { id: "oa", owner: "p1", kind: "cpf-oa", value: 100000, liquidity: "locked" },
    { id: "sa", owner: "p1", kind: "cpf-sa-ra", value: 60000, liquidity: "locked" },
  ];
  inputs.liabilities = [];
  inputs.expenses = [
    { id: "living", owner: "shared", kind: "living", monthlyEssential: 1000, monthlyDesired: 1000 },
  ];
  return inputs;
}

describe("cpfEligibleAmount / cpfLockedAmount", () => {
  it("is zero before 55 and full OA+SA from 55", () => {
    const cpf = { oa: 100000, saRa: 60000, lifeEstimateMonthly: 0, lifeStartAge: 65 };
    expect(cpfEligibleAmount(cpf, 50)).toBe(0);
    expect(cpfEligibleAmount(cpf, 54)).toBe(0);
    expect(cpfEligibleAmount(cpf, 55)).toBe(160000);
    expect(cpfEligibleAmount(cpf, 70)).toBe(160000);
    expect(cpfLockedAmount(cpf, 50)).toBe(160000);
    expect(cpfLockedAmount(cpf, 55)).toBe(0);
  });

  it("counts OA only once CPF LIFE has started", () => {
    const cpf = { oa: 100000, saRa: 60000, lifeEstimateMonthly: 1000, lifeStartAge: 65 };
    expect(cpfEligibleAmount(cpf, 64)).toBe(160000);
    expect(cpfEligibleAmount(cpf, 65)).toBe(100000);
  });
});

describe("CPF before/after 55 in the engine", () => {
  // Working: desired spending 1,000/mo => FI target = 1,000x12/0.04
  // = 300,000. At age 50 the 160,000 of CPF is locked, so
  // investable = 0, retirement-accessible = 0, FI progress = 0.
  it("CPF before 55 is not counted as investable or eligible", () => {
    const r = mustCalculate(cpfOnlyInputs(50));
    expect(r.investableAssets).toBe(0);
    expect(r.retirementAccessibleAssets).toBe(0);
    expect(r.cpfEligibleNow).toBe(0);
    expect(r.fiProgressDesired).toBe(0);
    expect(r.totalAssets).toBe(160000);
    expect(r.netWorth).toBe(160000);
  });

  // Working: same inputs at age 56 — CPF is eligible, so
  // retirement-accessible = 160,000 and FI progress =
  // 160,000/300,000 = 0.5333. Investable still excludes CPF.
  it("CPF after 55 is counted as eligible (but not as investable)", () => {
    const r = mustCalculate(cpfOnlyInputs(56));
    expect(r.investableAssets).toBe(0);
    expect(r.retirementAccessibleAssets).toBe(160000);
    expect(r.cpfEligibleNow).toBe(160000);
    expect(r.fiProgressDesired).toBeCloseTo(160000 / 300000, 10);
  });
});

describe("CPF growth at the cpfGrowthRate assumption", () => {
  // Working: OA 100,000 at age 50, cpfGrowthRate 3% annual.
  // Monthly compounding at (1.03)^(1/12)-1 reproduces the annual
  // factor over whole years: after 72 months (age 56) the balance
  // is 100,000 x 1.03^6. 1.03^3 = 1.092727; squared = 1.194052...
  // => 119,405.23. The projection point at age 56 is the end of
  // month 71 (72 growth applications), when the person is 55.92
  // and the CPF is eligible.
  it("grows CPF balances monthly at the stated rate", () => {
    const inputs = cpfOnlyInputs(50);
    inputs.persons[0].cpf = { oa: 100000, saRa: 0, lifeEstimateMonthly: 0, lifeStartAge: 65 };
    inputs.assets = [
      { id: "oa", owner: "p1", kind: "cpf-oa", value: 100000, liquidity: "locked" },
    ];
    inputs.assumptions.cpfGrowthRate = 0.03;
    inputs.expenses = [
      { id: "living", owner: "shared", kind: "living", monthlyEssential: 0, monthlyDesired: 0 },
    ];
    const r = mustCalculate(inputs);
    const at56 = r.projection.find((p) => p.age === 56);
    expect(at56?.eligibleAssets).toBeCloseTo(119405.23, 0);
    // Sanity: the monthly rate helper reproduces the annual factor.
    expect(Math.pow(1 + monthlyRate(0.03), 12)).toBeCloseTo(1.03, 10);
  });
});

describe("CPF LIFE annuitisation", () => {
  // Working: age 64, OA 100,000, SA 80,000, CPF LIFE 1,000/mo from
  // 65, all other rates 0, no income/expenses. Static result at 64:
  // eligible = 180,000. In the simulation, month 11 (age 64.92)
  // still shows 180,000; month 12 (age 65.0) the SA balance is
  // annuitised, so eligible = OA only = 100,000, and CPF LIFE
  // income of 1,000/mo starts.
  it("removes the SA/RA balance at the CPF LIFE start age and starts the payout", () => {
    const inputs = baseInputs();
    inputs.persons = [
      makePerson({
        age: 64,
        targetFreedomAge: 65,
        longevityAge: 90,
        employmentIncomeMonthly: 0,
        cpf: { oa: 100000, saRa: 80000, lifeEstimateMonthly: 1000, lifeStartAge: 65 },
      }),
    ];
    inputs.assets = [
      { id: "oa", owner: "p1", kind: "cpf-oa", value: 100000, liquidity: "locked" },
      { id: "sa", owner: "p1", kind: "cpf-sa-ra", value: 80000, liquidity: "locked" },
    ];
    inputs.liabilities = [];
    inputs.expenses = [
      { id: "living", owner: "shared", kind: "living", monthlyEssential: 0, monthlyDesired: 0 },
    ];
    const r = mustCalculate(inputs);
    expect(r.retirementAccessibleAssets).toBe(180000);

    const sim = simulate(inputs, [12]);
    expect(sim.eligibleByMonth[11]).toBe(180000);
    // Working: month 12 is the first retired month, so the 1,000
    // CPF LIFE payout is income against 0 expenses — a 1,000
    // surplus that is added to the portfolio. Eligible assets are
    // therefore OA 100,000 + portfolio 1,000 = 101,000, with the
    // SA/RA balance (80,000) gone.
    expect(sim.eligibleByMonth[12]).toBe(101000);
    expect(incomeAtMonth(inputs, 11, [12])).toBe(0);
    expect(incomeAtMonth(inputs, 12, [12])).toBe(1000);
  });
});

describe("CPF does not fund freedom before 55", () => {
  // Working: age 40, CPF OA+SA = 1,500,000 (the full desired FI
  // target), no other assets, no income, expenses 5,000/mo. The
  // CPF is locked until 55, so the plan cannot retire before then
  // on eligible assets alone — and with no income it cannot fund
  // any decumulation before 55 either. Freedom must therefore be
  // at or after month 180 (age 55).
  it("cannot retire on locked CPF", () => {
    const inputs = baseInputs();
    inputs.assets = [
      { id: "oa", owner: "p1", kind: "cpf-oa", value: 900000, liquidity: "locked" },
      { id: "sa", owner: "p1", kind: "cpf-sa-ra", value: 600000, liquidity: "locked" },
    ];
    inputs.liabilities = [];
    inputs.persons[0].cpf = { oa: 900000, saRa: 600000, lifeEstimateMonthly: 0, lifeStartAge: 65 };
    inputs.persons[0].employmentIncomeMonthly = 0;
    const r = mustCalculate(inputs);
    expect(r.freedomMonthsFromAsOf).not.toBeNull();
    expect(r.freedomMonthsFromAsOf as number).toBeGreaterThanOrEqual(180);
  });
});
