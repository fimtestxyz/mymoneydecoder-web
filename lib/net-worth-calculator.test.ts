import { describe, expect, it } from "vitest";
import {
  calculateNetWorth,
  debtRatio,
  investableWealth,
  liquidWealth,
  netWorth,
  sanitizeNetWorthInputs,
  totalAssets,
  totalLiabilities,
  type NetWorthInputs,
} from "./net-worth-calculator";

/**
 * Audit sample inputs (audit §4, hand-verified): assets S$1.9m,
 * liabilities S$400k — net worth S$1.5m, investable S$450k,
 * liquid S$50k, debt ratio 21.05%.
 *
 * Working: cash S$50,000 + CPF S$450,000 + investments S$400,000
 * + property S$1,000,000 + other S$0 = S$1,900,000 assets;
 * home loan S$350,000 + other loans S$40,000 + credit cards
 * S$10,000 = S$400,000 liabilities.
 */
function inputs(overrides: Partial<NetWorthInputs> = {}): NetWorthInputs {
  return {
    cashSavings: 50_000,
    cpf: 450_000,
    investments: 400_000,
    propertyValue: 1_000_000,
    otherAssets: 0,
    homeLoan: 350_000,
    otherLoans: 40_000,
    creditCardDebt: 10_000,
    ...overrides,
  };
}

describe("totals", () => {
  it("adds every asset and every liability for the audit sample", () => {
    expect(totalAssets(inputs())).toBe(1_900_000);
    expect(totalLiabilities(inputs())).toBe(400_000);
    expect(netWorth(inputs())).toBe(1_500_000);
  });

  it("lets net worth go negative — that is a valid result", () => {
    // Liabilities 2,000,000 + 40,000 + 10,000 = S$2,050,000
    // against S$1,900,000 of assets: net worth −S$150,000.
    expect(netWorth(inputs({ homeLoan: 2_000_000 }))).toBe(-150_000);
  });
});

describe("investable and liquid wealth (new-engine definitions)", () => {
  it("excludes property and CPF from investable wealth", () => {
    // Cash 50,000 + investments 400,000 + other 0 = S$450,000.
    expect(investableWealth(inputs())).toBe(450_000);
  });

  it("counts liquid as cash plus other assets only", () => {
    // Cash 50,000 + other 0 = S$50,000. Investments, CPF and
    // property are not liquid here — unlike the legacy engine,
    // which defines liquid as cash only (see audit C4).
    expect(liquidWealth(inputs())).toBe(50_000);
    expect(liquidWealth(inputs({ otherAssets: 30_000 }))).toBe(80_000);
    expect(liquidWealth(inputs({ investments: 900_000 }))).toBe(50_000);
  });
});

describe("debtRatio", () => {
  it("is liabilities over assets for the audit sample", () => {
    // 400,000 / 1,900,000 = 0.210526..., i.e. 21.05%.
    expect(debtRatio(inputs())).toBeCloseTo(0.2105, 4);
  });

  it("is null when there are no assets", () => {
    expect(
      debtRatio({
        cashSavings: 0,
        cpf: 0,
        investments: 0,
        propertyValue: 0,
        otherAssets: 0,
        homeLoan: 10_000,
        otherLoans: 0,
        creditCardDebt: 0,
      }),
    ).toBeNull();
  });
});

describe("sanitizeNetWorthInputs", () => {
  it("clamps negatives and non-finite values to zero", () => {
    expect(
      sanitizeNetWorthInputs(
        inputs({ cashSavings: -5_000, cpf: Number.NaN }),
      ),
    ).toEqual(inputs({ cashSavings: 0, cpf: 0 }));
  });
});

describe("calculateNetWorth", () => {
  it("returns the full audit-sample result, rounded to whole dollars", () => {
    const result = calculateNetWorth(inputs());
    expect(result.totalAssets).toBe(1_900_000);
    expect(result.totalLiabilities).toBe(400_000);
    expect(result.netWorth).toBe(1_500_000);
    expect(result.investableWealth).toBe(450_000);
    expect(result.liquidWealth).toBe(50_000);
    expect(result.debtRatio).toBeCloseTo(0.2105, 4);
    expect(result.isEmpty).toBe(false);
    expect(result.inputs).toEqual(inputs());
  });

  it("flags an all-zero return as empty", () => {
    const result = calculateNetWorth({
      cashSavings: 0,
      cpf: 0,
      investments: 0,
      propertyValue: 0,
      otherAssets: 0,
      homeLoan: 0,
      otherLoans: 0,
      creditCardDebt: 0,
    });
    expect(result.isEmpty).toBe(true);
    expect(result.netWorth).toBe(0);
    expect(result.debtRatio).toBeNull();
  });
});
