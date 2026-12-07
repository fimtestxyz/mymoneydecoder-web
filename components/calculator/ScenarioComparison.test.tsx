/**
 * ScenarioComparison — render test (WP3, spec 3.9).
 *
 * The comparison table shows the spec's four measures for Base Case,
 * Scenario A and Scenario B, the FI classification grid shows all
 * six rows, and the chart sits behind its expandable. The Base
 * column never moves when a scenario changes — the base inputs are
 * never overwritten. Rendered with react-dom/server so no browser is
 * needed.
 */
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import {
  calculateFreedomScoreV2,
  type FreedomScoreV2Inputs,
} from "@/lib/freedom-score-v2";
import {
  DEFAULT_SCENARIO_A,
  DEFAULT_SCENARIO_B,
  recomputeScenarioResult,
} from "@/lib/freedom-score-scenarios";
import ScenarioComparison from "./ScenarioComparison";

/** Engine Scenario C (affluent investor) — the same figures the
 *  calculator's ?demo=scenario-c loads. */
function scenarioCInputs(): FreedomScoreV2Inputs {
  return {
    currentAge: 50,
    targetFreedomAge: 55,
    longevityAge: 90,
    annualIncomeAfterTax: 300_000,
    annualCurrentExpenses: 200_000,
    annualRetirementExpenses: 150_000,
    annualEssentialExpenses: 120_000,
    cash: 200_000,
    savings: 300_000,
    fixedDeposits: 500_000,
    otherLiquidDeposits: null,
    sgStocks: 800_000,
    overseasStocks: 700_000,
    etfs: 600_000,
    reits: 200_000,
    bonds: 200_000,
    unitTrusts: null,
    otherMarketableSecurities: null,
    cpf: {
      oa: 200_000,
      sa: 120_000,
      ra: 0,
      ma: 80_000,
      lifeMonthlyPayout: null,
      lifeCommencementAge: null,
    },
    properties: [
      {
        type: "investment",
        marketValue: 1_200_000,
        mortgageOutstanding: 300_000,
        monthlyGrossRent: 5_000,
        monthlyOperatingExpenses: 1_500,
      },
    ],
    otherAssets: 50_000,
    otherLiabilities: 0,
    monthlyDebtPayments: 2_000,
    bankInterest: 20_000,
    bondInterest: null,
    sustainableDividends: 60_000,
    sustainableReitDistributions: 25_000,
    otherRecurringPassiveIncome: null,
    grossDistributions: 40_000,
    returnOfCapital: 15_000,
    withdrawalRate: 0.04,
    realReturnBeforeFreedom: 0.03,
    scenarioIncomes: { "complete-retirement": 0 },
    selectedScenario: "complete-retirement",
  };
}

function renderSection(
  overrides: Partial<Parameters<typeof ScenarioComparison>[0]> = {},
) {
  const baseInputs = scenarioCInputs();
  const baseResult = calculateFreedomScoreV2(baseInputs);
  const html = renderToString(
    <ScenarioComparison
      baseResult={baseResult}
      scenarioAResult={recomputeScenarioResult(
        baseInputs,
        DEFAULT_SCENARIO_A,
        baseResult,
      )}
      scenarioBResult={recomputeScenarioResult(
        baseInputs,
        DEFAULT_SCENARIO_B,
        baseResult,
      )}
      baseInputs={baseInputs}
      scenarioA={DEFAULT_SCENARIO_A}
      scenarioB={DEFAULT_SCENARIO_B}
      onScenarioAChange={() => {}}
      onScenarioBChange={() => {}}
      scenarioAClamped={false}
      scenarioBClamped={false}
      {...overrides}
    />,
  );
  return html;
}

describe("ScenarioComparison", () => {
  it("renders all four measures for all three columns with real data", () => {
    const html = renderSection();
    expect(html).toContain("Compare scenarios");
    expect(html).toContain("Base Case");
    expect(html).toContain("Scenario A");
    expect(html).toContain("Scenario B");
    // Projected Freedom Age. Scenario C's ±1pp scenarios all land
    // on the same year, so no range is shown — just the age.
    expect(html).toContain("Age 51");
    expect(html).not.toContain("at ±1pp real return");
    // Capital funding gap + Freedom Number.
    expect(html).toContain("S$250,000 to go");
    expect(html).toContain("Freedom Number S$3,750,000");
    // Passive income coverage.
    expect(html).toContain("98% of retirement spending");
    // Scenario assumptions in the column headers.
    expect(html).toContain("Retire 4 years earlier — at age 51");
    expect(html).toContain("S$500 more invested each month");
    // What-if framing, never a prediction or a score.
    expect(html).toContain("not predictions, not advice, and not a new score");
    expect(html).not.toContain("Your Freedom Score");
  });

  it("shows all six FI classifications and the change summary", () => {
    const html = renderSection();
    for (const label of [
      "Capital-based FI",
      "Passive Income FI",
      "Coast FI",
      "Partial FI",
      "Work-optional FI",
      "Financial Resilience",
    ]) {
      expect(html).toContain(label);
    }
    // Retiring 4 years earlier moves Coast FI: the coast age (53) is
    // past the new target (51).
    expect(html).toContain(
      "Scenario A moves Coast FI from Achieved to Not Yet Achieved.",
    );
    // Investing S$500 more a month moves nothing for this already
    // well-covered profile.
    expect(html).toContain("No classification changes.");
  });

  it("keeps the Base column identical when a scenario changes", () => {
    const before = renderSection();
    const baseInputs = scenarioCInputs();
    const baseResult = calculateFreedomScoreV2(baseInputs);
    const after = renderToString(
      <ScenarioComparison
        baseResult={baseResult}
        scenarioAResult={recomputeScenarioResult(
          baseInputs,
          { kind: "retirement-spending", direction: "down", amount: 12_000 },
          baseResult,
        )}
        scenarioBResult={recomputeScenarioResult(
          baseInputs,
          { kind: "real-return", direction: "up", amount: 1 },
          baseResult,
        )}
        baseInputs={baseInputs}
        scenarioA={{ kind: "retirement-spending", direction: "down", amount: 12_000 }}
        scenarioB={{ kind: "real-return", direction: "up", amount: 1 }}
        onScenarioAChange={() => {}}
        onScenarioBChange={() => {}}
        scenarioAClamped={false}
        scenarioBClamped={false}
      />,
    );
    // The Base column values are the same in both renders — only the
    // scenario columns and headers change.
    for (const baseValue of [
      "Age 51",
      "S$250,000 to go",
      "Freedom Number S$3,750,000",
      "98% of retirement spending",
    ]) {
      expect(before).toContain(baseValue);
      expect(after).toContain(baseValue);
    }
    // And the new scenario assumptions show up.
    expect(after).toContain("Spend S$12,000 a year less in retirement");
    expect(after).toContain("Real return 1pp higher");
  });

  it("says not calculable yet for a scenario that cannot be computed", () => {
    const html = renderSection({ scenarioAResult: null });
    expect(html).toContain("Not calculable yet");
    // The Base column is unaffected.
    expect(html).toContain("Age 51");
    expect(html).toContain("S$250,000 to go");
  });

  it("puts the chart behind its expandable and shows the footnotes", () => {
    const html = renderSection();
    expect(html).toContain("See the projections chart");
    expect(html).toContain('role="img"');
    expect(html).toContain(
      "These are educational observations about the figures",
    );
    expect(html).toContain(
      "To make a scenario your plan, change the figures in the step it comes from.",
    );
  });
});
