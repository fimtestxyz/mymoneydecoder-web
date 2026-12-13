/**
 * Result insights (Group B) — top-lever, what-if scenario and
 * next-action arithmetic for the FIRE / Freedom Planner, Passive
 * Income, Freedom Number Explorer and Net Worth calculators.
 *
 * Every figure here is produced by re-running the existing engines
 * (lib/fire-calculator.ts, lib/passive-income-calculator.ts,
 * lib/freedom-number.ts, lib/net-worth-calculator.ts) with modified
 * inputs. No engine maths is changed or duplicated: a zero-delta
 * scenario returns exactly the base result (tested). Levers are
 * compared at equal effort where the maths allows (e.g. S$500/mo
 * invested vs S$500/mo less retirement spending), so "biggest lever"
 * is computed from the reader's own inputs, never asserted.
 *
 * Education framing only: these are sensitivities of the reader's
 * own assumptions, not recommendations and not product advice.
 * Yield / return / withdrawal-rate sensitivities are labelled as
 * assumption changes wherever they are shown.
 */
import {
  freedomGap,
  freedomNumber as fireFreedomNumber,
  fundedPercent,
  portfolioAtAge,
  projectedFireAge,
  sanitizeFireInputs,
  type FireInputs,
} from "./fire-calculator";
import {
  calculatePassiveIncome,
  sanitizePassiveIncomeInputs,
  type PassiveIncomeInputs,
  type PassiveIncomeResult,
} from "./passive-income-calculator";
import { freedomNumber as explorerFreedomNumber } from "./freedom-number";
import {
  calculateNetWorth,
  sanitizeNetWorthInputs,
  type NetWorthInputs,
  type NetWorthResult,
} from "./net-worth-calculator";

/* ------------------------------------------------------------------ */
/* FIRE / Freedom Planner                                              */
/* ------------------------------------------------------------------ */

export interface FireLever {
  id: "invest-more" | "spend-less" | "work-longer";
  /** Plain-words lever, e.g. "Spend S$500/mo less in retirement". */
  label: string;
  /** S$ of the Freedom Gap at the target age this lever closes. */
  gapClosed: number;
  /** Freedom Age under this lever (null = not reached by 100). */
  fireAge: number | null;
  /** Years earlier than base (null when either age is unknown). */
  yearsEarlier: number | null;
  /** Freedom Number under this lever. */
  number: number;
}

export interface FireInsights {
  number: number;
  fireAge: number | null;
  gap: number;
  funded: number;
  portfolioAtTarget: number;
  /** Levers ranked by gap closed, biggest first. */
  levers: FireLever[];
  /**
   * Biggest of the two equal-effort S$500/mo levers (invest more vs
   * spend less). "Give it 2 more years" is shown for scale but is
   * not ranked against them — two years of work is not the same
   * effort as S$500 a month.
   */
  topLever: FireLever;
  /**
   * Extra amount to invest each month (on top of the current annual
   * investment) for the projected portfolio to reach the Freedom
   * Number by the target age. 0 when already covered by then;
   * null when there is no time left to invest (target ≤ current age).
   */
  extraMonthlyToCloseGap: number | null;
  /**
   * Monthly retirement-spending cut that would bring the Freedom
   * Number down to the projected portfolio at the target age.
   * 0 when already covered.
   */
  spendCutMonthlyToCloseGap: number;
}

/** Equal-effort lever size used for comparison: S$500 a month. */
export const FIRE_LEVER_MONTHLY = 500;
/** "Work longer" lever size: two extra years of investing. */
export const FIRE_LEVER_EXTRA_YEARS = 2;

