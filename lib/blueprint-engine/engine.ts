/**
 * Freedom Blueprint monthly projection engine (PRD §4, MVP-PLAN §3.1).
 *
 * Model — nominal cash flows throughout (stated choice):
 * - Expenses grow at the inflation assumption, monthly.
 * - Investable assets grow at the nominal return assumption, monthly:
 *   (1 + annual)^(1/12) - 1. `returnBefore` while anyone is working,
 *   `returnDuring` once everyone has retired.
 * - CPF balances grow at the nominal `cpfGrowthRate` assumption, monthly.
 * - Real returns are derived, never assumed directly; the simulation
 *   itself works in nominal dollars. FI targets are in today's dollars
 *   (annual spending / withdrawal rate) and are therefore directly
 *   comparable with today's eligible assets.
 *
 * Monthly mechanics (see METHODOLOGY.md for the full statement):
 * - Contributions while working = employment/business income + other
 *   income - inflation-adjusted expenses - debt repayments, floored at
 *   0. A negative working cash flow contributes 0 that month rather
 *   than drawing down assets (MVP simplification, stated in
 *   METHODOLOGY.md). Stated monthly savings/investment figures are
 *   informational in the baseline; the Accelerator's save-more lever
 *   models investing more (see accelerator.ts).
 * - Debt: each liability accrues interest monthly and is reduced by
 *   its repayment; when the balance hits 0 the repayment stops and
 *   frees cash flow. Repayment continues past the stated remaining
 *   tenure until the balance is 0 — a leftover balance is never
 *   forgiven at tenure end, and a 0 repayment leaves the balance
 *   outstanding, growing with interest.
 * - Retirement withdrawals (once everyone has retired) = expenses -
 *   retirement income (CPF LIFE from its start age, other retirement
 *   income, part-time income, plus passive income). Withdrawals draw
 *   down eligible assets; if they are exhausted, the simulation fails.
 * - CPF/other income start dates are honoured. Property proceeds are
 *   added only when `include` is true, at the stated age, at the end
 *   of that month (so they earn no growth in the arrival month).
 * - Lump sums are added the same way.
 *
 * Freedom Date definition (PRD §4E): the earliest retirement date
 * (month precision) at which the FULL simulation — accumulation to
 * that date, then decumulation to longevity — never runs out of
 * eligible assets. Retirement dates shift together: each person's
 * retirement month is their target freedom age plus a common shift in
 * months, so partners keep different retirement dates (PRD §4F). The
 * household freedom date is the month the LAST person retires under
 * that shift. If no shift works within the horizon (leaving at least
 * 12 months of retirement), the result is exactly
 * "Not reached within current projection" — never a fabricated date.
 *
 * Deterministic: no Date.now, no randomness, no network, no AI. The
 * calendar reference is the explicit `asOf` input.
 *
 * This is arithmetic on the user's own assumptions, not advice. All
 * outputs are illustrative projections. All money is in SGD.
 */

import { monthlyRate, cpfEligibleAmount } from "./cpf";
import {
  METHODOLOGY_VERSION,
  NOT_REACHED,
  MIN_RETIREMENT_MONTHS,
  CPF_ACCESSIBILITY_AGE,
} from "./methodology";
import { scoreBlueprint, type BlueprintScore } from "./score";
import type {
  Asset,
  AssetKind,
  BlueprintInputs,
  Liability,
} from "./types";
import { validateBlueprintInputs, type ValidationError } from "./validate";
import { MAX_MONEY_INPUT } from "../money-limits";

/** Asset kinds that count as investable financial assets (excl. CPF, excl. property). */
const INVESTABLE_KINDS: ReadonlySet<AssetKind> = new Set([
  "cash",
  "fixed-deposit",
  "stocks-etfs",
  "bonds",
  "unit-trusts",
  "reits",
]);

export type CalculationOutcome =
  | { ok: true; result: BlueprintResult }
  | { ok: false; errors: ValidationError[] };

export interface FreedomDate {
  year: number;
  month: number;
  /** "YYYY-MM". */
  label: string;
}

