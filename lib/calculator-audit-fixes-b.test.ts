// @vitest-environment jsdom
/**
 * Calculator audit fixes (Group B side calculators) — regression
 * tests for the audited defects: MoneyInput paste mangling,
 * passive-income covered/undefined/indefinite copy and draft
 * clamp, FIRE what-if slider range + age-80 branch + spend-cut
 * ceil + chart contributions, Explorer blur floor and what-if
 * rate sync, Net Worth draft restore gating.
 */
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import MoneyInput, {
  parseDisplay,
  parseMoneyText,
} from "@/components/MoneyInput";
import PassiveIncomeCalculator from "@/components/PassiveIncomeCalculator";
import FireCalculator from "@/components/FireCalculator";
import FreedomNumberExplorer from "@/components/FreedomNumberExplorer";
import NetWorthCalculator from "@/components/NetWorthCalculator";
import {
  calculatePassiveIncome,
  sanitizePassiveDraft,
  yearsCovered,
  type PassiveIncomeInputs,
} from "./passive-income-calculator";
import { MAX_MONEY_INPUT } from "./money-limits";
import {
  fireInsights,
  fireWhatIfSliderMax,
  passiveInsights,
} from "./result-insights-b";
import {
  freedomNumber,
  projectPortfolio,
  type FireInputs,
} from "./fire-calculator";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

const passive = (
  overrides: Partial<PassiveIncomeInputs> = {},
): PassiveIncomeInputs => ({
  investablePortfolio: 500_000,
  annualYield: 0.04,
  otherMonthlyPassiveIncome: 0,
  monthlyIncomeNeed: 5_000,
  ...overrides,
});

const fire = (overrides: Partial<FireInputs> = {}): FireInputs => ({
  currentAge: 40,
  targetFireAge: 50,
  investableAssets: 500_000,
  annualSpending: 120_000,
  annualInvestment: 36_000,
  expectedReturn: 0.06,
  inflation: 0.025,
  withdrawalRate: 0.04,
  ...overrides,
});

/* 1. MoneyInput strict parse ------------------------------------ */

describe("parseMoneyText (strict)", () => {
  it("accepts digits, commas, spaces, S$ and one decimal point", () => {
    expect(parseMoneyText("1250")).toBe(1250);
    expect(parseMoneyText("1,250.50")).toBe(1250.5);
    expect(parseMoneyText("S$1,250.50")).toBe(1250.5);
    expect(parseMoneyText("  S$ 1 250 ")).toBe(1250);
    expect(parseMoneyText("5.")).toBe(5);
    expect(parseMoneyText(".5")).toBe(0.5);
    expect(parseMoneyText("")).toBe(0);
    expect(parseMoneyText("-5")).toBe(-5);
  });

  it("rejects text that used to mangle into a different number", () => {
    expect(parseMoneyText("1e6")).toBeNull(); // was 16
    expect(parseMoneyText("5k")).toBeNull(); // was 5
    expect(parseMoneyText("1.2.3")).toBeNull(); // was 1.2
    expect(parseMoneyText("5-3")).toBeNull();
    expect(parseMoneyText("−5")).toBeNull(); // unicode minus, was +5
    expect(parseMoneyText("$5")).toBeNull();
    expect(parseDisplay("1e6")).toBe(0);
    expect(parseDisplay("1.2.3")).toBe(0);
  });
});

describe("MoneyInput entry", () => {
  function renderInput(onChange = vi.fn()) {
    render(
      createElement(MoneyInput, {
        value: 1000,
        onChange,
        ariaLabel: "Amount, S$",
      }),
    );
    return {
      onChange,
      input: screen.getByLabelText("Amount, S$") as HTMLInputElement,
    };
  }

  it("rejects an invalid paste wholesale, keeping value and display", () => {
    const { input, onChange } = renderInput();
    fireEvent.change(input, { target: { value: "1e6" } });
    expect(input.value).toBe("1,000");
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "5k" } });
    expect(input.value).toBe("1,000");
    fireEvent.change(input, { target: { value: "1.2.3" } });
    expect(input.value).toBe("1,000");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("accepts S$/comma/decimal paste, blank as 0, minus floored not flipped", () => {
    const { input, onChange } = renderInput();
    fireEvent.change(input, { target: { value: "S$2,500.50" } });
    expect(onChange).toHaveBeenLastCalledWith(2500.5);
    expect(input.value).toBe("2,500.50");
    fireEvent.change(input, { target: { value: "" } });
    expect(onChange).toHaveBeenLastCalledWith(0);
    fireEvent.change(input, { target: { value: "-5" } });
    // Floors at min (0); never sign-flips to +5.
    expect(onChange).toHaveBeenLastCalledWith(0);
  });
});

/* 2–5. Passive income ------------------------------------------- */

