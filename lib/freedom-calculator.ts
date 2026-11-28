/**
 * Freedom Calculator engine — pure functions, no UI, no assumptions
 * hard-coded here (defaults live in config/freedom-assumptions.ts).
 *
 * Model (all figures in TODAY'S dollars, S$):
 *
 * - Investable assets = cash + investments + CPF. The primary residence is
 *   excluded: you cannot spend your home. Investment property, business
 *   and other assets count toward net worth and Wealth Strength, but not
 *   toward the investable portfolio — they are illiquid, and the mortgage
 *   is a single combined figure, so netting them per-asset would
 *   double-count the debt. This is a deliberate V1 simplification and is
 *   stated on the results page.
 * - Net worth = total assets - total liabilities.
 * - Annual investment while working = annual income (active + passive)
 *   minus current annual spending, floored at 0. It is derived, not
 *   asked for separately.
 * - Freedom Number = present value, at the freedom age, of the annual
 *   spending shortfall (desired spending minus passive income) from the
 *   freedom age to the longevity age, discounted at the REAL return
 *   during freedom. This is a cash-flow / present-value calculation,
 *   NOT annual spending x 25. Passive income therefore reduces the
 *   number directly. CPF is counted in investable assets today; no
 *   separate future CPF payout is modelled in V1, so CPF is not
 *   double-counted.
 * - Projected Freedom Age = the earliest age at which the projected
 *   portfolio (growing at the real return before freedom, with the
 *   annual investment added each year) reaches the Freedom Number for
 *   that age. The number shrinks as the freedom age rises, because the
 *   retirement horizon shortens.
 * - Freedom Score = weighted components (see SCORE_WEIGHTS in config):
 *   Financial Independence 30%, Cash Flow Freedom 20%, Wealth Strength
 *   15%, Liquidity & Resilience 15%, Debt Position 10%, Lifestyle
 *   Sustainability 10%. Each component is 0-100; the total is rounded
 *   and clamped to 0-100.
 *
 * This is arithmetic on the user's own assumptions, not advice. All
 * outputs are illustrative projections.
 */

export interface FreedomInputs {
  /** Age today. */
  currentAge: number;
  /** Age the user would like to become work-optional. */
  targetFreedomAge: number;
  /** Annual take-home + other active income, S$. */
  annualActiveIncome: number;
  /** Annual dividends + interest + rental + business + other recurring income, S$. */
  annualPassiveIncome: number;
  /** Annual household spending today, S$. */
  annualCurrentSpending: number;
  /** Annual spending the user wants after freedom, S$. */
  annualDesiredSpending: number;
  /** Essential monthly expenses, S$ — the denominator for emergency liquidity. */
  essentialMonthlyExpenses: number;
  /** Cash on hand, S$. */
  cash: number;
  /** Shares, ETFs, REITs, bonds, unit trusts / funds and other investments, S$ (excl. CPF, excl. property). */
  investments: number;
  /** CPF balances, S$. */
  cpf: number;
  /** Primary residence value, S$. Excluded from investable assets. */
  primaryResidenceValue: number;
  /** Investment property value, S$. Counts toward net worth only. */
  investmentPropertyValue: number;
  /** Other property value, S$. Counts toward net worth only. */
  otherPropertyValue: number;
  /** Business value, S$. Counts toward net worth only. */
  businessValue: number;
  /** Other assets, S$. Counts toward net worth only. */
  otherAssets: number;
  /** Mortgage outstanding, S$. */
  mortgage: number;
  /** Other loans, S$. */
  otherLoans: number;
  /** Credit card / revolving debt, S$. */
  creditCardDebt: number;
  /** Other liabilities, S$. */
  otherLiabilities: number;
  /** Expected inflation, e.g. 0.03 for 3%. */
  inflation: number;
  /** Expected nominal investment return before freedom, e.g. 0.06 for 6%. */
  returnBefore: number;
  /** Expected nominal investment return during freedom, e.g. 0.05 for 5%. */
  returnDuring: number;
  /** Age the plan runs to. */
  longevityAge: number;
  /** Annual amount saved / invested while working, in today's S$. */
  annualInvestment: number;
}