export interface PassiveCoverage {
  /** Annual actual passive income, S$. */
  annualActual: number;
  /** Annual estimated passive income, S$. */
  annualEstimated: number;
  /** Annual future income (future passive + other retirement income + CPF LIFE estimate), S$. */
  annualFuture: number;
  /** Actual / annual desired retirement spending. */
  actualRatio: number;
  /** Estimated / annual desired retirement spending. */
  estimatedRatio: number;
  /** Future / annual desired retirement spending. */
  futureRatio: number;
  /** (Actual + estimated + future) / annual desired retirement spending. */
  totalRatio: number;
  /** (Actual + estimated) / annual desired retirement spending — the reliable part. */
  reliableRatio: number;
}

export interface DecumulationOutcome {
  /** True when the freedom-date simulation reaches longevity with assets remaining. */
  survivesToLongevity: boolean;
  /** Eligible assets at the oldest person's longevity age, S$ (baseline run when not reached). */
  assetsAtLongevity: number | null;
  /** Month offset (from asOf) at which assets ran out, or null. */
  shortfallMonth: number | null;
}

export interface ProjectionPoint {
  /** Age of the first person. */
  age: number;
  /** Eligible assets at that birthday, S$. */
  eligibleAssets: number;
}

export interface BlueprintResult {
  methodologyVersion: string;
  /** Sanitised inputs the result was computed from. */
  inputs: BlueprintInputs;
  asOf: BlueprintInputs["asOf"];
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  /** Liquid financial assets excluding CPF and property, S$. */
  investableAssets: number;
  /** Investable assets + CPF eligible at the current age(s), S$ (gross). */
  retirementAccessibleAssets: number;
  /** Non-mortgage liability balances (car, personal, card, other), S$.
   * The mortgage is excluded: the home is not in accessible assets,
   * so netting the mortgage here would double-count it. */
  nonMortgageLiabilities: number;
  /** retirementAccessibleAssets minus nonMortgageLiabilities — the
   * capital FI progress is measured on, so borrowing to invest does
   * not raise the score. Can be negative. */
  netRetirementAccessibleAssets: number;
  /** CPF eligible at the current age(s), S$. */
  cpfEligibleNow: number;
  /** Owner-occupied primary-residence value — in net worth, NOT investable. */
  primaryResidenceValue: number;
  /** Essential monthly spending (household total), S$. */
  essentialMonthlySpending: number;
  /** Desired monthly spending (household total), S$. */
  desiredMonthlySpending: number;
  /** Annual essential spending / withdrawal rate, S$. */
  fiTargetEssential: number;
  /** Annual desired spending / withdrawal rate, S$. */
  fiTargetDesired: number;
  /** Eligible retirement assets / essential FI target (uncapped ratio). */
  fiProgressEssential: number;
  /** Eligible retirement assets / desired FI target (uncapped ratio). */
  fiProgressDesired: number;
  passiveCoverage: PassiveCoverage;
  /**
   * Months of essential spending covered by cash + fixed deposits,
   * capped at EMERGENCY_MONTHS_CAP so the result always serialises
   * (Infinity would JSON-null). Essential spending of 0 with cash
   * held is the cap (nothing to cover, cash in hand — resilience is
   * full, with no cliff versus essential spending of S$1);
   * essential 0 with no cash is 0.
   */
  emergencyMonths: number | null;
  /** Effective monthly contribution at the plan start, S$ (cash-flow surplus, floored at 0). */
  currentMonthlyContribution: number;
  /** Stated monthly savings / investment, echoed for the report. */
  statedMonthlySavings: number;
  statedMonthlyInvestment: number;
  /** Freedom date, or null when not reached. */
  freedomDate: FreedomDate | null;
  /** "YYYY-MM", or exactly "Not reached within current projection". */
  freedomDateLabel: string;
  /** Months from asOf to the freedom date, or null when not reached. */
  freedomMonthsFromAsOf: number | null;
  /** Eligible assets at the freedom date, S$, or null when not reached. */
  assetsAtFreedom: number | null;
  /** Eligible assets at the (primary) target freedom age under the baseline plan, S$. */
  projectedAssetsAtTargetAge: number;
  decumulation: DecumulationOutcome;
  /** Yearly eligible-asset projection under the baseline plan. */
  projection: ProjectionPoint[];
  /** Four-component Blueprint Freedom Score — an educational MyMoneyDecoder indicator. */
  score: BlueprintScore;
}

/** Round an age to whole years (sanitisation). */
const roundAge = (value: number): number => Math.round(value);