describe("passive-income fixes (engine)", () => {
  it("0% yield: not covered and shortfall is null (copy must not claim covered)", () => {
    const inputs = passive({ annualYield: 0 });
    const result = calculatePassiveIncome(inputs);
    expect(result.fullyCovered).toBe(false);
    expect(passiveInsights(inputs).portfolioShortfall).toBeNull();
  });

  it("need ≤ S$500: cut-need lever gain is null and ranks first", () => {
    const insights = passiveInsights(
      passive({ annualYield: 0, monthlyIncomeNeed: 400 }),
    );
    expect(insights.topLever?.id).toBe("cut-need");
    expect(insights.topLever?.coverageGainPp).toBeNull();
  });

  it("other income ≥ need: years covered is indefinite, not 0", () => {
    const inputs = passive({
      investablePortfolio: 0,
      otherMonthlyPassiveIncome: 5_000,
    });
    expect(yearsCovered(inputs)).toBeNull();
    expect(calculatePassiveIncome(inputs).yearsCovered).toBeNull();
    expect(
      yearsCovered(passive({ otherMonthlyPassiveIncome: 6_000 })),
    ).toBeNull();
  });

  it("draft sanitiser clamps money to the S$1bn cap", () => {
    const draft = sanitizePassiveDraft({
      investablePortfolio: 1e308,
      annualYield: 0.04,
      otherMonthlyPassiveIncome: 1e308,
      monthlyIncomeNeed: 1e308,
    });
    expect(draft?.investablePortfolio).toBe(MAX_MONEY_INPUT);
    expect(draft?.otherMonthlyPassiveIncome).toBe(MAX_MONEY_INPUT);
    expect(draft?.monthlyIncomeNeed).toBe(MAX_MONEY_INPUT);
  });
});

describe("PassiveIncomeCalculator copy", () => {
  it("0% yield next action is honest, never 'needs are covered'", () => {
    render(createElement(PassiveIncomeCalculator));
    fireEvent.change(screen.getByLabelText("Annual yield, percent"), {
      target: { value: "0" },
    });
    expect(
      screen.getByText(/no portfolio size covers the .* monthly gap/),
    ).toBeTruthy();
    expect(screen.queryByText(/Your needs are covered/)).toBeNull();
  });

  it("need ≤ S$500 labels the null gain 'covers the whole need'", () => {
    const { container } = render(createElement(PassiveIncomeCalculator));
    fireEvent.change(screen.getByLabelText("Annual yield, percent"), {
      target: { value: "0" },
    });
    fireEvent.change(screen.getByLabelText("Monthly income need, S$"), {
      target: { value: "400" },
    });
    expect(container.textContent).toContain("covers the whole need");
    expect(container.textContent).not.toContain("undefined");
  });

  it("other income ≥ need shows Indefinite years covered", () => {
    render(createElement(PassiveIncomeCalculator));
    fireEvent.change(
      screen.getByLabelText("Other monthly passive income, S$"),
      { target: { value: "6000" } },
    );
    expect(screen.getByText("Indefinite")).toBeTruthy();
    expect(
      screen.getByText(/other passive income alone covers/),
    ).toBeTruthy();
  });
});

/* 6, 7, 10. FIRE ------------------------------------------------- */

describe("FIRE fixes (engine)", () => {
  it("what-if slider max reaches the recommended amounts", () => {
    expect(fireWhatIfSliderMax(null, 0)).toBe(2_000);
    expect(fireWhatIfSliderMax(1_500, 0)).toBe(2_000);
    expect(fireWhatIfSliderMax(11_234, 0)).toBe(11_300);
    expect(fireWhatIfSliderMax(100, 5_000)).toBe(5_000);
    const insights = fireInsights(fire());
    expect(
      fireWhatIfSliderMax(insights.extraMonthlyToCloseGap, 0),
    ).toBeGreaterThanOrEqual(insights.extraMonthlyToCloseGap ?? 0);
    expect(
      fireWhatIfSliderMax(
        Math.ceil(insights.spendCutMonthlyToCloseGap),
        0,
      ),
    ).toBeGreaterThanOrEqual(
      Math.ceil(insights.spendCutMonthlyToCloseGap),
    );
  });

  it("age 80 / target 80 with a gap: extra monthly is null", () => {
    const insights = fireInsights(
      fire({ currentAge: 80, targetFireAge: 80 }),
    );
    expect(insights.gap).toBeGreaterThan(0);
    expect(insights.extraMonthlyToCloseGap).toBeNull();
  });

  it("spend-cut action amount ceils: named cut closes, floor does not", () => {
    const insights = fireInsights(fire());
    const exact = insights.spendCutMonthlyToCloseGap;
    expect(exact % 1).not.toBe(0);
    const closedBy = (monthlyCut: number) =>
      freedomNumber(120_000 - monthlyCut * 12, 0.04) <=
      insights.portfolioAtTarget;
    expect(closedBy(Math.ceil(exact))).toBe(true);
    expect(closedBy(Math.floor(exact))).toBe(false);
  });

  it("chart series stops contributions at the Freedom Number", () => {
    // Already at the number, zero real return: flat, no +S$36k/yr.
    const covered = projectPortfolio(
      fire({
        investableAssets: 3_000_000,
        expectedReturn: 0.025,
        inflation: 0.025,
      }),
      45,
    );
    expect(covered.map((p) => p.portfolio)).toEqual([
      3_000_000, 3_000_000, 3_000_000, 3_000_000, 3_000_000, 3_000_000,
    ]);
    // Crossing year includes its contribution; later years do not.
    const crossing = projectPortfolio(
      fire({
        investableAssets: 2_990_000,
        expectedReturn: 0.025,
        inflation: 0.025,
      }),
      43,
    );
    expect(crossing[1].portfolio).toBe(3_026_000);
    expect(crossing[2].portfolio).toBe(3_026_000);
    expect(crossing[3].portfolio).toBe(3_026_000);
    // Before reaching it, contributions continue as before.
    expect(projectPortfolio(fire(), 41)[1].portfolio).toBeCloseTo(
      553_073.17,
      2,
    );
  });
});