export interface YearPoint {
  age: number;
  /** Projected portfolio at this age, in today's S$. */
  portfolio: number;
}

export interface ScoreComponent {
  id: string;
  label: string;
  /** Weight in the total score, as a fraction (e.g. 0.3). */
  weight: number;
  /** Component score, 0-100. */
  score: number;
}

export type ScoreBandId =
  | "building"
  | "progressing"
  | "strong"
  | "freedom-zone"
  | "highly-free";

export interface ScoreBand {
  id: ScoreBandId;
  label: string;
  description: string;
}

export interface FreedomScore {
  /** Total score, 0-100, rounded. */
  total: number;
  band: ScoreBand;
  components: ScoreComponent[];
  /** The lowest-scoring component — the user's biggest opportunity. */
  weakest: ScoreComponent;
}

export interface ScenarioResult {
  id: string;
  label: string;
  /** Freedom Number at the scenario's target age, in today's S$. */
  freedomNumber: number;
  /** Freedom Gap at the scenario's target age (number minus investable assets then — see note below). */
  freedomGap: number;
  /** Projected Freedom Age under the scenario, or null when not reached. */
  projectedFreedomAge: number | null;
  /** Freedom Score under the scenario. */
  freedomScore: number;
}

export interface FreedomAction {
  id: string;
  title: string;
  detail: string;
}

