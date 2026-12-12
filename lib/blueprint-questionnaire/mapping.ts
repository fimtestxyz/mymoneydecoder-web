/**
 * Questionnaire → engine mapping.
 *
 * `buildBlueprintInputs` converts a `QuestionnaireState` into the
 * `BlueprintInputs` the Phase 1 engine consumes. It is the ONLY place
 * that conversion happens, so the review screen, the PDF (Phase 3)
 * and any later caller all compute from the same result object.
 *
 * Rules (each is a deliberate, documented decision — see
 * PHASE2-MAPPING.md §1.6/§2 for the gaps they close):
 *
 * - CPF mirror (the Phase 1 follow-up): the questionnaire collects
 *   ONE CPF input per person per account (OA amount, SA/RA amount).
 *   This function writes that single input to BOTH `Person.cpf`
 *   (the engine's source of truth for growth/eligibility/
 *   annuitisation) AND the `cpf-oa` / `cpf-sa-ra` `Asset` entries
 *   (which carry CPF into total assets / net worth). `checkCpfMirror`
 *   asserts the two agree; the engine itself never cross-checks
 *   them, so this layer is the guarantee.
 * - Ownership: individual mode — every line is owned by `person-1`.
 *   Household mode — the questionnaire asks owner per line (person-1
 *   / person-2 / shared). Shared lines are counted ONCE by the
 *   engine; nothing is ever split by an invented proportion.
 * - Other active income has no engine line kind: it is folded into
 *   that person's `employmentIncomeMonthly` (both stop at
 *   retirement). Business income after retirement has no engine
 *   slot: it is added to `partTimeIncomeMonthly` (the only
 *   post-retirement working income the engine models).
 * - Expenses: one `ExpenseLine` per category with a non-zero figure.
 *   A category with a desired figure but no essential figure counts
 *   fully as essential (the free calculator's convention: desired
 *   defaults to current spending, and essential defaults to the same
 *   figure). Desired is the TOTAL figure and must be >= essential.
 *   Household expenses are one shared set of categories (owner
 *   "shared"); individual expenses are owned by `person-1`.
 * - Liabilities with a zero/empty balance are omitted entirely:
 *   their terms are required only when the liability exists, so an
 *   omitted liability has no terms to get wrong.
 * - Stated monthly savings/investment are passed through as stated
 *   (informational in the baseline — the engine derives the actual
 *   contribution from cash flow; see METHODOLOGY.md §6). The free
 *   calculator's derived `annualInvestment` is never copied here.
 * - `null` (not entered) coerces to 0 here. Callers MUST validate
 *   first (validation.ts) — this coercion is a safety net for
 *   optional fields, not a substitute for required-field checks.
 * - `asOf` is supplied by the caller from the client date at
 *   calculation time (the engine never reads the system clock).
 */

import { BLUEPRINT_DEFAULTS } from "../../config/blueprint-assumptions";
import type {
  AsOf,
  Asset,
  BlueprintInputs,
  ExpenseLine,
  IncomeLine,
  Liability,
  Person,
} from "../blueprint-engine/types";
import { SHARED_OWNER } from "../blueprint-engine/types";
import type {
  MoneyValue,
  OwnerChoice,
  QuestionnaireState,
} from "./types";
import { defaultPersonDraft } from "./types";
import { BLUEPRINT_EXPENSE_CATEGORIES } from "../../config/blueprint-assumptions";

export const PERSON_1_ID = "person-1";
export const PERSON_2_ID = "person-2";

function value(money: MoneyValue): number {
  return typeof money === "number" && Number.isFinite(money) ? money : 0;
}

function ownerFor(choice: OwnerChoice, individual: boolean): string {
  if (individual) return PERSON_1_ID;
  return choice;
}

