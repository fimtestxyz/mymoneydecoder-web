// @vitest-environment jsdom
/**
 * Group A results insights panel — interaction tests.
 * Sliders are native range inputs with labels; moving one live-updates
 * the headline stats through the existing engine, and reset restores
 * the exact base result.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

afterEach(cleanup);
import { calculateBasicFreedomCheck } from "@/lib/basic-freedom-check";
import { calculateFreedomScoreV2 } from "@/lib/freedom-score-v2";
import { calculateBlueprint } from "@/lib/blueprint-engine/engine";
import { baseInputs } from "@/lib/blueprint-engine/test-fixtures";
import {
  BasicResultInsightsA,
  BlueprintResultInsightsA,
  FullResultInsightsA,
} from "./ResultInsightsA";

const basicInput = {
  age: 40,
  monthlySavingsSurplus: 2000,
  investableAssets: 300_000,
  monthlyRetirementExpenses: 5000,
  withdrawalRate: 0.04,
  annualReturn: 0.05,
  inflation: 0.025,
};

describe("BasicResultInsightsA", () => {
  it("headlines the biggest controllable lever and ranks actions", () => {
    const result = calculateBasicFreedomCheck(basicInput);
    render(<BasicResultInsightsA input={basicInput} result={result} />);
    expect(
      screen.getByText(/Your biggest lever you control:/),
    ).toBeTruthy();
    expect(screen.getByText("Ranked next actions")).toBeTruthy();
    // Base stats at zero delta: the exact base Freedom Number.
    expect(screen.getByText("S$1,500,000")).toBeTruthy();
  });

  it("spending slider live-updates the Freedom Number; reset restores it", () => {
    const result = calculateBasicFreedomCheck(basicInput);
    render(<BasicResultInsightsA input={basicInput} result={result} />);
    const slider = screen.getByLabelText(
      "Spend less in retirement",
    ) as HTMLInputElement;
    expect(slider.type).toBe("range");
    fireEvent.change(slider, { target: { value: "500" } });
    // S$500/mo less at 4% → S$150,000 off the number.
    expect(screen.getByText("S$1,350,000")).toBeTruthy();
    fireEvent.click(screen.getByText("Reset to my result"));
    expect(screen.getByText("S$1,500,000")).toBeTruthy();
  });
});

describe("FullResultInsightsA", () => {
  it("renders lever, sliders and score-stays-base note", () => {
    const inputs = {
      currentAge: 45,
      targetFreedomAge: 60,
      longevityAge: 90,
      annualIncomeAfterTax: 180_000,
      monthlyInvestmentContribution: 3000,
      annualRetirementExpenses: 72_000,
      annualEssentialExpenses: 48_000,
      annualCurrentExpenses: 96_000,
      cash: 50_000,
      savings: 50_000,
      fixedDeposits: 0,
      otherLiquidDeposits: 0,
      sgStocks: 200_000,
      overseasStocks: 0,
      etfs: 200_000,
      reits: 0,
      bonds: 100_000,
      unitTrusts: 0,
      otherMarketableSecurities: 0,
      cpf: {
        oa: 100_000,
        sa: 80_000,
        ra: 0,
        ma: 40_000,
        lifeMonthlyPayout: null,
        lifeCommencementAge: null,
      },
      properties: [],
      otherAssets: 0,
      otherLiabilities: 0,
      monthlyDebtPayments: 0,
      bankInterest: 1000,
      bondInterest: 3000,
      sustainableDividends: 6000,
      sustainableReitDistributions: 0,
      otherRecurringPassiveIncome: 0,
      grossDistributions: null,
      returnOfCapital: null,
      withdrawalRate: 0.04 as const,
      realReturnBeforeFreedom: 0.03,
      scenarioIncomes: { "complete-retirement": 0 },
      selectedScenario: "complete-retirement" as const,
    };
    const result = calculateFreedomScoreV2(inputs);
    render(<FullResultInsightsA inputs={inputs} result={result} />);
    expect(screen.getByText(/Your biggest lever you control:/)).toBeTruthy();
    expect(
      screen.getByText(new RegExp(`Your Freedom Score stays ${result.score.total}`)),
    ).toBeTruthy();
    const slider = screen.getByLabelText(
      "Spend less in retirement",
    ) as HTMLInputElement;
    fireEvent.change(slider, { target: { value: "500" } });
    expect(screen.getByText("S$1,650,000")).toBeTruthy();
  });
});

describe("BlueprintResultInsightsA", () => {
  it("renders lever, sliders and ranked actions from the Accelerator", () => {
    const inputs = baseInputs();
    inputs.assumptions.returnBefore = 0.05;
    inputs.assumptions.returnDuring = 0.04;
    inputs.assumptions.inflation = 0.02;
    const outcome = calculateBlueprint(inputs);
    if (!outcome.ok) throw new Error("baseline failed");
    render(
      <BlueprintResultInsightsA inputs={inputs} result={outcome.result} />,
    );
    expect(screen.getByText(/Your biggest lever you control:/)).toBeTruthy();
    expect(screen.getByLabelText("Target freedom age")).toBeTruthy();
    const slider = screen.getByLabelText(
      "Spend less (desired spending)",
    ) as HTMLInputElement;
    fireEvent.change(slider, { target: { value: "500" } });
    expect(screen.getByText("S$1,350,000")).toBeTruthy();
    fireEvent.click(screen.getByText("Reset to my result"));
    expect(screen.getByText("S$1,500,000")).toBeTruthy();
  });
});
