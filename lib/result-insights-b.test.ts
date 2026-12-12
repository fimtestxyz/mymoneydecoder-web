import { describe, expect, it } from "vitest";
import {
  explorerInsights,
  explorerScenario,
  fireInsights,
  fireScenario,
  netWorthInsights,
  netWorthScenario,
  passiveInsights,
  passiveScenario,
} from "./result-insights-b";
import {
  freedomGap,
  freedomNumber as fireNumber,
  fundedPercent,
  portfolioAtAge,
  projectedFireAge,
  type FireInputs,
} from "./fire-calculator";
import { calculatePassiveIncome } from "./passive-income-calculator";
import { freedomNumber as explorerNumber } from "./freedom-number";
import { calculateNetWorth } from "./net-worth-calculator";

// Calculator defaults (config/*-assumptions.ts) as worked examples.
const FIRE: FireInputs = {
  currentAge: 40,
  targetFireAge: 50,
  investableAssets: 500_000,
  annualSpending: 120_000,
  annualInvestment: 36_000,
  expectedReturn: 0.06,
  inflation: 0.025,
  withdrawalRate: 0.04,
};
const PASSIVE = {
  investablePortfolio: 500_000,
  annualYield: 0.04,
  otherMonthlyPassiveIncome: 0,
  monthlyIncomeNeed: 5_000,
};
const NET_WORTH = {
  cashSavings: 80_000,
  cpf: 250_000,
  investments: 400_000,
  propertyValue: 1_200_000,
  otherAssets: 20_000,
  homeLoan: 600_000,
  otherLoans: 30_000,
  creditCardDebt: 10_000,
};

describe("fireInsights", () => {
  it("zero-delta scenario exactly equals the base engine result", () => {
    const s = fireScenario(FIRE, { extraMonthly: 0, spendCutMonthly: 0, extraYears: 0 });
    expect(s.number).toBe(fireNumber(FIRE.annualSpending, FIRE.withdrawalRate));
    expect(s.fireAge).toBe(projectedFireAge(FIRE, 100));
    expect(s.gap).toBe(freedomGap(FIRE));
    expect(s.funded).toBe(fundedPercent(FIRE));
    expect(s.measuredAtAge).toBe(FIRE.targetFireAge);
  });

  it("ranks equal-effort levers by gap closed; spending wins at defaults", () => {
    const i = fireInsights(FIRE);
    // S$500/mo less spending = S$6,000/yr ÷ 4% = S$150,000 off the number.
    const spend = i.levers.find((l) => l.id === "spend-less");
    expect(spend?.gapClosed).toBeCloseTo(150_000, 6);
    expect(i.topLever.id).toBe("spend-less");
    const sorted = [...i.levers].sort((a, b) => b.gapClosed - a.gapClosed);
    expect(i.levers).toEqual(sorted);
    // Invest-more lever equals the engine re-run with +S$6,000/yr.
    const invest = i.levers.find((l) => l.id === "invest-more");
    expect(invest?.gapClosed).toBeCloseTo(
      freedomGap(FIRE) - freedomGap({ ...FIRE, annualInvestment: 42_000 }),
      6,
    );
  });

  it("extraMonthlyToCloseGap actually closes the gap when re-run", () => {
    const i = fireInsights(FIRE);
    expect(i.gap).toBeGreaterThan(0);
    expect(i.extraMonthlyToCloseGap).not.toBeNull();
    const extra = i.extraMonthlyToCloseGap as number;
    const reached = portfolioAtAge(
      { ...FIRE, annualInvestment: FIRE.annualInvestment + extra * 12 },
      FIRE.targetFireAge,
    );
    expect(reached).toBeGreaterThanOrEqual(i.number);
    // One dollar a month less does not (within rounding of the ceil).
    const short = portfolioAtAge(
      { ...FIRE, annualInvestment: FIRE.annualInvestment + (extra - 2) * 12 },
      FIRE.targetFireAge,
    );
    expect(short).toBeLessThan(i.number);
  });

  it("spendCutMonthlyToCloseGap brings the number to the projected portfolio", () => {
    const i = fireInsights(FIRE);
    const cutAnnual = i.spendCutMonthlyToCloseGap * 12;
    expect(fireNumber(FIRE.annualSpending - cutAnnual, FIRE.withdrawalRate)).toBeCloseTo(
      i.portfolioAtTarget,
      4,
    );
  });

  it("already-covered inputs need no extra investing or spending cut", () => {
    const rich = { ...FIRE, investableAssets: 5_000_000 };
    const i = fireInsights(rich);
    expect(i.gap).toBeLessThanOrEqual(0);
    expect(i.extraMonthlyToCloseGap).toBe(0);
    expect(i.spendCutMonthlyToCloseGap).toBe(0);
  });

  it("what-if deltas move the scenario the way the engine does", () => {
    const s = fireScenario(FIRE, { extraMonthly: 500, spendCutMonthly: 500, extraYears: 2 });
    const modified = { ...FIRE, annualInvestment: 42_000, annualSpending: 114_000 };
    expect(s.number).toBe(fireNumber(114_000, 0.04));
    expect(s.fireAge).toBe(projectedFireAge(modified, 100));
    expect(s.gap).toBeCloseTo(s.number - portfolioAtAge(modified, 52), 6);
    expect(s.measuredAtAge).toBe(52);
  });
});