/** A fresh questionnaire state: defaults prefilled, everything else empty. */
export function emptyQuestionnaireState(): QuestionnaireState {
  return {
    version: 1,
    mode: "individual",
    consentGiven: false,
    country: "Singapore",
    employmentStatus: "Employed full-time",
    dependants: null,
    dependantsNote: "",
    lifestyle: "",
    educationCommitments: "",
    persons: [defaultPersonDraft(), defaultPersonDraft()],
    assets: [
      { kind: "cash", value: null, owner: "person-1", liquidity: "liquid" },
      { kind: "fixed-deposit", value: null, owner: "person-1", liquidity: "liquid" },
      { kind: "stocks-etfs", value: null, owner: "person-1", liquidity: "liquid" },
      { kind: "bonds", value: null, owner: "person-1", liquidity: "liquid" },
      { kind: "unit-trusts", value: null, owner: "person-1", liquidity: "liquid" },
      { kind: "reits", value: null, owner: "person-1", liquidity: "liquid" },
      { kind: "investment-property", value: null, owner: "person-1", liquidity: "illiquid" },
      { kind: "primary-residence", value: null, owner: "person-1", liquidity: "illiquid" },
      { kind: "other", value: null, owner: "person-1", liquidity: "illiquid" },
    ],
    liabilities: [
      { kind: "mortgage", balance: null, annualRate: null, monthlyRepayment: null, remainingYears: null, owner: "person-1" },
      { kind: "car", balance: null, annualRate: null, monthlyRepayment: null, remainingYears: null, owner: "person-1" },
      { kind: "personal", balance: null, annualRate: null, monthlyRepayment: null, remainingYears: null, owner: "person-1" },
      { kind: "credit-card", balance: null, annualRate: null, monthlyRepayment: null, remainingYears: null, owner: "person-1" },
      { kind: "other", balance: null, annualRate: null, monthlyRepayment: null, remainingYears: null, owner: "person-1" },
    ],
    income: [
      { kind: "dividends", monthlyAmount: null, reliability: "actual", owner: "person-1" },
      { kind: "interest", monthlyAmount: null, reliability: "actual", owner: "person-1" },
      { kind: "rental", monthlyAmount: null, reliability: "actual", owner: "person-1" },
      { kind: "other-passive", monthlyAmount: null, reliability: "estimated", owner: "person-1" },
      { kind: "other-retirement", monthlyAmount: null, reliability: "estimated", owner: "person-1" },
    ],
    expenses: BLUEPRINT_EXPENSE_CATEGORIES.map((c) => ({
      id: c.id,
      essential: null,
      desired: null,
    })),
    monthlySavings: null,
    monthlyInvestment: null,
    lumpSums: [],
    futureIncomeChanges: [],
    propertyProceedsAmount: null,
    propertyProceedsAtAge: null,
    propertyProceedsInclude: false,
    inflation: BLUEPRINT_DEFAULTS.inflation,
    returnBefore: BLUEPRINT_DEFAULTS.returnBefore,
    returnDuring: BLUEPRINT_DEFAULTS.returnDuring,
    withdrawalRate: BLUEPRINT_DEFAULTS.withdrawalRate,
    cpfGrowthRate: BLUEPRINT_DEFAULTS.cpfGrowthRate,
    relocation: "stay",
    relocationNote: "",
    downsizing: "no",
    familyCommitments: "",
    freeResults: null,
    carriedExpenseTotals: null,
    carriedCpfLump: null,
    carriedFields: [],
    carrySource: null,
    fundingApproach: null,
    basicFreeResults: null,
  };
}

function toPerson(
  draft: QuestionnaireState["persons"][number],
  id: string,
): Person {
  return {
    id,
    age: draft.age ?? 0,
    targetFreedomAge: draft.targetFreedomAge ?? 0,
    longevityAge: draft.longevityAge ?? BLUEPRINT_DEFAULTS.longevityAge,
    // Other active income folds into employment income (see header).
    employmentIncomeMonthly:
      value(draft.employmentIncomeMonthly) +
      value(draft.otherActiveIncomeMonthly),
    businessIncomeMonthly: value(draft.businessIncomeMonthly),
    cpf: {
      oa: value(draft.cpfOa),
      saRa: value(draft.cpfSaRa),
      lifeEstimateMonthly: value(draft.cpfLifeEstimateMonthly),
      lifeStartAge: draft.cpfLifeStartAge,
    },
    retirement: {
      mode: draft.retirementMode,
      // Full retirement means NO post-retirement working income:
      // any part-time / business-after-retirement figure entered is
      // zeroed here (the engine gates on mode too). In partial mode,
      // business income after retirement has no engine slot; it is
      // counted as part-time income (see header).
      partTimeIncomeMonthly:
        draft.retirementMode === "full"
          ? 0
          : value(draft.partTimeIncomeMonthly) +
            value(draft.businessAfterRetirementMonthly),
      ...(draft.partTimeEndAge !== null
        ? { partTimeEndAge: draft.partTimeEndAge }
        : {}),
    },
  };
}

/**
 * Build engine inputs from questionnaire state. Callers must validate
 * first — see validation.ts. `null` money coerces to 0 here.
 */