/**
 * Sanitise raw inputs. Only safe corrections are made here:
 * ages are rounded to whole years, remaining months to whole
 * months, and asset/liability money fields are clamped to the
 * shared S$1 billion per-field cap (lib/money-limits.ts) so a typed
 * 1e308 cannot overflow to Infinity. Other negative amounts and
 * out-of-range rates are NOT corrected — `validateBlueprintInputs`
 * reports them as errors instead.
 */
export function sanitizeBlueprintInputs(
  raw: BlueprintInputs,
): BlueprintInputs {
  const roundOptionalAge = (
    value: number | undefined,
  ): number | undefined =>
    value === undefined ? undefined : roundAge(value);
  return {
    asOf: {
      year: Math.round(raw.asOf.year),
      month: Math.round(raw.asOf.month),
    },
    persons: raw.persons.map((person) => ({
      ...person,
      age: roundAge(person.age),
      targetFreedomAge: roundAge(person.targetFreedomAge),
      longevityAge: roundAge(person.longevityAge),
      cpf: {
        ...person.cpf,
        lifeStartAge: roundAge(person.cpf.lifeStartAge),
      },
      retirement: {
        ...person.retirement,
        partTimeEndAge: roundOptionalAge(person.retirement.partTimeEndAge),
      },
    })),
    assets: raw.assets.map((asset) => ({
      ...asset,
      // Upper cap only: negatives stay for validation to report.
      value: Number.isFinite(asset.value)
        ? Math.min(asset.value, MAX_MONEY_INPUT)
        : MAX_MONEY_INPUT,
      accessibilityAge: roundOptionalAge(asset.accessibilityAge),
    })),
    liabilities: raw.liabilities.map((liability) => ({
      ...liability,
      balance: Number.isFinite(liability.balance)
        ? Math.min(liability.balance, MAX_MONEY_INPUT)
        : MAX_MONEY_INPUT,
      monthlyRepayment: Number.isFinite(liability.monthlyRepayment)
        ? Math.min(liability.monthlyRepayment, MAX_MONEY_INPUT)
        : MAX_MONEY_INPUT,
      remainingMonths: Math.round(liability.remainingMonths),
    })),
    income: raw.income.map((line) => ({
      ...line,
      startAge: roundOptionalAge(line.startAge),
      endAge: roundOptionalAge(line.endAge),
    })),
    expenses: raw.expenses.map((line) => ({ ...line })),
    savings: {
      monthlySavings: raw.savings.monthlySavings,
      monthlyInvestment: raw.savings.monthlyInvestment,
      lumpSums: raw.savings.lumpSums.map((lump) => ({
        ...lump,
        atAge: roundAge(lump.atAge),
      })),
      futureIncomeChanges: raw.savings.futureIncomeChanges.map((line) => ({
        ...line,
        startAge: roundOptionalAge(line.startAge),
        endAge: roundOptionalAge(line.endAge),
      })),
    },
    assumptions: {
      ...raw.assumptions,
      propertyProceeds: raw.assumptions.propertyProceeds.map((proceeds) => ({
        ...proceeds,
        atAge: roundAge(proceeds.atAge),
      })),
    },
  };
}

export function totalAssets(inputs: BlueprintInputs): number {
  return inputs.assets.reduce((sum, asset) => sum + asset.value, 0);
}

export function totalLiabilities(inputs: BlueprintInputs): number {
  return inputs.liabilities.reduce((sum, liability) => sum + liability.balance, 0);
}

/** Balances of every liability except the mortgage. */
export function nonMortgageLiabilities(inputs: BlueprintInputs): number {
  return inputs.liabilities
    .filter((liability) => liability.kind !== "mortgage")
    .reduce((sum, liability) => sum + liability.balance, 0);
}

/** Emergency-months ceiling (10 years) — resilience is full at 12. */
export const EMERGENCY_MONTHS_CAP = 120;

export function netWorth(inputs: BlueprintInputs): number {
  return totalAssets(inputs) - totalLiabilities(inputs);
}

export function isInvestableAsset(asset: Asset): boolean {
  if (INVESTABLE_KINDS.has(asset.kind)) return true;
  return asset.kind === "other" && asset.liquidity === "liquid";
}

/** Liquid financial assets, excluding CPF and property. */
export function investableAssets(inputs: BlueprintInputs): number {
  return inputs.assets
    .filter(isInvestableAsset)
    .reduce((sum, asset) => sum + asset.value, 0);
}