export function fireInsights(raw: FireInputs): FireInsights {
  const inputs = sanitizeFireInputs(raw);
  const number = fireFreedomNumber(inputs.annualSpending, inputs.withdrawalRate);
  const fireAge = projectedFireAge(inputs, 100);
  const gap = freedomGap(inputs);
  const portfolioAtTarget = portfolioAtAge(inputs, inputs.targetFireAge);

  const lever = (
    id: FireLever["id"],
    label: string,
    modified: FireInputs,
    gapAtAge: number,
  ): FireLever => {
    const age = projectedFireAge(modified, 100);
    return {
      id,
      label,
      gapClosed: gap - gapAtAge,
      fireAge: age,
      yearsEarlier:
        fireAge !== null && age !== null ? fireAge - age : null,
      number: fireFreedomNumber(modified.annualSpending, modified.withdrawalRate),
    };
  };

  const investMore: FireInputs = {
    ...inputs,
    annualInvestment: inputs.annualInvestment + FIRE_LEVER_MONTHLY * 12,
  };
  const spendLess: FireInputs = {
    ...inputs,
    annualSpending: Math.max(
      0,
      inputs.annualSpending - FIRE_LEVER_MONTHLY * 12,
    ),
  };
  const laterAge = inputs.targetFireAge + FIRE_LEVER_EXTRA_YEARS;

  const levers = [
    lever(
      "invest-more",
      `Invest S$${FIRE_LEVER_MONTHLY} more a month`,
      investMore,
      freedomGap(investMore),
    ),
    lever(
      "spend-less",
      `Spend S$${FIRE_LEVER_MONTHLY} less a month in retirement`,
      spendLess,
      freedomGap(spendLess),
    ),
    // Same inputs, two more years of growth + investing before the
    // gap is measured. Freedom Age itself does not move — what moves
    // is how much of the gap is closed by the later date.
    lever(
      "work-longer",
      `Give it ${FIRE_LEVER_EXTRA_YEARS} more years`,
      inputs,
      number - portfolioAtAge(inputs, laterAge),
    ),
  ].sort((a, b) => b.gapClosed - a.gapClosed);

  // Extra monthly investing needed to close the gap by the target
  // age, solved by bisection on the engine itself (portfolio at the
  // target age is monotonic in the annual investment).
  let extraMonthlyToCloseGap: number | null = null;
  if (gap <= 0) {
    extraMonthlyToCloseGap = 0;
  } else if (inputs.targetFireAge > inputs.currentAge && Number.isFinite(number)) {
    let lo = 0;
    let hi = 12_000; // extra S$ per year; doubled until it closes
    const closes = (extraAnnual: number) =>
      portfolioAtAge(
        { ...inputs, annualInvestment: inputs.annualInvestment + extraAnnual },
        inputs.targetFireAge,
      ) >= number;
    while (!closes(hi) && hi < 12_000 * 2 ** 20) hi *= 2;
    if (closes(hi)) {
      for (let i = 0; i < 60; i += 1) {
        const mid = (lo + hi) / 2;
        if (closes(mid)) hi = mid;
        else lo = mid;
      }
      extraMonthlyToCloseGap = Math.ceil(hi / 12);
    }
  }

  // Spending cut that brings the number down to the projected
  // portfolio: max spending = portfolio × withdrawal rate.
  const spendCutMonthlyToCloseGap =
    gap <= 0
      ? 0
      : Math.max(
          0,
          (inputs.annualSpending -
            portfolioAtTarget * inputs.withdrawalRate) /
            12,
        );

  return {
    number,
    fireAge,
    gap,
    funded: fundedPercent(inputs),
    portfolioAtTarget,
    levers,
    topLever: levers.find((l) => l.id !== "work-longer") as FireLever,
    extraMonthlyToCloseGap,
    spendCutMonthlyToCloseGap,
  };
}

/**
 * What-if slider maximum for a recommended monthly amount: at
 * least the base range, at least the recommended action amount
 * (rounded up to the slider step so it is exactly reachable),
 * and at least the current slider value so a shrinking
 * recommendation never clamps a value the reader already set.
 */
export function fireWhatIfSliderMax(
  recommendedMonthly: number | null,
  currentValue: number,
  baseMax = 2_000,
  step = 100,
): number {
  const recommended =
    recommendedMonthly !== null && Number.isFinite(recommendedMonthly)
      ? Math.ceil(Math.max(0, recommendedMonthly) / step) * step
      : 0;
  return Math.max(baseMax, recommended, Math.max(0, currentValue));
}

