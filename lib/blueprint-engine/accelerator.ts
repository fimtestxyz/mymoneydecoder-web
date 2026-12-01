/**
 * Freedom Accelerator (PRD §4G).
 *
 * Five user-adjustable levers. Each lever is a full engine re-run on
 * a patched input copy, and each scenario result shows the effect on
 * the FI target, the projected assets at the target age, and the
 * Freedom Date.
 *
 * No fixed constants for lever sizes anywhere: the caller supplies
 * every amount (monthly dollars, years, or annual return). The
 * factories below take those amounts as arguments.
 *
 * - Higher monthly savings: the caller supplies the extra monthly
 *   amount. It is modelled as an additional monthly investment on
 *   top of the baseline cash-flow surplus while working (the same
 *   treatment as the free calculator's save-more scenario, which adds
 *   a fixed annual investment). The stated monthly investment figure
 *   is updated by the same amount so the patched inputs stay
 *   consistent.
 * - Lower monthly spending: the caller supplies the monthly
 *   reduction. It is spread pro-rata across expense lines, reducing
 *   each line's desired figure but never below its essential figure;
 *   if the requested cut exceeds the total discretionary amount, the
 *   maximum feasible cut is applied. The freed cash flow is invested
 *   by the engine automatically.
 * - Different retirement age: the caller supplies the shift in years;
 *   every person's target freedom age moves by that amount.
 * - Different investment return: the caller supplies the annual
 *   return; both returnBefore and returnDuring are set to it.
 * - Additional monthly income: the caller supplies the monthly
 *   amount; it is added as an 'other-passive' income line with
 *   reliability 'actual', owned by the first person, with no end
 *   date, so it flows through accumulation and retirement.
 *
 * Scenario results are descriptive comparisons, not advice.
 */

import {
  calculateBlueprint,
  type CalculationOutcome,
} from "./engine";
import { METHODOLOGY_VERSION } from "./methodology";
import type { BlueprintInputs } from "./types";
import type { ValidationError } from "./validate";

export interface AcceleratorLever {
  id: string;
  label: string;
  /**
   * Patch the inputs for this lever's scenario. `extraMonthlyContribution`
   * is an additional monthly investment while working (used by the
   * save-more lever); 0 for the other levers.
   */
  apply: (inputs: BlueprintInputs) => {
    inputs: BlueprintInputs;
    extraMonthlyContribution: number;
  };
}

export interface AcceleratorScenario {
  id: string;
  label: string;
  methodologyVersion: string;
  /** Desired FI target under the scenario, S$. */
  fiTargetDesired: number;
  /** Projected eligible assets at the (possibly patched) target age, S$. */
  projectedAssetsAtTargetAge: number;
  /** Freedom date label, or "Not reached within current projection". */
  freedomDateLabel: string;
  /** Months from asOf to the freedom date, or null when not reached. */
  freedomMonthsFromAsOf: number | null;
  /** Four-component Blueprint score under the scenario. */
  score: number;
}

export type AcceleratorOutcome =
  | {
      ok: true;
      baseline: AcceleratorScenario;
      scenarios: AcceleratorScenario[];
    }
  | { ok: false; errors: ValidationError[] };

function toScenario(
  id: string,
  label: string,
  outcome: CalculationOutcome,
): AcceleratorScenario | null {
  if (!outcome.ok) return null;
  const r = outcome.result;
  return {
    id,
    label,
    methodologyVersion: METHODOLOGY_VERSION,
    fiTargetDesired: r.fiTargetDesired,
    projectedAssetsAtTargetAge: r.projectedAssetsAtTargetAge,
    freedomDateLabel: r.freedomDateLabel,
    freedomMonthsFromAsOf: r.freedomMonthsFromAsOf,
    score: r.score.total,
  };
}

/**
 * Run the baseline plus one scenario per lever. The baseline and each
 * scenario are full engine re-runs. Returns `{ ok: false, errors }`
 * when the base inputs (or a patched copy) fail validation.
 */