describe("passiveInsights", () => {
  it("zero-delta scenario exactly equals the base engine result", () => {
    expect(passiveScenario(PASSIVE, { extraPortfolio: 0, yieldDelta: 0, needCutMonthly: 0 })).toEqual(
      calculatePassiveIncome(PASSIVE),
    );
  });

  it("lever maths at defaults: S$500 need cut beats +S$50k portfolio", () => {
    const i = passiveInsights(PASSIVE);
    // Base: S$500k × 4% / 12 = S$1,667/mo = 33.3% of S$5,000.
    expect(i.result.coveragePercent).toBeCloseTo(1 / 3, 6);
    const add = i.levers.find((l) => l.id === "add-portfolio");
    expect(add?.monthlyEffect).toBeCloseTo((50_000 * 0.04) / 12, 6); // S$167/mo
    expect(add?.coverageGainPp).toBeCloseTo(3.333, 2);
    const cut = i.levers.find((l) => l.id === "cut-need");
    // 1667/4500 − 1667/5000 = 3.70pp.
    expect(cut?.coverageGainPp).toBeCloseTo(3.704, 2);
    expect(i.topLever?.id).toBe("add-other-income"); // +S$500/mo = +10pp
    expect(i.levers.find((l) => l.id === "raise-yield-assumption")?.isAssumption).toBe(true);
  });

  it("shortfall, need cut and yield-needed solve the engine equations", () => {
    const i = passiveInsights(PASSIVE);
    // Full coverage needs 5,000×12/4% = S$1.5m; shortfall S$1m.
    expect(i.portfolioShortfall).toBeCloseTo(1_000_000, 6);
    expect(i.needCutToCover).toBeCloseTo(5_000 - 5_000 / 3, 4);
    expect(i.yieldNeededToCover).toBeCloseTo(0.12, 6);
    // Re-running with the shortfall added fully covers the need.
    const covered = passiveScenario(PASSIVE, {
      extraPortfolio: i.portfolioShortfall as number,
      yieldDelta: 0,
      needCutMonthly: 0,
    });
    expect(covered.fullyCovered).toBe(true);
    // Re-running with the need cut fully covers it too.
    const cutCovered = passiveScenario(PASSIVE, {
      extraPortfolio: 0,
      yieldDelta: 0,
      needCutMonthly: i.needCutToCover,
    });
    expect(cutCovered.coveragePercent).toBeCloseTo(1, 6);
  });

  it("no monthly need means no top lever (nothing to cover)", () => {
    const i = passiveInsights({ ...PASSIVE, monthlyIncomeNeed: 0 });
    expect(i.topLever).toBeNull();
    expect(i.levers.every((l) => l.coverageGainPp === null)).toBe(true);
  });
});

