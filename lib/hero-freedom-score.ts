/**
 * Hero mini-calculator — mapping the hero's three inputs onto the
 * Freedom Score v2 engine (`calculateFreedomScoreV2`, the same engine
 * the full 6-step wizard uses), so the preview and the full calculator
 * can never disagree for the same inputs.
 *
 * The hero asks only three things — monthly spending, current age,
 * monthly savings — so the rest of the v2 inputs are documented
 * defaults, fixed here:
 *
 * 1. Retirement spending = essential spending = current spending.
 *    The hero asks one spending figure; v2 scores the three separately,
 *    so the hero assumes they are the same. A full-calculator user who
 *    splits them differently will get a different score by design.
 * 2. The hero does NOT ask about assets, CPF, property, debt or
 *    passive income, so every one of those inputs is passed as MISSING
 *    (null) — never as zero (calc-fix, 2026-12-05). The old mapping
 *    passed explicit zeros plus a S$500,000 lump sum assigned to ETFs;
 *    under the missing-state rules that fabricated an asset balance
 *    and produced a projected age from a capital figure the user never
 *    entered. Now the hero returns a provisional score, FI status
 *    "Insufficient Information" and an uncalculable projected age
 *    until the user provides assets in the full calculator. The hero's
 *    visual presentation of those states is a UI-phase job.
 * 3. Monthly savings IS the monthly investment contribution (the
 *    amount actually invested each month), passed through as
 *    `monthlyInvestmentContribution`. Annual income is derived as
 *    spending + savings — i.e. the hero treats the stated savings as
 *    the whole monthly surplus, so the contribution matches the
 *    surplus exactly and there is no mismatch to report.
 * 4. Withdrawal rate 4% — the v2 default; the hero has no
 *    withdrawal-rate control.
 * 5. Real return ≈ 2.91% — nominal 6% less inflation 3%, converted
 *    exactly as the wizard does: (1 + 0.06) / (1 + 0.03) − 1.
 * 6. No scenario income is provided, so Flexibility is provisional
 *    (supplementary — it does not block a definitive score, but the
 *    hero score is not definitive anyway: Financial Progress, Passive
 *    Income and Resilience are all incomplete).
 *
 * Assumption values (inflation, nominal return, longevity) are imported
 * from `config/freedom-assumptions.ts` (`FREEDOM_DEFAULTS`) — never
 * duplicated as literals — so a future assumption change cannot
 * silently desync the hero from the wizard.
 *
 * At the defaults (S$5,000 monthly spending, age 35, S$3,000 monthly
 * savings) the v2 engine gives a provisional score of 8 (only
 * Accumulation is calculable: 37.5% savings rate → 75 × 10%), Freedom
 * Number S$1,500,000, FI status Insufficient Information and no
 * projected Freedom Age. Those are the figures the hero shows on
 * first load — computed live from the engine, never hardcoded.
 */
import {
  DEFAULT_WITHDRAWAL_RATE,
  FREEDOM_DEFAULTS,
} from "../config/freedom-assumptions";
import {
  calculateFreedomScoreV2,
  type FreedomScoreV2Inputs,
  type FreedomScoreV2Result,
} from "./freedom-score-v2";

/** The three editable inputs and their defaults (the FIRE worked example). */
export const HERO_MINI_DEFAULTS = {
  monthlySpending: 5_000,
  currentAge: 35,
  monthlySavings: 3_000,
} as const;

export const HERO_MINI_RANGES = {
  // Monthly spending has NO maximum: the typed input accepts any value
  // >= min (see `unboundedInput` in the component), and the range
  // slider's max extends as the value grows (see `dynamicMax` there).
  // The `max` here is only the slider's starting drag range
  // (2,000–15,000) and the unit by which that range extends (5,000 at
  // a time, via `dynamicMaxBase` on the field).
  monthlySpending: { min: 2_000, max: 15_000, step: 500 },
  currentAge: { min: 25, max: 54, step: 1 },
  // Monthly savings has NO maximum: the typed input accepts any value
  // >= min, and the range slider's max extends as the value grows.
  // The `max` here is only the slider's starting drag range (0–10,000)
  // and the unit by which that range extends.
  monthlySavings: { min: 0, max: 10_000, step: 250 },
} as const;

