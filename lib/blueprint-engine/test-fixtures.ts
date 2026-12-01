/**
 * Shared test fixtures. Every expected value in the test files is
 * computed INDEPENDENTLY (by hand — the working is shown in a comment
 * above each assertion), never by running the engine.
 */
import type { BlueprintInputs, Person } from "./types";

export function makePerson(overrides: Partial<Person> = {}): Person {
  return {
    id: "p1",
    age: 40,
    targetFreedomAge: 60,
    longevityAge: 90,
    employmentIncomeMonthly: 10000,
    businessIncomeMonthly: 0,
    cpf: { oa: 0, saRa: 0, lifeEstimateMonthly: 0, lifeStartAge: 65 },
    retirement: { mode: "full", partTimeIncomeMonthly: 0 },
    ...overrides,
  };
}

/**
 * Case A baseline (used across files):
 * - p1, 40, target 60, longevity 90, employment S$10,000/mo.
 * - Assets: cash 100,000; stocks/ETFs 200,000; primary residence
 *   500,000; investment property 300,000 (all owned by p1).
 * - Liability: mortgage 200,000 at 0%, S$1,000/mo, 240 months left.
 * - Expenses: one shared line, essential 3,000 / desired 5,000.
 * - All rates 0, withdrawal rate 4%.
 */
export function baseInputs(): BlueprintInputs {
  return {
    asOf: { year: 2026, month: 12 },
    persons: [makePerson()],
    assets: [
      { id: "cash", owner: "p1", kind: "cash", value: 100000, liquidity: "liquid" },
      { id: "stocks", owner: "p1", kind: "stocks-etfs", value: 200000, liquidity: "liquid" },
      { id: "home", owner: "p1", kind: "primary-residence", value: 500000, liquidity: "illiquid" },
      { id: "inv-prop", owner: "p1", kind: "investment-property", value: 300000, liquidity: "illiquid" },
    ],
    liabilities: [
      {
        id: "mortgage",
        owner: "p1",
        kind: "mortgage",
        balance: 200000,
        annualRate: 0,
        monthlyRepayment: 1000,
        remainingMonths: 240,
      },
    ],
    income: [],
    expenses: [
      {
        id: "living",
        owner: "shared",
        kind: "living",
        monthlyEssential: 3000,
        monthlyDesired: 5000,
      },
    ],
    savings: {
      monthlySavings: 0,
      monthlyInvestment: 0,
      lumpSums: [],
      futureIncomeChanges: [],
    },
    assumptions: {
      inflation: 0,
      returnBefore: 0,
      returnDuring: 0,
      withdrawalRate: 0.04,
      cpfGrowthRate: 0,
      propertyProceeds: [],
    },
  };
}

/** Deep-clone inputs so each test can patch its own copy. */
export function cloneInputs(inputs: BlueprintInputs): BlueprintInputs {
  return JSON.parse(JSON.stringify(inputs)) as BlueprintInputs;
}