export interface FireWhatIf {
  /** Extra investing, S$/month (≥ 0 in the UI). */
  extraMonthly: number;
  /** Retirement spending cut, S$/month (≥ 0 in the UI). */
  spendCutMonthly: number;
  /** Extra years before measuring the gap (≥ 0 in the UI). */
  extraYears: number;
}

export interface FireScenario {
  number: number;
  fireAge: number | null;
  /** Gap measured at target age + extraYears. */
  gap: number;
  funded: number;
  measuredAtAge: number;
}

/** What-if scenario: the engine re-run with the deltas applied. */
export function fireScenario(raw: FireInputs, whatIf: FireWhatIf): FireScenario {
  const inputs = sanitizeFireInputs(raw);
  const modified: FireInputs = {
    ...inputs,
    annualInvestment:
      inputs.annualInvestment + Math.max(0, whatIf.extraMonthly) * 12,
    annualSpending: Math.max(
      0,
      inputs.annualSpending - Math.max(0, whatIf.spendCutMonthly) * 12,
    ),
  };
  const measuredAtAge =
    inputs.targetFireAge + Math.max(0, Math.round(whatIf.extraYears));
  const number = fireFreedomNumber(modified.annualSpending, modified.withdrawalRate);
  return {
    number,
    fireAge: projectedFireAge(modified, 100),
    gap: number - portfolioAtAge(modified, measuredAtAge),
    funded: fundedPercent(modified),
    measuredAtAge,
  };
}

/* ------------------------------------------------------------------ */
/* Passive Income                                                      */
/* ------------------------------------------------------------------ */

export interface PassiveLever {
  id: "add-portfolio" | "raise-yield-assumption" | "cut-need" | "add-other-income";
  label: string;
  /** Coverage gain in percentage points (null when need is 0). */
  coverageGainPp: number | null;
  /** Extra monthly passive income (or need removed), S$/month. */
  monthlyEffect: number;
  /** True for assumption sensitivities, not actions. */
  isAssumption: boolean;
}

export interface PassiveInsights {
  result: PassiveIncomeResult;
  /** Levers ranked by coverage gain, biggest first. */
  levers: PassiveLever[];
  topLever: PassiveLever | null;
  /** Portfolio still to add for full coverage at the stated yield. */
  portfolioShortfall: number | null;
  /** Monthly need cut that would make current income fully cover it. */
  needCutToCover: number;
  /**
   * Yield at which the current portfolio alone would cover the need
   * left after other income. Null when there is no portfolio or no
   * remaining need. A sensitivity, not a target.
   */
  yieldNeededToCover: number | null;
}

export const PASSIVE_LEVER_PORTFOLIO = 50_000;
export const PASSIVE_LEVER_MONTHLY = 500;
export const PASSIVE_LEVER_YIELD_PP = 0.005;