describe("explorerInsights", () => {
  it("zero-delta scenario equals the base formula", () => {
    expect(explorerScenario(5_000, 0.04, 0, 0.04)).toBe(explorerNumber(5_000, 0.04));
  });

  it("per-S$100 and S$500-cut figures at the homepage example", () => {
    const i = explorerInsights(5_000, 0.04);
    expect(i.number).toBe(1_500_000);
    expect(i.perHundredMonthly).toBe(30_000); // 100×12 ÷ 4%
    expect(i.spendCut500Saving).toBe(150_000);
    expect(i.conservativeRate).toBeCloseTo(0.035, 9);
    expect(i.conservativeNumber).toBe(explorerNumber(5_000, 0.035));
    expect(i.conservativeExtra).toBe(i.conservativeNumber - 1_500_000);
  });
});

describe("netWorthInsights", () => {
  it("zero-delta scenario exactly equals the base engine result", () => {
    expect(
      netWorthScenario(NET_WORTH, {
        extraSavedMonthly: 0,
        debtPaydownFromCash: 0,
        propertyChangePct: 0,
      }),
    ).toEqual(calculateNetWorth(NET_WORTH));
  });

  it("concentration, locked share and liquid-after-card figures", () => {
    const i = netWorthInsights(NET_WORTH);
    expect(i.result.totalAssets).toBe(1_950_000);
    expect(i.result.netWorth).toBe(1_310_000);
    expect(i.largestAsset?.label).toBe("Property");
    expect(i.largestAsset?.sharePct).toBeCloseTo((1_200_000 / 1_950_000) * 100, 6);
    expect(i.lockedSharePct).toBeCloseTo((1_450_000 / 1_950_000) * 100, 6);
    expect(i.investableSharePct).toBeCloseTo((500_000 / 1_950_000) * 100, 6);
    expect(i.liquidAfterCardDebt).toBe(100_000 - 10_000);
    expect(i.nonMortgageDebt).toBe(40_000);
  });

  it("paying debt from cash leaves net worth unchanged but cuts liquid wealth", () => {
    const s = netWorthScenario(NET_WORTH, {
      extraSavedMonthly: 0,
      debtPaydownFromCash: 40_000,
      propertyChangePct: 0,
    });
    expect(s.netWorth).toBe(calculateNetWorth(NET_WORTH).netWorth);
    expect(s.liquidWealth).toBe(100_000 - 40_000);
    expect(s.totalLiabilities).toBe(600_000);
    expect(s.debtRatio as number).toBeLessThan(
      calculateNetWorth(NET_WORTH).debtRatio as number,
    );
  });

  it("paydown is capped at cash and at non-mortgage debt; saving adds 12×", () => {
    const s = netWorthScenario(NET_WORTH, {
      extraSavedMonthly: 1_000,
      debtPaydownFromCash: 999_999,
      propertyChangePct: -0.1,
    });
    expect(s.totalLiabilities).toBe(600_000); // mortgage untouched
    expect(s.investableWealth).toBe(500_000 - 40_000 + 12_000);
    expect(s.totalAssets).toBe(1_950_000 - 40_000 + 12_000 - 120_000);
  });

  it("empty balance sheet yields null shares, not NaN", () => {
    const zero = Object.fromEntries(
      Object.keys(NET_WORTH).map((k) => [k, 0]),
    ) as typeof NET_WORTH;
    const i = netWorthInsights(zero);
    expect(i.largestAsset).toBeNull();
    expect(i.lockedSharePct).toBeNull();
    expect(i.investableSharePct).toBeNull();
  });
});