export function runAccelerator(
  inputs: BlueprintInputs,
  levers: AcceleratorLever[],
): AcceleratorOutcome {
  const baselineOutcome = calculateBlueprint(inputs);
  if (!baselineOutcome.ok) return { ok: false, errors: baselineOutcome.errors };
  const baseline = toScenario("current", "Current Plan", baselineOutcome);
  if (baseline === null) {
    // Unreachable: toScenario returns null only when !outcome.ok,
    // which was just excluded — defensive branch for the type checker.
    return {
      ok: false,
      errors: [{ path: "current", message: "Baseline scenario could not be calculated." }],
    };
  }

  const scenarios: AcceleratorScenario[] = [];
  for (const lever of levers) {
    const patched = lever.apply(inputs);
    const outcome = calculateBlueprint(patched.inputs, {
      extraMonthlyContribution: patched.extraMonthlyContribution,
    });
    if (!outcome.ok) return { ok: false, errors: outcome.errors };
    const scenario = toScenario(lever.id, lever.label, outcome);
    if (scenario === null) {
      // Unreachable: toScenario returns null only when !outcome.ok,
      // which was just excluded — defensive branch for the type checker.
      return {
        ok: false,
        errors: [{ path: lever.id, message: `Scenario ${lever.id} could not be calculated.` }],
      };
    }
    scenarios.push(scenario);
  }
  return { ok: true, baseline, scenarios };
}

/** Lever factory: invest `monthlyAmount` more per month while working. */
export function leverSaveMore(monthlyAmount: number): AcceleratorLever {
  return {
    id: "save-more",
    label: "Save More",
    apply: (inputs) => ({
      inputs: {
        ...inputs,
        savings: {
          ...inputs.savings,
          monthlyInvestment:
            inputs.savings.monthlyInvestment + monthlyAmount,
        },
      },
      extraMonthlyContribution: monthlyAmount,
    }),
  };
}

/** Lever factory: spend `monthlyAmount` less per month (desired spending). */
export function leverSpendLess(monthlyAmount: number): AcceleratorLever {
  return {
    id: "spend-less",
    label: "Spend Less",
    apply: (inputs) => {
      const totalDiscretionary = inputs.expenses.reduce(
        (sum, line) =>
          sum + Math.max(0, line.monthlyDesired - line.monthlyEssential),
        0,
      );
      const cut = Math.min(monthlyAmount, totalDiscretionary);
      return {
        inputs: {
          ...inputs,
          expenses: inputs.expenses.map((line) => {
            const discretionary = Math.max(
              0,
              line.monthlyDesired - line.monthlyEssential,
            );
            const share =
              totalDiscretionary > 0 ? discretionary / totalDiscretionary : 0;
            return {
              ...line,
              monthlyDesired: line.monthlyDesired - cut * share,
            };
          }),
        },
        extraMonthlyContribution: 0,
      };
    },
  };
}

/** Lever factory: retire `yearsLater` years later (negative = earlier). */
export function leverRetireLater(yearsLater: number): AcceleratorLever {
  return {
    id: "retire-later",
    label: "Retire Later",
    apply: (inputs) => ({
      inputs: {
        ...inputs,
        persons: inputs.persons.map((person) => ({
          ...person,
          targetFreedomAge: person.targetFreedomAge + yearsLater,
        })),
      },
      extraMonthlyContribution: 0,
    }),
  };
}

/** Lever factory: use `annualReturn` as the investment return (before and during retirement). */
export function leverReturnRate(annualReturn: number): AcceleratorLever {
  return {
    id: "return-rate",
    label: "Different Investment Return",
    apply: (inputs) => ({
      inputs: {
        ...inputs,
        assumptions: {
          ...inputs.assumptions,
          returnBefore: annualReturn,
          returnDuring: annualReturn,
        },
      },
      extraMonthlyContribution: 0,
    }),
  };
}

/** Lever factory: `monthlyAmount` of additional monthly income. */
export function leverExtraIncome(monthlyAmount: number): AcceleratorLever {
  return {
    id: "extra-income",
    label: "Additional Income",
    apply: (inputs) => ({
      inputs: {
        ...inputs,
        income: [
          ...inputs.income,
          {
            id: "accelerator-extra-income",
            owner: inputs.persons[0].id,
            kind: "other-passive",
            monthlyAmount,
            reliability: "actual",
          },
        ],
      },
      extraMonthlyContribution: 0,
    }),
  };
}