export function passiveInsights(raw: PassiveIncomeInputs): PassiveInsights {
  const inputs = sanitizePassiveIncomeInputs(raw);
  const result = calculatePassiveIncome(inputs);
  const baseCoverage = result.coveragePercent;

  const lever = (
    id: PassiveLever["id"],
    label: string,
    modified: PassiveIncomeInputs,
    monthlyEffect: number,
    isAssumption: boolean,
  ): PassiveLever => {
    const next = calculatePassiveIncome(modified).coveragePercent;
    return {
      id,
      label,
      coverageGainPp:
        baseCoverage !== null && next !== null
          ? (next - baseCoverage) * 100
          : null,
      monthlyEffect,
      isAssumption,
    };
  };

  const levers = [
    lever(
      "add-portfolio",
      `Add S$${PASSIVE_LEVER_PORTFOLIO.toLocaleString("en-SG")} to the portfolio`,
      {
        ...inputs,
        investablePortfolio: inputs.investablePortfolio + PASSIVE_LEVER_PORTFOLIO,
      },
      (PASSIVE_LEVER_PORTFOLIO * inputs.annualYield) / 12,
      false,
    ),
    lever(
      "raise-yield-assumption",
      `Assume a yield 0.5 points higher (assumption, not an action)`,
      { ...inputs, annualYield: inputs.annualYield + PASSIVE_LEVER_YIELD_PP },
      (inputs.investablePortfolio * PASSIVE_LEVER_YIELD_PP) / 12,
      true,
    ),
    lever(
      "cut-need",
      `Need S$${PASSIVE_LEVER_MONTHLY} less a month`,
      {
        ...inputs,
        monthlyIncomeNeed: Math.max(
          0,
          inputs.monthlyIncomeNeed - PASSIVE_LEVER_MONTHLY,
        ),
      },
      Math.min(PASSIVE_LEVER_MONTHLY, inputs.monthlyIncomeNeed),
      false,
    ),
    lever(
      "add-other-income",
      `Add S$${PASSIVE_LEVER_MONTHLY} a month of other passive income`,
      {
        ...inputs,
        otherMonthlyPassiveIncome:
          inputs.otherMonthlyPassiveIncome + PASSIVE_LEVER_MONTHLY,
      },
      PASSIVE_LEVER_MONTHLY,
      false,
    ),
    // A null gain here means the lever removes the whole need
    // (need ≤ S$500 cut to 0, so coverage itself is undefined) —
    // that covers everything, so it ranks first, not last. The UI
    // labels it "covers the whole need" instead of a points gain.
  ].sort((a, b) => {
    if (a.coverageGainPp === null && b.coverageGainPp === null) return 0;
    return (b.coverageGainPp ?? Infinity) - (a.coverageGainPp ?? Infinity);
  });

  const remainingNeed =
    inputs.monthlyIncomeNeed - inputs.otherMonthlyPassiveIncome;
  return {
    result,
    levers,
    topLever: baseCoverage === null ? null : levers[0],
    portfolioShortfall:
      result.portfolioNeededForFullCoverage === null
        ? null
        : Math.max(
            0,
            result.portfolioNeededForFullCoverage - inputs.investablePortfolio,
          ),
    needCutToCover: Math.max(0, -result.monthlyGapOrSurplus),
    yieldNeededToCover:
      remainingNeed > 0 && inputs.investablePortfolio > 0
        ? (remainingNeed * 12) / inputs.investablePortfolio
        : null,
  };
}

export interface PassiveWhatIf {
  /** Extra portfolio, S$ (≥ 0 in the UI). */
  extraPortfolio: number;
  /** Yield change as a fraction, e.g. -0.01 for one point lower. */
  yieldDelta: number;
  /** Monthly need cut, S$/month (≥ 0 in the UI). */
  needCutMonthly: number;
}

/** What-if scenario: the engine re-run with the deltas applied. */
export function passiveScenario(
  raw: PassiveIncomeInputs,
  whatIf: PassiveWhatIf,
): PassiveIncomeResult {
  const inputs = sanitizePassiveIncomeInputs(raw);
  return calculatePassiveIncome({
    ...inputs,
    investablePortfolio:
      inputs.investablePortfolio + Math.max(0, whatIf.extraPortfolio),
    annualYield: Math.max(0, inputs.annualYield + whatIf.yieldDelta),
    monthlyIncomeNeed: Math.max(
      0,
      inputs.monthlyIncomeNeed - Math.max(0, whatIf.needCutMonthly),
    ),
  });
}

/* ------------------------------------------------------------------ */
/* Freedom Number Explorer                                             */
/* ------------------------------------------------------------------ */

export interface ExplorerInsights {
  number: number;
  /** Freedom Number change per S$100/mo of retirement spending. */
  perHundredMonthly: number;
  /** Number saved by spending S$500/mo less (capped at spending). */
  spendCut500Saving: number;
  /** Number at a 0.5-point more conservative withdrawal rate. */
  conservativeRate: number;
  conservativeNumber: number;
  /** Extra assets the conservative rate would require. */
  conservativeExtra: number;
}

export function explorerInsights(
  monthlyExpenses: number,
  withdrawalRate: number,
): ExplorerInsights {
  const monthly = Math.max(0, monthlyExpenses);
  const number = explorerFreedomNumber(monthly, withdrawalRate);
  const conservativeRate = Math.max(0.005, withdrawalRate - 0.005);
  const conservativeNumber = explorerFreedomNumber(monthly, conservativeRate);
  return {
    number,
    perHundredMonthly:
      explorerFreedomNumber(monthly + 100, withdrawalRate) - number,
    spendCut500Saving:
      number - explorerFreedomNumber(Math.max(0, monthly - 500), withdrawalRate),
    conservativeRate,
    conservativeNumber,
    conservativeExtra: conservativeNumber - number,
  };
}