// Fixed remainder of the hero example (returns / inflation /
// longevity as in config/freedom-assumptions.ts, imported — not
// literals — so the hero cannot drift from the wizard). Annual income is
// derived as spending + savings, so the monthly savings figure is both
// the surplus and the monthly investment contribution — the same
// derivation the wizard uses. NOTE: `returnDuring` has no v2 role (the
// v2 Freedom Number is expenses ÷ withdrawal rate, not a present
// value), so it is not part of the v2 mapping; it stays in
// FREEDOM_DEFAULTS for the FIRE calculator, which still uses it.
// NOTE (calc-fix): the old S$500,000 invested lump sum is gone — the
// hero never asks about assets, so no asset balance is fabricated.
export const HERO_MINI_FIXED = {
  targetFreedomAge: 55,
  inflation: FREEDOM_DEFAULTS.inflation,
  returnBefore: FREEDOM_DEFAULTS.returnBefore,
  longevityAge: FREEDOM_DEFAULTS.longevityAge,
} as const;

/** Real return from a nominal return + inflation, as the wizard does. */
export function heroRealReturn(): number {
  return (
    (1 + HERO_MINI_FIXED.returnBefore) / (1 + HERO_MINI_FIXED.inflation) - 1
  );
}

/**
 * Build the full v2 engine inputs for a set of hero values. All money
 * is annual, S$. `null` = not asked (missing); the hero passes MISSING
 * for every asset, CPF, property, debt and passive-income input it does
 * not ask about (calc-fix) — it never fabricates a zero balance or a
 * lump sum. Monthly savings is the monthly investment contribution.
 */
export function heroInputsForV2(
  annualSpending: number,
  currentAge: number,
  monthlySavings: number,
): FreedomScoreV2Inputs {
  const annualInvestment = monthlySavings * 12;
  return {
    currentAge,
    targetFreedomAge: HERO_MINI_FIXED.targetFreedomAge,
    longevityAge: HERO_MINI_FIXED.longevityAge,
    annualIncomeAfterTax: annualSpending + annualInvestment,
    monthlyInvestmentContribution: monthlySavings,
    annualRetirementExpenses: annualSpending,
    annualEssentialExpenses: annualSpending,
    annualCurrentExpenses: annualSpending,
    cash: null,
    savings: null,
    fixedDeposits: null,
    otherLiquidDeposits: null,
    sgStocks: null,
    overseasStocks: null,
    etfs: null,
    reits: null,
    bonds: null,
    unitTrusts: null,
    otherMarketableSecurities: null,
    cpf: {
      oa: null,
      sa: null,
      ra: null,
      ma: null,
      lifeMonthlyPayout: null,
      lifeCommencementAge: null,
    },
    properties: [],
    otherAssets: null,
    otherLiabilities: null,
    monthlyDebtPayments: null,
    bankInterest: null,
    bondInterest: null,
    sustainableDividends: null,
    sustainableReitDistributions: null,
    otherRecurringPassiveIncome: null,
    grossDistributions: null,
    returnOfCapital: null,
    withdrawalRate: DEFAULT_WITHDRAWAL_RATE,
    realReturnBeforeFreedom: heroRealReturn(),
    scenarioIncomes: {},
    selectedScenario: "complete-retirement",
  };
}

export interface HeroSnapshot {
  score: number;
  freedomNumber: number;
  freedomAge: number | null;
}

/** Live snapshot for a set of hero values, straight from the v2 engine. */
export function heroSnapshot(
  annualSpending: number,
  currentAge: number,
  monthlySavings: number,
): HeroSnapshot {
  const result = calculateFreedomScoreV2(
    heroInputsForV2(annualSpending, currentAge, monthlySavings),
  );
  return {
    score: result.score.total,
    freedomNumber: result.freedomNumber.value ?? 0,
    freedomAge: result.projectedFreedomAge.age,
  };
}

/** Full v2 result for a set of hero values (for tests and debugging). */
export function heroResultV2(
  annualSpending: number,
  currentAge: number,
  monthlySavings: number,
): FreedomScoreV2Result {
  return calculateFreedomScoreV2(
    heroInputsForV2(annualSpending, currentAge, monthlySavings),
  );
}