export function buildBlueprintInputs(
  state: QuestionnaireState,
  asOf: AsOf,
): BlueprintInputs {
  const individual = state.mode === "individual";
  const personCount = individual ? 1 : 2;
  const persons: Person[] = [];
  for (let i = 0; i < personCount; i++) {
    persons.push(toPerson(state.persons[i], i === 0 ? PERSON_1_ID : PERSON_2_ID));
  }

  const assets: Asset[] = [];
  for (const row of state.assets) {
    const amount = value(row.value);
    if (amount <= 0) continue;
    assets.push({
      id: `asset-${row.kind}`,
      owner: ownerFor(row.owner, individual),
      kind: row.kind,
      value: amount,
      liquidity: row.liquidity,
    });
  }
  // CPF mirror: one user input → Person.cpf AND the cpf-kind assets.
  for (let i = 0; i < personCount; i++) {
    const draft = state.persons[i];
    const owner = i === 0 ? PERSON_1_ID : PERSON_2_ID;
    const oa = value(draft.cpfOa);
    const saRa = value(draft.cpfSaRa);
    if (oa > 0) {
      assets.push({
        id: `asset-cpf-oa-${owner}`,
        owner,
        kind: "cpf-oa",
        value: oa,
        liquidity: "locked",
      });
    }
    if (saRa > 0) {
      assets.push({
        id: `asset-cpf-sa-ra-${owner}`,
        owner,
        kind: "cpf-sa-ra",
        value: saRa,
        liquidity: "locked",
      });
    }
  }

  const liabilities: Liability[] = [];
  for (const row of state.liabilities) {
    const balance = value(row.balance);
    if (balance <= 0) continue;
    liabilities.push({
      id: `liability-${row.kind}`,
      owner: ownerFor(row.owner, individual),
      kind: row.kind,
      balance,
      annualRate: row.annualRate ?? 0,
      monthlyRepayment: value(row.monthlyRepayment),
      remainingMonths: Math.round((row.remainingYears ?? 0) * 12),
    });
  }

  const income: IncomeLine[] = [];
  for (const row of state.income) {
    const amount = value(row.monthlyAmount);
    if (amount <= 0) continue;
    income.push({
      id: `income-${row.kind}`,
      owner: ownerFor(row.owner, individual),
      kind: row.kind,
      monthlyAmount: amount,
      reliability: row.reliability,
    });
  }

  const expenses: ExpenseLine[] = [];
  for (const row of state.expenses) {
    const desired = value(row.desired);
    if (desired <= 0 && value(row.essential) <= 0) continue;
    // A category with a desired figure but no essential figure
    // counts fully as essential (see header).
    const essential = row.essential === null ? desired : value(row.essential);
    expenses.push({
      id: `expense-${row.id}`,
      owner: individual ? PERSON_1_ID : SHARED_OWNER,
      kind: row.id,
      monthlyEssential: Math.min(essential, desired),
      monthlyDesired: Math.max(desired, essential),
    });
  }

  const propertyProceeds =
    state.propertyProceedsInclude && value(state.propertyProceedsAmount) > 0
      ? [
          {
            amount: value(state.propertyProceedsAmount),
            atAge: state.propertyProceedsAtAge ?? 0,
            include: true,
          },
        ]
      : [];

  return {
    asOf,
    persons,
    assets,
    liabilities,
    income,
    expenses,
    savings: {
      monthlySavings: value(state.monthlySavings),
      monthlyInvestment: value(state.monthlyInvestment),
      lumpSums: state.lumpSums
        .filter((lump) => value(lump.amount) > 0)
        .map((lump) => ({
          amount: value(lump.amount),
          atAge: lump.atAge ?? 0,
        })),
      futureIncomeChanges: state.futureIncomeChanges
        .filter((line) => value(line.monthlyAmount) > 0)
        .map((line, i) => ({
          id: `future-income-${i}`,
          owner: ownerFor(line.owner, individual),
          kind: line.kind,
          monthlyAmount: value(line.monthlyAmount),
          reliability: line.reliability,
          ...(line.startAge !== null ? { startAge: line.startAge } : {}),
        })),
    },
    assumptions: {
      inflation: state.inflation,
      returnBefore: state.returnBefore,
      returnDuring: state.returnDuring,
      withdrawalRate: state.withdrawalRate,
      cpfGrowthRate: state.cpfGrowthRate,
      propertyProceeds,
    },
  };
}

/**
 * Mapping-level CPF mirror check (the Phase 1 follow-up). The engine
 * does not cross-check `Person.cpf` against the `cpf-oa` / `cpf-sa-ra`
 * asset entries, so this function is the guarantee: it returns one
 * message per mismatch, or [] when the mirror holds. A caller must
 * never ship inputs with a non-empty result here.
 */
export function checkCpfMirror(inputs: BlueprintInputs): string[] {
  const problems: string[] = [];
  for (const person of inputs.persons) {
    const oaAsset = inputs.assets.find(
      (a) => a.kind === "cpf-oa" && a.owner === person.id,
    );
    const saRaAsset = inputs.assets.find(
      (a) => a.kind === "cpf-sa-ra" && a.owner === person.id,
    );
    const oaValue = oaAsset ? oaAsset.value : 0;
    const saRaValue = saRaAsset ? saRaAsset.value : 0;
    if (oaValue !== person.cpf.oa) {
      problems.push(
        `Person ${person.id}: CPF OA asset (${oaValue}) does not match cpf.oa (${person.cpf.oa}).`,
      );
    }
    if (saRaValue !== person.cpf.saRa) {
      problems.push(
        `Person ${person.id}: CPF SA/RA asset (${saRaValue}) does not match cpf.saRa (${person.cpf.saRa}).`,
      );
    }
  }
  return problems;
}

/** Throwing version of checkCpfMirror, for the review-screen path. */
export function assertCpfMirror(inputs: BlueprintInputs): void {
  const problems = checkCpfMirror(inputs);
  if (problems.length > 0) {
    throw new Error(`CPF mirror broken: ${problems.join(" ")}`);
  }
}