/** What-if scenario: spending delta and/or a different rate. */
export function explorerScenario(
  monthlyExpenses: number,
  withdrawalRate: number,
  spendDeltaMonthly: number,
  scenarioRate: number,
): number {
  return explorerFreedomNumber(
    Math.max(0, monthlyExpenses + spendDeltaMonthly),
    scenarioRate > 0 ? scenarioRate : withdrawalRate,
  );
}

/* ------------------------------------------------------------------ */
/* Net Worth                                                           */
/* ------------------------------------------------------------------ */

export interface NetWorthInsights {
  result: NetWorthResult;
  /** Largest single asset bucket and its share of total assets. */
  largestAsset: { label: string; value: number; sharePct: number } | null;
  /** Property + CPF as a share of total assets — wealth you cannot spend freely. */
  lockedSharePct: number | null;
  /** Investable wealth as a share of total assets. */
  investableSharePct: number | null;
  /** Liquid wealth minus credit-card / short-term debt. */
  liquidAfterCardDebt: number;
  /** Non-mortgage debt (other loans + credit cards). */
  nonMortgageDebt: number;
}

export function netWorthInsights(raw: NetWorthInputs): NetWorthInsights {
  const inputs = sanitizeNetWorthInputs(raw);
  const result = calculateNetWorth(inputs);
  const buckets = [
    { label: "Cash & savings", value: inputs.cashSavings },
    { label: "CPF", value: inputs.cpf },
    { label: "Investments", value: inputs.investments },
    { label: "Property", value: inputs.propertyValue },
    { label: "Other assets", value: inputs.otherAssets },
  ];
  const largest = buckets.reduce((a, b) => (b.value > a.value ? b : a));
  const share = (value: number): number | null =>
    result.totalAssets > 0 ? (value / result.totalAssets) * 100 : null;
  return {
    result,
    largestAsset:
      result.totalAssets > 0 && largest.value > 0
        ? { ...largest, sharePct: share(largest.value) as number }
        : null,
    lockedSharePct: share(inputs.propertyValue + inputs.cpf),
    investableSharePct: share(result.investableWealth),
    liquidAfterCardDebt: result.liquidWealth - inputs.creditCardDebt,
    nonMortgageDebt: inputs.otherLoans + inputs.creditCardDebt,
  };
}

export interface NetWorthWhatIf {
  /** Extra saved each month for 12 months, added to investments. */
  extraSavedMonthly: number;
  /**
   * Non-mortgage debt repaid from cash & savings. Net worth does not
   * change — assets and liabilities fall together — but liquid
   * wealth and the debt ratio do. Capped at cash and at the debt.
   */
  debtPaydownFromCash: number;
  /** Property value change, e.g. -0.1 for 10% lower. */
  propertyChangePct: number;
}

/** What-if scenario: the engine re-run with the deltas applied. */
export function netWorthScenario(
  raw: NetWorthInputs,
  whatIf: NetWorthWhatIf,
): NetWorthResult {
  const inputs = sanitizeNetWorthInputs(raw);
  const paydown = Math.min(
    Math.max(0, whatIf.debtPaydownFromCash),
    inputs.cashSavings,
    inputs.creditCardDebt + inputs.otherLoans,
  );
  const cardPaid = Math.min(paydown, inputs.creditCardDebt);
  return calculateNetWorth({
    ...inputs,
    cashSavings: inputs.cashSavings - paydown,
    investments:
      inputs.investments + Math.max(0, whatIf.extraSavedMonthly) * 12,
    propertyValue: Math.max(
      0,
      inputs.propertyValue * (1 + whatIf.propertyChangePct),
    ),
    creditCardDebt: inputs.creditCardDebt - cardPaid,
    otherLoans: inputs.otherLoans - (paydown - cardPaid),
  });
}