describe("FireCalculator results", () => {
  function toResults() {
    for (let i = 0; i < 3; i += 1) {
      fireEvent.click(screen.getByRole("button", { name: /Continue/ }));
    }
    fireEvent.click(
      screen.getByRole("button", { name: /See your results/ }),
    );
  }

  it("what-if sliders scale past the old S$2,000 cap to the actions", () => {
    const { container } = render(createElement(FireCalculator));
    toResults();
    const invest = container.querySelector(
      "#whatif-invest",
    ) as HTMLInputElement;
    const spend = container.querySelector(
      "#whatif-spend",
    ) as HTMLInputElement;
    const insights = fireInsights(fire());
    expect(Number(invest.max)).toBeGreaterThanOrEqual(
      insights.extraMonthlyToCloseGap ?? 0,
    );
    expect(Number(spend.max)).toBeGreaterThanOrEqual(
      Math.ceil(insights.spendCutMonthlyToCloseGap),
    );
    // Spend-cut action names the ceiled amount.
    expect(
      screen.getByText(
        new RegExp(
          `spending S\\$${Math.ceil(
            insights.spendCutMonthlyToCloseGap,
          ).toLocaleString("en-SG")} less a month`,
        ),
      ),
    ).toBeTruthy();
  });

  it("age 80 / target 80 gap copy is honest, not 'protect the plan'", () => {
    render(createElement(FireCalculator));
    fireEvent.change(screen.getByLabelText(/Your age now/), {
      target: { value: "80" },
    });
    toResults();
    expect(
      screen.getByText(/No investing time remains before age 80/),
    ).toBeTruthy();
    expect(screen.queryByText(/protect the plan/)).toBeNull();
  });
});

/* 8. Explorer ---------------------------------------------------- */

describe("FreedomNumberExplorer fixes", () => {
  it("typing S$500 stays S$500 after blur (no S$1,000 floor)", () => {
    const { container } = render(createElement(FreedomNumberExplorer));
    const input = container.querySelector(
      "#explorer-expenses-input",
    ) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "500" } });
    fireEvent.blur(input);
    expect(input.value).toBe("500");
    // S$500 × 12 ÷ 4% = S$150,000 headline.
    expect(container.textContent).toContain("S$500 a month × 12 ÷ 4%");
  });

  it("what-if rate syncs with the main rate until moved itself", () => {
    const { container } = render(createElement(FreedomNumberExplorer));
    fireEvent.click(screen.getByRole("button", { name: "2.5%" }));
    expect(container.textContent).toContain(
      "at a 2.5% withdrawal rate — unchanged",
    );
    // Move the what-if rate, then change the main rate: no sync.
    fireEvent.change(
      container.querySelector("#explorer-whatif-rate") as HTMLInputElement,
      { target: { value: "0.03" } },
    );
    fireEvent.click(screen.getByRole("button", { name: "3.5%" }));
    expect(container.textContent).toContain("at a 3% withdrawal rate");
    expect(container.textContent).not.toContain(
      "at a 3.5% withdrawal rate —",
    );
  });
});

/* 9. Net Worth draft --------------------------------------------- */

describe("NetWorthCalculator draft restore", () => {
  const KEY = "mmd-net-worth-draft-v1";
  const fields = {
    cashSavings: 123_456,
    cpf: 0,
    investments: 0,
    propertyValue: 0,
    otherAssets: 0,
    homeLoan: 0,
    otherLoans: 0,
    creditCardDebt: 0,
  };

  it("does not restore a draft without saveDraft === true", () => {
    window.localStorage.setItem(KEY, JSON.stringify(fields));
    const { container } = render(createElement(NetWorthCalculator));
    expect(container.textContent).not.toContain("S$123,456");
  });

  it("does not restore a draft with a non-numeric shape", () => {
    window.localStorage.setItem(
      KEY,
      JSON.stringify({ ...fields, cashSavings: "123456", saveDraft: true }),
    );
    const { container } = render(createElement(NetWorthCalculator));
    expect(container.textContent).not.toContain("S$123,456");
  });

  it("restores an opted-in draft with money clamped to S$1bn", () => {
    window.localStorage.setItem(
      KEY,
      JSON.stringify({ ...fields, cashSavings: 1e308, saveDraft: true }),
    );
    const { container } = render(createElement(NetWorthCalculator));
    expect(container.textContent).toContain("S$1,000,000,000");
  });
});