/** CPF eligible as retirement assets at the persons' current ages. */
export function cpfEligibleNow(inputs: BlueprintInputs): number {
  return inputs.persons.reduce(
    (sum, person) => sum + cpfEligibleAmount(person.cpf, person.age),
    0,
  );
}

/** Investable assets plus CPF eligible now. Primary residence and investment property excluded. */
export function retirementAccessibleAssets(inputs: BlueprintInputs): number {
  return investableAssets(inputs) + cpfEligibleNow(inputs);
}

export function primaryResidenceValue(inputs: BlueprintInputs): number {
  return inputs.assets
    .filter((asset) => asset.kind === "primary-residence")
    .reduce((sum, asset) => sum + asset.value, 0);
}

/** Asset totals by owner, for no-double-counting checks: per-person and shared. */
export function assetTotalsByOwner(inputs: BlueprintInputs): {
  perPerson: Record<string, number>;
  shared: number;
} {
  const perPerson: Record<string, number> = {};
  let shared = 0;
  for (const asset of inputs.assets) {
    if (asset.owner === "shared") {
      shared += asset.value;
    } else {
      perPerson[asset.owner] = (perPerson[asset.owner] ?? 0) + asset.value;
    }
  }
  return { perPerson, shared };
}

export function totalEssentialMonthly(inputs: BlueprintInputs): number {
  return inputs.expenses.reduce((sum, line) => sum + line.monthlyEssential, 0);
}

export function totalDesiredMonthly(inputs: BlueprintInputs): number {
  return inputs.expenses.reduce((sum, line) => sum + line.monthlyDesired, 0);
}

/** Months from the plan start until a person reaches `targetAge`. */
export function monthsToAge(personAge: number, targetAge: number): number {
  return Math.max(0, Math.round((targetAge - personAge) * 12));
}

/** Projection horizon in months: to the oldest person's longevity age. */
export function horizonMonths(inputs: BlueprintInputs): number {
  return Math.max(
    ...inputs.persons.map((person) =>
      monthsToAge(person.age, person.longevityAge),
    ),
  );
}

export function addMonths(
  asOf: BlueprintInputs["asOf"],
  months: number,
): { year: number; month: number } {
  const total = (asOf.year * 12 + (asOf.month - 1) + months) % 12;
  const year = Math.floor((asOf.year * 12 + (asOf.month - 1) + months) / 12);
  return { year, month: total + 1 };
}