export interface FreedomResult {
  inputs: FreedomInputs;
  /** Cash + investments + CPF. */
  investableAssets: number;
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  annualIncome: number;
  /** True when current spending exceeds total income. */
  spendingExceedsIncome: boolean;
  /** Freedom Number at the target freedom age, in today's S$. */
  freedomNumber: number;
  /** Freedom Number minus investable assets today. Negative means already covered. */
  freedomGap: number;
  /** Investable assets as a percentage of the Freedom Number, capped at 100. */
  fundedPercent: number;
  projectedFreedomAge: number | null;
  /** Annual passive income / annual desired spending. Uncapped — can exceed 1. */
  passiveCoverage: number;
  /** Months of essential expenses the cash covers, or null when essential expenses are 0. */
  emergencyMonths: number | null;
  score: FreedomScore;
  scenarios: ScenarioResult[];
  actions: FreedomAction[];
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const nonNegative = (value: number): number =>
  Number.isFinite(value) ? Math.max(0, value) : 0;

/** Sanitise raw inputs: reject impossible values, clamp ranges, keep the engine total. */
export function sanitizeInputs(raw: FreedomInputs): FreedomInputs {
  const currentAge = clamp(Math.round(raw.currentAge) || 0, 18, 100);
  return {
    currentAge,
    targetFreedomAge: clamp(
      Math.round(raw.targetFreedomAge) || currentAge,
      currentAge,
      100,
    ),
    annualActiveIncome: nonNegative(raw.annualActiveIncome),
    annualPassiveIncome: nonNegative(raw.annualPassiveIncome),
    annualCurrentSpending: nonNegative(raw.annualCurrentSpending),
    annualDesiredSpending: nonNegative(raw.annualDesiredSpending),
    essentialMonthlyExpenses: nonNegative(raw.essentialMonthlyExpenses),
    cash: nonNegative(raw.cash),
    investments: nonNegative(raw.investments),
    cpf: nonNegative(raw.cpf),
    primaryResidenceValue: nonNegative(raw.primaryResidenceValue),
    investmentPropertyValue: nonNegative(raw.investmentPropertyValue),
    otherPropertyValue: nonNegative(raw.otherPropertyValue),
    businessValue: nonNegative(raw.businessValue),
    otherAssets: nonNegative(raw.otherAssets),
    mortgage: nonNegative(raw.mortgage),
    otherLoans: nonNegative(raw.otherLoans),
    creditCardDebt: nonNegative(raw.creditCardDebt),
    otherLiabilities: nonNegative(raw.otherLiabilities),
    inflation: clamp(raw.inflation || 0, 0, 0.2),
    returnBefore: clamp(raw.returnBefore || 0, -0.1, 0.25),
    returnDuring: clamp(raw.returnDuring || 0, -0.1, 0.25),
    longevityAge: clamp(
      Math.round(raw.longevityAge) || 90,
      currentAge + 1,
      100,
    ),
    annualInvestment: nonNegative(raw.annualInvestment),
  };
}

/** Real (inflation-adjusted) return from a nominal return. Works when the nominal return is below inflation. */
export function realReturn(nominal: number, inflation: number): number {
  return (1 + nominal) / (1 + inflation) - 1;
}

/** Present-value annuity factor: S$1 a year for `years` years at real rate `r`. Handles r = 0 and negative r. */
export function annuityFactor(realRate: number, years: number): number {
  if (years <= 0) return 0;
  if (Math.abs(realRate) < 1e-9) return years;
  return (1 - Math.pow(1 + realRate, -years)) / realRate;
}

export function investableAssets(inputs: FreedomInputs): number {
  return inputs.cash + inputs.investments + inputs.cpf;
}

export function totalAssets(inputs: FreedomInputs): number {
  return (
    investableAssets(inputs) +
    inputs.primaryResidenceValue +
    inputs.investmentPropertyValue +
    inputs.otherPropertyValue +
    inputs.businessValue +
    inputs.otherAssets
  );
}

export function totalLiabilities(inputs: FreedomInputs): number {
  return (
    inputs.mortgage +
    inputs.otherLoans +
    inputs.creditCardDebt +
    inputs.otherLiabilities
  );
}

export function netWorth(inputs: FreedomInputs): number {
  return totalAssets(inputs) - totalLiabilities(inputs);
}

/** Annual spending shortfall at the freedom age, after passive income, in today's S$. */
export function annualShortfall(inputs: FreedomInputs): number {
  return Math.max(
    0,
    inputs.annualDesiredSpending - inputs.annualPassiveIncome,
  );
}

/**
 * Freedom Number at a given freedom age: present value of the annual
 * shortfall from that age to the longevity age, discounted at the real
 * return during freedom. Returns 0 when passive income already covers
 * desired spending, or when the freedom age is at/after longevity.
 */
export function freedomNumberAtAge(
  inputs: FreedomInputs,
  freedomAge: number,
): number {
  const years = inputs.longevityAge - freedomAge;
  if (years <= 0) return 0;
  const shortfall = annualShortfall(inputs);
  if (shortfall <= 0) return 0;
  const r = realReturn(inputs.returnDuring, inputs.inflation);
  return shortfall * annuityFactor(r, years);
}

/** Freedom Number at the user's target freedom age. */
export function freedomNumber(inputs: FreedomInputs): number {
  return freedomNumberAtAge(inputs, inputs.targetFreedomAge);
}

/** Freedom Gap: Freedom Number minus investable assets today. Negative means already covered. */
export function freedomGap(inputs: FreedomInputs): number {
  return freedomNumber(inputs) - investableAssets(inputs);
}

/** Investable assets as a percentage of the Freedom Number, capped at 100. */
export function fundedPercent(inputs: FreedomInputs): number {
  const target = freedomNumber(inputs);
  if (!Number.isFinite(target) || target <= 0) return 100;
  return Math.min(100, (investableAssets(inputs) / target) * 100);
}

/** Passive income coverage: annual passive income / annual desired spending. Uncapped. */
export function passiveIncomeCoverage(inputs: FreedomInputs): number {
  if (inputs.annualDesiredSpending <= 0) {
    return inputs.annualPassiveIncome > 0 ? 1 : 0;
  }
  return inputs.annualPassiveIncome / inputs.annualDesiredSpending;
}

/** Months of essential expenses covered by cash, or null when essential expenses are 0. */
export function emergencyMonths(inputs: FreedomInputs): number | null {
  if (inputs.essentialMonthlyExpenses <= 0) return null;
  return inputs.cash / inputs.essentialMonthlyExpenses;
}

/**
 * Year-by-year portfolio projection from the current age up to `toAge`
 * (inclusive), in today's dollars. The first point is the current age
 * with the current investable assets. Contributions are added at the
 * end of each year and held constant in real terms.
 */
export function projectPortfolio(
  inputs: FreedomInputs,
  toAge: number,
): YearPoint[] {
  const r = realReturn(inputs.returnBefore, inputs.inflation);
  const points: YearPoint[] = [];
  let portfolio = investableAssets(inputs);
  points.push({ age: inputs.currentAge, portfolio });
  for (let age = inputs.currentAge + 1; age <= toAge; age += 1) {
    portfolio = portfolio * (1 + r) + inputs.annualInvestment;
    points.push({ age, portfolio });
  }
  return points;
}

/** Projected portfolio at a single age, in today's S$. */
export function portfolioAtAge(inputs: FreedomInputs, age: number): number {
  if (age <= inputs.currentAge) return investableAssets(inputs);
  const r = realReturn(inputs.returnBefore, inputs.inflation);
  let portfolio = investableAssets(inputs);
  for (let a = inputs.currentAge + 1; a <= age; a += 1) {
    portfolio = portfolio * (1 + r) + inputs.annualInvestment;
  }
  return portfolio;
}

/**
 * First age at which the projected portfolio reaches the Freedom Number
 * for that age, or null when it is not reached by the longevity age
 * (capped at `horizonAge`). Returns the current age when the user is
 * already covered today. The search stops before the longevity age:
 * at that age the Freedom Number is 0 (no years left to fund), so
 * counting it would wrongly report freedom for a zero-asset plan.
 */
export function projectedFreedomAge(
  inputs: FreedomInputs,
  horizonAge = 100,
): number | null {
  const lastAge = Math.min(inputs.longevityAge - 1, horizonAge);
  if (investableAssets(inputs) >= freedomNumberAtAge(inputs, inputs.currentAge)) {
    return inputs.currentAge;
  }
  const r = realReturn(inputs.returnBefore, inputs.inflation);
  let portfolio = investableAssets(inputs);
  for (let age = inputs.currentAge + 1; age <= lastAge; age += 1) {
    portfolio = portfolio * (1 + r) + inputs.annualInvestment;
    if (portfolio >= freedomNumberAtAge(inputs, age)) return age;
  }
  return null;
}

export function scoreBandFor(total: number): ScoreBand {
  if (total >= 90)
    return {
      id: "highly-free",
      label: "Highly Free",
      description:
        "Your financial position provides substantial flexibility.",
    };
  if (total >= 75)
    return {
      id: "freedom-zone",
      label: "Freedom Zone",
      description:
        "You have a strong foundation for becoming work-optional.",
    };
  if (total >= 60)
    return {
      id: "strong",
      label: "Strong",
      description: "You are moving closer to financial independence.",
    };
  if (total >= 40)
    return {
      id: "progressing",
      label: "Progressing",
      description: "You have established a meaningful financial foundation.",
    };
  return {
    id: "building",
    label: "Building",
    description: "You are still primarily in the wealth-building phase.",
  };
}

/** The six weighted Freedom Score components, each 0-100. */
export function scoreComponents(inputs: FreedomInputs): ScoreComponent[] {
  const number = freedomNumber(inputs);
  const investable = investableAssets(inputs);
  const projected = projectedFreedomAge(inputs);
  const coverage = passiveIncomeCoverage(inputs);
  const months = emergencyMonths(inputs);
  const assets = totalAssets(inputs);
  const liabilities = totalLiabilities(inputs);
  const worth = netWorth(inputs);
  const desired = inputs.annualDesiredSpending;

  const financialIndependence =
    number <= 0 ? 100 : clamp((investable / number) * 100, 0, 100);
  const cashFlowFreedom = clamp(coverage * 100, 0, 100);
  const wealthStrength =
    desired <= 0
      ? worth > 0
        ? 100
        : 0
      : worth <= 0
        ? 0
        : clamp((worth / (desired * 20)) * 100, 0, 100);
  const liquidity =
    months === null
      ? inputs.cash > 0
        ? 100
        : 0
      : clamp((months / 12) * 100, 0, 100);
  const debtPosition =
    assets <= 0
      ? liabilities <= 0
        ? 100
        : 0
      : clamp((1 - liabilities / assets) * 100, 0, 100);
  const lifestyleSustainability =
    projected === null
      ? 0
      : projected <= inputs.targetFreedomAge
        ? 100
        : clamp(
            (1 -
              (projected - inputs.targetFreedomAge) /
                Math.max(1, inputs.longevityAge - inputs.targetFreedomAge)) *
              100,
            0,
            100,
          );

  return [
    {
      id: "financial-independence",
      label: "Financial Independence",
      weight: 0.3,
      score: Math.round(financialIndependence),
    },
    {
      id: "cash-flow-freedom",
      label: "Cash Flow Freedom",
      weight: 0.2,
      score: Math.round(cashFlowFreedom),
    },
    {
      id: "wealth-strength",
      label: "Wealth Strength",
      weight: 0.15,
      score: Math.round(wealthStrength),
    },
    {
      id: "liquidity",
      label: "Liquidity & Resilience",
      weight: 0.15,
      score: Math.round(liquidity),
    },
    {
      id: "debt-position",
      label: "Debt Position",
      weight: 0.1,
      score: Math.round(debtPosition),
    },
    {
      id: "lifestyle-sustainability",
      label: "Lifestyle Sustainability",
      weight: 0.1,
      score: Math.round(lifestyleSustainability),
    },
  ];
}

export function freedomScore(inputs: FreedomInputs): FreedomScore {
  const components = scoreComponents(inputs);
  const total = clamp(
    Math.round(
      components.reduce((sum, c) => sum + c.score * c.weight, 0),
    ),
    0,
    100,
  );
  const weakest = components.reduce((worst, c) =>
    c.score < worst.score ? c : worst,
  );
  return { total, band: scoreBandFor(total), components, weakest };
}

/** Scenario comparison: current plan plus four levers from the spec. */
export function scenarioResults(inputs: FreedomInputs): ScenarioResult[] {
  const SAVE_MORE_ANNUAL = 12_000; // +S$1,000 a month invested
  const SPEND_LESS_ANNUAL = 12_000; // −S$1,000 a month of spending
  const RETIRE_LATER_YEARS = 5;
  const EXTRA_INCOME_ANNUAL = 24_000; // +S$2,000 a month of recurring income

  const variants: { id: string; label: string; patch: Partial<FreedomInputs> }[] = [
    { id: "current", label: "Current Plan", patch: {} },
    {
      id: "save-more",
      label: "Save More",
      patch: { annualInvestment: inputs.annualInvestment + SAVE_MORE_ANNUAL },
    },
    {
      id: "spend-less",
      label: "Spend Less",
      patch: {
        annualDesiredSpending: Math.max(
          0,
          inputs.annualDesiredSpending - SPEND_LESS_ANNUAL,
        ),
        annualCurrentSpending: Math.max(
          0,
          inputs.annualCurrentSpending - SPEND_LESS_ANNUAL,
        ),
        annualInvestment: inputs.annualInvestment + SPEND_LESS_ANNUAL,
      },
    },
    {
      id: "retire-later",
      label: "Retire Later",
      patch: {
        targetFreedomAge: Math.min(
          100,
          inputs.targetFreedomAge + RETIRE_LATER_YEARS,
        ),
      },
    },
    {
      id: "extra-income",
      label: "Generate Additional Income",
      patch: {
        annualPassiveIncome: inputs.annualPassiveIncome + EXTRA_INCOME_ANNUAL,
      },
    },
  ];

  return variants.map((v) => {
    const variant = sanitizeInputs({ ...inputs, ...v.patch });
    return {
      id: v.id,
      label: v.label,
      freedomNumber: freedomNumber(variant),
      freedomGap: freedomGap(variant),
      projectedFreedomAge: projectedFreedomAge(variant),
      freedomScore: freedomScore(variant).total,
    };
  });
}

/**
 * Top 3 personalised next actions, ranked by the weakest score
 * components. Wording is illustrative only; no product recommendations.
 */
export function topActions(
  inputs: FreedomInputs,
  score: FreedomScore,
  projected: number | null,
): FreedomAction[] {
  const fmt = (value: number): string =>
    `S$${Math.round(value).toLocaleString("en-SG")}`;
  const months = emergencyMonths(inputs);
  const coverage = passiveIncomeCoverage(inputs);
  const candidates: { componentScore: number; action: FreedomAction }[] = [];
  const byId = new Map(score.components.map((c) => [c.id, c.score]));

  // Spending exceeds income — always first when true.
  if (inputs.annualCurrentSpending > inputs.annualActiveIncome + inputs.annualPassiveIncome) {
    const shortfall =
      inputs.annualCurrentSpending -
      inputs.annualActiveIncome -
      inputs.annualPassiveIncome;
    candidates.push({
      componentScore: -1,
      action: {
        id: "close-spending-gap",
        title: "Close the spending gap",
        detail: `Your spending is ${fmt(shortfall)} a year higher than your income, so nothing is being invested. Closing that gap is the first step — every dollar saved starts compounding toward freedom.`,
      },
    });
  }

  const fi = byId.get("financial-independence") ?? 100;
  if (fi < 90) {
    const saveMore = scenarioResults(inputs).find((s) => s.id === "save-more");
    const yearsEarlier =
      projected !== null && saveMore !== undefined && saveMore.projectedFreedomAge !== null
        ? projected - saveMore.projectedFreedomAge
        : 0;
    candidates.push({
      componentScore: fi,
      action: {
        id: "increase-investment-rate",
        title: "Increase your investment rate",
        detail:
          yearsEarlier > 0
            ? `An additional S$1,000 a month invested could potentially bring your projected Freedom Age forward by about ${yearsEarlier} ${yearsEarlier === 1 ? "year" : "years"} under your selected assumptions.`
            : `An additional S$1,000 a month invested could close your Freedom Gap faster under your selected assumptions.`,
      },
    });
  }

  const liquidity = byId.get("liquidity") ?? 100;
  if (liquidity < 90 && months !== null) {
    const targetMonths = 12;
    const needed = Math.max(
      0,
      (targetMonths - months) * inputs.essentialMonthlyExpenses,
    );
    candidates.push({
      componentScore: liquidity,
      action: {
        id: "strengthen-liquidity",
        title: "Strengthen your liquidity",
        detail:
          needed > 0
            ? `Your cash covers about ${months.toFixed(1)} months of essential expenses. Building it toward 9–12 months — about ${fmt(needed)} more — would help your plan withstand an income disruption.`
            : `Your cash covers about ${months.toFixed(1)} months of essential expenses. Building it toward 9–12 months would help your plan withstand an income disruption.`,
      },
    });
  }

  const cashFlow = byId.get("cash-flow-freedom") ?? 100;
  if (cashFlow < 90) {
    const shortfall = Math.max(
      0,
      inputs.annualDesiredSpending - inputs.annualPassiveIncome,
    );
    candidates.push({
      componentScore: cashFlow,
      action: {
        id: "grow-recurring-income",
        title: "Grow your recurring income",
        detail: `Your recurring income currently covers ${Math.round(coverage * 100)}% of your desired lifestyle. Closing the ${fmt(shortfall)}-a-year gap would make your freedom less dependent on selling investments.`,
      },
    });
  }

  const debt = byId.get("debt-position") ?? 100;
  if (debt < 90) {
    const assets = totalAssets(inputs);
    const pct =
      assets > 0 ? Math.round((totalLiabilities(inputs) / assets) * 100) : 100;
    candidates.push({
      componentScore: debt,
      action: {
        id: "reduce-debt",
        title: "Reduce your debt",
        detail: `Debt is about ${pct}% of your total assets. Paying it down improves both your net worth and your Freedom Score — and lowers the income you need to stay free.`,
      },
    });
  }

  const lifestyle = byId.get("lifestyle-sustainability") ?? 100;
  if (lifestyle < 90) {
    const spendLess = scenarioResults(inputs).find((s) => s.id === "spend-less");
    const yearsEarlier =
      projected !== null && spendLess !== undefined && spendLess.projectedFreedomAge !== null
        ? projected - spendLess.projectedFreedomAge
        : 0;
    candidates.push({
      componentScore: lifestyle,
      action: {
        id: "review-future-spending",
        title: "Review your future lifestyle spending",
        detail:
          yearsEarlier > 0
            ? `Reducing your desired spending by S$1,000 a month could potentially bring your projected Freedom Age forward by about ${yearsEarlier} ${yearsEarlier === 1 ? "year" : "years"} under your selected assumptions.`
            : `Your projected Freedom Age is later than your target age. Reviewing your desired spending — or your target age — could bring the plan within reach sooner.`,
      },
    });
  }

  const sorted = candidates
    .sort((a, b) => a.componentScore - b.componentScore)
    .map((c) => c.action);

  const fallbacks: FreedomAction[] = [
    {
      id: "review-assumptions",
      title: "Review your assumptions each year",
      detail:
        "Returns, inflation and spending change over time. Re-running this calculator once a year keeps your Freedom Score honest.",
    },
    {
      id: "keep-investing",
      title: "Keep investing steadily",
      detail:
        "Your plan is on track under your selected assumptions. Steady, regular investing matters more than timing the market.",
    },
    {
      id: "build-recurring-income",
      title: "Build a little more recurring income",
      detail:
        "Even a small stream of dividends, interest or rental income makes freedom less dependent on selling investments.",
    },
  ];

  const actions = [...sorted];
  for (const fallback of fallbacks) {
    if (actions.length >= 3) break;
    if (!actions.some((a) => a.id === fallback.id)) actions.push(fallback);
  }
  return actions.slice(0, 3);
}

/** Full calculation for a set of raw inputs. */
export function calculateFreedom(raw: FreedomInputs): FreedomResult {
  const inputs = sanitizeInputs(raw);
  const number = freedomNumber(inputs);
  const gap = number - investableAssets(inputs);
  const projected = projectedFreedomAge(inputs);
  const score = freedomScore(inputs);
  return {
    inputs,
    investableAssets: investableAssets(inputs),
    totalAssets: totalAssets(inputs),
    totalLiabilities: totalLiabilities(inputs),
    netWorth: netWorth(inputs),
    annualIncome: inputs.annualActiveIncome + inputs.annualPassiveIncome,
    spendingExceedsIncome:
      inputs.annualCurrentSpending >
      inputs.annualActiveIncome + inputs.annualPassiveIncome,
    freedomNumber: number,
    freedomGap: gap,
    fundedPercent: fundedPercent(inputs),
    projectedFreedomAge: projected,
    passiveCoverage: passiveIncomeCoverage(inputs),
    emergencyMonths: emergencyMonths(inputs),
    score,
    scenarios: scenarioResults(inputs),
    actions: topActions(inputs, score, projected),
  };
}