function formatYearMonth(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

/** Age in years (fractional) of a person at month offset `m`. */
function ageAtMonth(personAge: number, m: number): number {
  return personAge + m / 12;
}

function ownerIndex(
  inputs: BlueprintInputs,
  owner: string,
): number | null {
  if (owner === "shared") return null;
  const index = inputs.persons.findIndex((person) => person.id === owner);
  return index >= 0 ? index : null;
}

/**
 * Total income in month `m` (0-based from asOf) given each person's
 * retirement month. Employment/business income stops at retirement;
 * CPF LIFE starts at its start age; part-time income runs from
 * retirement to its end age; passive income runs within its age
 * window; 'other-retirement' lines start at the owner's target
 * freedom age unless a start age is given.
 */
export function incomeAtMonth(
  inputs: BlueprintInputs,
  m: number,
  retireMonths: number[],
): number {
  let income = 0;
  inputs.persons.forEach((person, i) => {
    const age = ageAtMonth(person.age, m);
    const retired = m >= retireMonths[i];
    const alive = m < monthsToAge(person.age, person.longevityAge);
    // Employment/business income stops at retirement AND at the
    // person's longevity age — a person past longevity earns nothing,
    // even if a partner's longer horizon keeps the simulation running
    // and this person's retirement month was set beyond it.
    if (!retired && alive) {
      income += person.employmentIncomeMonthly + person.businessIncomeMonthly;
    }
    // Full retirement means no part-time income, whatever figure was
    // entered (mapping also zeroes it — this gate is the engine's own
    // guarantee for direct callers).
    if (retired && alive && person.retirement.mode === "partial") {
      const endAge = person.retirement.partTimeEndAge ?? person.longevityAge;
      if (age < endAge) income += person.retirement.partTimeIncomeMonthly;
    }
    if (
      alive &&
      person.cpf.lifeEstimateMonthly > 0 &&
      age >= person.cpf.lifeStartAge
    ) {
      income += person.cpf.lifeEstimateMonthly;
    }
  });

  const allLines = [...inputs.income, ...inputs.savings.futureIncomeChanges];
  for (const line of allLines) {
    const idx = ownerIndex(inputs, line.owner);
    // Reference person for shared lines is the first person.
    const ref = idx === null ? inputs.persons[0] : inputs.persons[idx];
    const age = ageAtMonth(ref.age, m);
    const defaultStart =
      line.kind === "other-retirement" ? ref.targetFreedomAge : -Infinity;
    const startAge = line.startAge ?? defaultStart;
    const endAge = line.endAge ?? ref.longevityAge;
    if (age >= startAge && age < endAge) income += line.monthlyAmount;
  }
  return income;
}

/** Inflation-adjusted household desired spending in month `m`. */
export function expensesAtMonth(inputs: BlueprintInputs, m: number): number {
  const growth = Math.pow(1 + inputs.assumptions.inflation, m / 12);
  return totalDesiredMonthly(inputs) * growth;
}

export interface SimulationOptions {
  /** Extra monthly investment while working (Accelerator save-more lever). */
  extraMonthlyContribution?: number;
}

export interface SimulationResult {
  /** Month offset at which eligible assets ran out, or null when the plan survives to longevity. */
  failedMonth: number | null;
  /** End-of-month eligible assets for every simulated month. */
  eligibleByMonth: number[];
  horizonMonths: number;
}

/**
 * Month-by-month simulation from the plan start to the oldest
 * person's longevity age, with the given retirement month per person.
 */
export function simulate(
  inputs: BlueprintInputs,
  retireMonths: number[],
  options: SimulationOptions = {},
): SimulationResult {
  const horizon = horizonMonths(inputs);
  const extra = options.extraMonthlyContribution ?? 0;
  let portfolio = investableAssets(inputs);
  const cpfOa = inputs.persons.map((person) => person.cpf.oa);
  const cpfSa = inputs.persons.map((person) => person.cpf.saRa);
  const annuitised = inputs.persons.map(() => false);
  const debts: { balance: number; liability: Liability }[] =
    inputs.liabilities.map((liability) => ({
      balance: liability.balance,
      liability,
    }));
  const eligibleByMonth: number[] = [];
  let failedMonth: number | null = null;

  const eligibleTotal = (m: number): number => {
    let total = portfolio;
    inputs.persons.forEach((person, i) => {
      if (ageAtMonth(person.age, m) >= CPF_ACCESSIBILITY_AGE) {
        total += cpfOa[i] + cpfSa[i];
      }
    });
    return total;
  };

  for (let m = 0; m < horizon; m += 1) {
    const allRetired = retireMonths.every((r) => m >= r);
    const growthRate = allRetired
      ? inputs.assumptions.returnDuring
      : inputs.assumptions.returnBefore;
    const growthMonthly = monthlyRate(growthRate);
    const cpfMonthly = monthlyRate(inputs.assumptions.cpfGrowthRate);
    portfolio *= 1 + growthMonthly;
    for (let i = 0; i < inputs.persons.length; i += 1) {
      cpfOa[i] *= 1 + cpfMonthly;
      cpfSa[i] *= 1 + cpfMonthly;
      // CPF LIFE start: the SA/RA balance is annuitised — it leaves
      // the asset pool and the monthly payout begins (no double count).
      const person = inputs.persons[i];
      if (
        !annuitised[i] &&
        person.cpf.lifeEstimateMonthly > 0 &&
        m >= monthsToAge(person.age, person.cpf.lifeStartAge)
      ) {
        cpfSa[i] = 0;
        annuitised[i] = true;
      }
    }

    const income = incomeAtMonth(inputs, m, retireMonths);
    const expenses = expensesAtMonth(inputs, m);
    let debtPaid = 0;
    for (const debt of debts) {
      const { liability } = debt;
      // Repayment continues past the stated remaining tenure until
      // the balance reaches 0: a leftover balance at tenure end is
      // NOT forgiven. A repayment of 0 with a balance outstanding
      // leaves the balance in place, growing with interest. The loop
      // is bounded by the projection horizon, so this always
      // terminates.
      if (debt.balance > 0) {
        const due = debt.balance * (1 + liability.annualRate / 12);
        const payment = Math.min(liability.monthlyRepayment, due);
        debt.balance = due - payment;
        debtPaid += payment;
      }
    }
    const netCashFlow = income - expenses - debtPaid;

    if (!allRetired) {
      // Accumulation: contributions are the cash-flow surplus, floored
      // at 0. A negative working cash flow contributes 0 (it does not
      // draw down assets in the MVP — see METHODOLOGY.md).
      if (netCashFlow > 0) portfolio += netCashFlow;
      if (extra > 0) portfolio += extra;
    } else {
      // Decumulation: withdrawals draw down eligible assets.
      if (netCashFlow >= 0) {
        portfolio += netCashFlow;
      } else {
        let need = -netCashFlow;
        const fromPortfolio = Math.min(portfolio, need);
        portfolio -= fromPortfolio;
        need -= fromPortfolio;
        for (let i = 0; i < inputs.persons.length && need > 0; i += 1) {
          if (ageAtMonth(inputs.persons[i].age, m) < CPF_ACCESSIBILITY_AGE) continue;
          const fromOa = Math.min(cpfOa[i], need);
          cpfOa[i] -= fromOa;
          need -= fromOa;
          const fromSa = Math.min(cpfSa[i], need);
          cpfSa[i] -= fromSa;
          need -= fromSa;
        }
        if (need > 0.01) {
          failedMonth = m;
          eligibleByMonth.push(eligibleTotal(m));
          break;
        }
      }
    }

    // Lump sums and explicitly planned property proceeds arrive at the
    // end of the month, so they earn no growth in the arrival month.
    const firstAge = inputs.persons[0].age;
    for (const lump of inputs.savings.lumpSums) {
      if (m === monthsToAge(firstAge, lump.atAge)) portfolio += lump.amount;
    }
    for (const proceeds of inputs.assumptions.propertyProceeds) {
      if (proceeds.include && m === monthsToAge(firstAge, proceeds.atAge)) {
        portfolio += proceeds.amount;
      }
    }

    eligibleByMonth.push(eligibleTotal(m));
  }

  return { failedMonth, eligibleByMonth, horizonMonths: horizon };
}

/** Eligible assets at a month offset, clamped into the simulated range. */
function eligibleAtMonth(sim: SimulationResult, m: number): number {
  if (sim.eligibleByMonth.length === 0) return 0;
  const index = Math.min(Math.max(m, 0), sim.eligibleByMonth.length - 1);
  return sim.eligibleByMonth[index];
}

export interface FreedomSearchResult {
  /** Common shift in months applied to every person's target freedom age. */
  shiftMonths: number;
  retireMonths: number[];
  /** Months from asOf to the household freedom date (last person to retire). */
  freedomMonthOffset: number;
  simulation: SimulationResult;
}

/**
 * Earliest shift (months, may be negative = earlier than target)
 * under which the full simulation survives to longevity. Returns
 * null when no shift works within the horizon.
 */
export function findFreedom(
  inputs: BlueprintInputs,
  options: SimulationOptions = {},
): FreedomSearchResult | null {
  const targetMonths = inputs.persons.map((person) =>
    monthsToAge(person.age, person.targetFreedomAge),
  );
  const horizon = horizonMonths(inputs);
  const latestRetireMonth = horizon - MIN_RETIREMENT_MONTHS;
  const earliestShift = -Math.min(...targetMonths);
  const latestShift = latestRetireMonth - Math.max(...targetMonths);
  for (let shift = earliestShift; shift <= latestShift; shift += 1) {
    const retireMonths = targetMonths.map((r) => r + shift);
    const simulation = simulate(inputs, retireMonths, options);
    if (simulation.failedMonth === null) {
      return {
        shiftMonths: shift,
        retireMonths,
        freedomMonthOffset: Math.max(...retireMonths),
        simulation,
      };
    }
  }
  return null;
}

function passiveCoverage(inputs: BlueprintInputs): PassiveCoverage {
  const annualDesired = totalDesiredMonthly(inputs) * 12;
  let annualActual = 0;
  let annualEstimated = 0;
  let annualFuture = 0;
  const passiveKinds = new Set(["dividends", "interest", "rental", "other-passive"]);
  for (const line of inputs.income) {
    if (passiveKinds.has(line.kind)) {
      const annual = line.monthlyAmount * 12;
      if (line.reliability === "actual") annualActual += annual;
      else if (line.reliability === "estimated") annualEstimated += annual;
      else annualFuture += annual;
    } else if (line.kind === "other-retirement") {
      // Future retirement income.
      annualFuture += line.monthlyAmount * 12;
    }
  }
  for (const line of inputs.savings.futureIncomeChanges) {
    annualFuture += line.monthlyAmount * 12;
  }
  for (const person of inputs.persons) {
    if (person.cpf.lifeEstimateMonthly > 0) {
      annualFuture += person.cpf.lifeEstimateMonthly * 12;
    }
  }
  // Desired spending of 0 must not default coverage to 100% — there
  // is no spending figure to cover, so the ratio is 0, not 1.
  const ratio = (amount: number): number =>
    annualDesired > 0 ? amount / annualDesired : 0;
  return {
    annualActual,
    annualEstimated,
    annualFuture,
    actualRatio: ratio(annualActual),
    estimatedRatio: ratio(annualEstimated),
    futureRatio: ratio(annualFuture),
    totalRatio: ratio(annualActual + annualEstimated + annualFuture),
    reliableRatio: ratio(annualActual + annualEstimated),
  };
}

/**
 * Main entry point. Returns `{ ok: true, result }` on valid inputs,
 * or `{ ok: false, errors }` listing every validation problem.
 * `options.extraMonthlyContribution` (Accelerator save-more lever)
 * adds an extra monthly investment while working; it is 0 in the
 * baseline calculation.
 */
export function calculateBlueprint(
  rawInputs: BlueprintInputs,
  options: SimulationOptions = {},
): CalculationOutcome {
  const errors = validateBlueprintInputs(rawInputs);
  if (errors.length > 0) return { ok: false, errors };
  const inputs = sanitizeBlueprintInputs(rawInputs);

  const totalA = totalAssets(inputs);
  const totalL = totalLiabilities(inputs);
  const investable = investableAssets(inputs);
  const cpfNow = cpfEligibleNow(inputs);
  const accessible = investable + cpfNow;
  // FI progress is measured on capital NET of non-mortgage debt:
  // borrowing to invest must not raise the score. The mortgage is
  // not netted (the home is not in accessible assets) and every
  // liability is still serviced in the monthly simulation, so the
  // trajectory component sees the repayment stream as before.
  const nonMortgage = nonMortgageLiabilities(inputs);
  const netAccessible = accessible - nonMortgage;
  const essentialMonthly = totalEssentialMonthly(inputs);
  const desiredMonthly = totalDesiredMonthly(inputs);
  const annualDesired = desiredMonthly * 12;
  const annualEssential = essentialMonthly * 12;
  const withdrawalRate = inputs.assumptions.withdrawalRate;
  const fiTargetEssential =
    annualEssential > 0 ? annualEssential / withdrawalRate : 0;
  const fiTargetDesired =
    annualDesired > 0 ? annualDesired / withdrawalRate : 0;
  // A zero FI target (zero spending) must not default progress to
  // 100%: with no spending figure entered there is nothing to be
  // funded against, so progress is 0. (The questionnaire also
  // requires a desired-spending total above 0.)
  const fiProgressEssential =
    fiTargetEssential > 0 ? netAccessible / fiTargetEssential : 0;
  const fiProgressDesired =
    fiTargetDesired > 0 ? netAccessible / fiTargetDesired : 0;
  const coverage = passiveCoverage(inputs);

  const liquidCash = inputs.assets
    .filter((asset) => asset.kind === "cash" || asset.kind === "fixed-deposit")
    .reduce((sum, asset) => sum + asset.value, 0);
  // Essential 0 with cash held: months covered is unbounded
  // (resilience full) — the same answer essential S$1 with any
  // meaningful cash gives, so there is no cliff at 0. Essential 0
  // with no cash is 0 months, matching essential S$1 with no cash.
  const emergencyMonths = Math.min(
    EMERGENCY_MONTHS_CAP,
    essentialMonthly > 0
      ? liquidCash / essentialMonthly
      : liquidCash > 0
        ? EMERGENCY_MONTHS_CAP
        : 0,
  );

  const targetMonths = inputs.persons.map((person) =>
    monthsToAge(person.age, person.targetFreedomAge),
  );
  const targetMonthOffset = Math.max(...targetMonths);
  const horizon = horizonMonths(inputs);

  // Baseline: everyone retires at their own target freedom age.
  const baseline = simulate(inputs, targetMonths, options);
  const projectedAssetsAtTargetAge =
    targetMonthOffset > 0
      ? eligibleAtMonth(baseline, targetMonthOffset - 1)
      : accessible;

  // Yearly projection, measured at each birthday of the first person.
  const first = inputs.persons[0];
  const projection: ProjectionPoint[] = [];
  for (let age = first.age; age <= first.longevityAge; age += 1) {
    const monthIndex = (age - first.age) * 12 - 1;
    projection.push({
      age,
      eligibleAssets:
        age === first.age ? accessible : eligibleAtMonth(baseline, monthIndex),
    });
  }

  const freedom = findFreedom(inputs, options);
  let freedomDate: FreedomDate | null = null;
  let freedomDateLabel = NOT_REACHED;
  let freedomMonthsFromAsOf: number | null = null;
  let assetsAtFreedom: number | null = null;
  let decumulation: DecumulationOutcome;
  if (freedom !== null) {
    const { year, month } = addMonths(inputs.asOf, freedom.freedomMonthOffset);
    freedomDate = { year, month, label: formatYearMonth(year, month) };
    freedomDateLabel = freedomDate.label;
    freedomMonthsFromAsOf = freedom.freedomMonthOffset;
    assetsAtFreedom =
      freedom.freedomMonthOffset > 0
        ? eligibleAtMonth(freedom.simulation, freedom.freedomMonthOffset - 1)
        : accessible;
    const lastEligible =
      freedom.simulation.eligibleByMonth[
        freedom.simulation.eligibleByMonth.length - 1
      ] ?? null;
    decumulation = {
      survivesToLongevity: freedom.simulation.failedMonth === null,
      assetsAtLongevity: lastEligible,
      shortfallMonth: freedom.simulation.failedMonth,
    };
  } else {
    const lastEligible =
      baseline.eligibleByMonth[baseline.eligibleByMonth.length - 1] ?? null;
    decumulation = {
      survivesToLongevity: false,
      assetsAtLongevity: lastEligible,
      shortfallMonth: baseline.failedMonth,
    };
  }

  // Effective monthly contribution at the plan start.
  const monthZeroIncome = incomeAtMonth(inputs, 0, targetMonths);
  const monthZeroExpenses = expensesAtMonth(inputs, 0);
  let monthZeroDebt = 0;
  for (const liability of inputs.liabilities) {
    // A balance outstanding is repaid even at/past the stated tenure
    // (see simulate) — the month-zero contribution must agree.
    if (liability.balance > 0) {
      const due = liability.balance * (1 + liability.annualRate / 12);
      monthZeroDebt += Math.min(liability.monthlyRepayment, due);
    }
  }
  const currentMonthlyContribution = Math.max(
    0,
    monthZeroIncome - monthZeroExpenses - monthZeroDebt,
  );

  const score = scoreBlueprint({
    fiProgress: fiProgressDesired,
    passiveCoverage: coverage.reliableRatio,
    emergencyMonths,
    freedomMonthsFromAsOf,
    targetMonthOffset,
    horizonMonths: horizon,
  });

  return {
    ok: true,
    result: {
      methodologyVersion: METHODOLOGY_VERSION,
      inputs,
      asOf: inputs.asOf,
      totalAssets: totalA,
      totalLiabilities: totalL,
      netWorth: totalA - totalL,
      investableAssets: investable,
      retirementAccessibleAssets: accessible,
      nonMortgageLiabilities: nonMortgage,
      netRetirementAccessibleAssets: netAccessible,
      cpfEligibleNow: cpfNow,
      primaryResidenceValue: primaryResidenceValue(inputs),
      essentialMonthlySpending: essentialMonthly,
      desiredMonthlySpending: desiredMonthly,
      fiTargetEssential,
      fiTargetDesired,
      fiProgressEssential,
      fiProgressDesired,
      passiveCoverage: coverage,
      emergencyMonths,
      currentMonthlyContribution,
      statedMonthlySavings: inputs.savings.monthlySavings,
      statedMonthlyInvestment: inputs.savings.monthlyInvestment,
      freedomDate,
      freedomDateLabel,
      freedomMonthsFromAsOf,
      assetsAtFreedom,
      projectedAssetsAtTargetAge,
      decumulation,
      projection,
      score,
    },
  };
}
