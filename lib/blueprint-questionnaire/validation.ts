/**
 * Questionnaire validation.
 *
 * Two layers:
 *
 * 1. Questionnaire-level checks (this file): required-field and
 *    range validation with inline errors before advancing. This is
 *    the layer that handles MoneyInput's gaps — empty vs 0 is
 *    distinguishable here because questionnaire state stores
 *    `null` for "not entered yet", negatives are rejected where
 *    invalid, and non-numeric input never reaches the state as a
 *    silent 0 (the questionnaire's money fields only commit parsed
 *    numbers or `null`).
 * 2. Engine validation as the backbone: `validateBlueprintInputs`
 *    (lib/blueprint-engine/validate.ts) runs on the mapped inputs
 *    at review time, and its `ValidationError.path` values are
 *    mapped back to the owning questionnaire step so the review
 *    screen can point at the field to fix.
 *
 * No step can be left with an error: Continue is blocked until the
 * current step validates. The review screen re-runs the full
 * validation before it computes results.
 */

import { validateBlueprintInputs } from "../blueprint-engine/validate";
import type { BlueprintInputs } from "../blueprint-engine/types";
import { buildBlueprintInputs, checkCpfMirror } from "./mapping";
import type { MoneyValue, QuestionnaireState } from "./types";

export interface QuestionnaireError {
  /** Field key, e.g. "persons[0].age" or "assets.cash" — also the carried-marker key. */
  field: string;
  /** PRD questionnaire step (1–8) that owns the field. */
  step: number;
  message: string;
}

const AGE_MIN = 18;
const AGE_MAX = 100;

function err(
  errors: QuestionnaireError[],
  field: string,
  step: number,
  message: string,
): void {
  errors.push({ field, step, message });
}

function checkMoney(
  errors: QuestionnaireError[],
  field: string,
  step: number,
  label: string,
  value: MoneyValue,
  opts: { required?: boolean; max?: number } = {},
): void {
  if (value === null) {
    if (opts.required) {
      err(errors, field, step, `${label} is required — enter 0 if it does not apply.`);
    }
    return;
  }
  if (!Number.isFinite(value)) {
    err(errors, field, step, `${label} must be a number.`);
    return;
  }
  if (value < 0) {
    err(errors, field, step, `${label} must not be negative.`);
  }
  if (opts.max !== undefined && value > opts.max) {
    err(errors, field, step, `${label} must not exceed ${opts.max}.`);
  }
}

function checkAge(
  errors: QuestionnaireError[],
  field: string,
  step: number,
  label: string,
  value: number | null,
  opts: { required?: boolean; min?: number } = {},
): void {
  if (value === null) {
    if (opts.required !== false) {
      err(errors, field, step, `${label} is required.`);
    }
    return;
  }
  if (!Number.isFinite(value) || value < AGE_MIN || value > AGE_MAX) {
    err(errors, field, step, `${label} must be between ${AGE_MIN} and ${AGE_MAX}.`);
    return;
  }
  if (opts.min !== undefined && value < opts.min) {
    err(errors, field, step, `${label} must not be before ${opts.min}.`);
  }
}

function validatePersonProfile(
  errors: QuestionnaireError[],
  state: QuestionnaireState,
  index: 0 | 1,
  step: number,
): void {
  const person = state.persons[index];
  const who = index === 0 ? "Your age" : "Your partner's age";
  const targetLabel =
    index === 0 ? "Target freedom age" : "Your partner's target freedom age";
  checkAge(errors, `persons[${index}].age`, step, who, person.age);
  checkAge(
    errors,
    `persons[${index}].targetFreedomAge`,
    step,
    targetLabel,
    person.targetFreedomAge,
    { min: person.age ?? undefined },
  );
}

export function validateStep1(state: QuestionnaireState): QuestionnaireError[] {
  const errors: QuestionnaireError[] = [];
  if (!state.consentGiven) {
    err(
      errors,
      "consentGiven",
      1,
      "Please confirm the storage note above before continuing — your answers are stored on this device to generate your report.",
    );
  }
  if (!state.country || state.country.trim() === "") {
    err(errors, "country", 1, "Country of residence is required.");
  }
  validatePersonProfile(errors, state, 0, 1);
  if (state.mode === "household") {
    validatePersonProfile(errors, state, 1, 1);
  }
  if (state.dependants === null) {
    err(errors, "dependants", 1, "Number of dependants is required — enter 0 if none.");
  } else if (
    !Number.isFinite(state.dependants) ||
    state.dependants < 0 ||
    state.dependants > 20
  ) {
    err(errors, "dependants", 1, "Number of dependants must be between 0 and 20.");
  }
  return errors;
}

export function validateStep2(state: QuestionnaireState): QuestionnaireError[] {
  const errors: QuestionnaireError[] = [];
  const count = state.mode === "household" ? 2 : 1;
  for (let i = 0; i < count; i++) {
    const person = state.persons[i];
    const who = i === 0 ? "Your" : "Your partner's";
    // CPF OA/SA are required, not optional: the free calculator's
    // single CPF lump cannot be split without the user, and CPF is
    // the sharpest correctness risk in the plan.
    checkMoney(errors, `persons[${i}].cpfOa`, 2, `${who} CPF OA balance`, person.cpfOa, {
      required: true,
    });
    checkMoney(errors, `persons[${i}].cpfSaRa`, 2, `${who} CPF SA/RA balance`, person.cpfSaRa, {
      required: true,
    });
  }
  for (const row of state.assets) {
    checkMoney(errors, `assets.${row.kind}`, 2, `Asset: ${row.kind}`, row.value);
  }
  return errors;
}

export function validateStep3(state: QuestionnaireState): QuestionnaireError[] {
  const errors: QuestionnaireError[] = [];
  for (const row of state.liabilities) {
    const balance = row.balance;
    checkMoney(errors, `liabilities.${row.kind}.balance`, 3, `Liability: ${row.kind}`, balance);
    // Terms have no hidden defaults: required when the liability exists.
    if (balance !== null && balance > 0) {
      if (row.annualRate === null) {
        err(errors, `liabilities.${row.kind}.annualRate`, 3, "Interest rate is required when this liability exists.");
      } else if (!Number.isFinite(row.annualRate) || row.annualRate < 0 || row.annualRate > 1) {
        err(errors, `liabilities.${row.kind}.annualRate`, 3, "Interest rate must be between 0% and 100%.");
      }
      checkMoney(errors, `liabilities.${row.kind}.monthlyRepayment`, 3, "Monthly repayment", row.monthlyRepayment, { required: true });
      if (row.remainingYears === null) {
        err(errors, `liabilities.${row.kind}.remainingYears`, 3, "Remaining tenure is required when this liability exists.");
      } else if (!Number.isFinite(row.remainingYears) || row.remainingYears <= 0 || row.remainingYears > 50) {
        err(errors, `liabilities.${row.kind}.remainingYears`, 3, "Remaining tenure must be between 0 and 50 years.");
      }
    }
  }
  return errors;
}

export function validateStep4(state: QuestionnaireState): QuestionnaireError[] {
  const errors: QuestionnaireError[] = [];
  const count = state.mode === "household" ? 2 : 1;
  for (let i = 0; i < count; i++) {
    const person = state.persons[i];
    const who = i === 0 ? "Your" : "Your partner's";
    checkMoney(errors, `persons[${i}].employmentIncomeMonthly`, 4, `${who} employment income`, person.employmentIncomeMonthly);
    checkMoney(errors, `persons[${i}].otherActiveIncomeMonthly`, 4, `${who} other active income`, person.otherActiveIncomeMonthly);
    checkMoney(errors, `persons[${i}].businessIncomeMonthly`, 4, `${who} business income`, person.businessIncomeMonthly);
    // CPF LIFE lives on Step 4 (income), not Step 2 (assets).
    checkMoney(errors, `persons[${i}].cpfLifeEstimateMonthly`, 4, `${who} CPF LIFE estimate`, person.cpfLifeEstimateMonthly);
  }
  for (const row of state.income) {
    checkMoney(errors, `income.${row.kind}`, 4, `Income: ${row.kind}`, row.monthlyAmount);
  }
  return errors;
}

export function validateStep5(state: QuestionnaireState): QuestionnaireError[] {
  const errors: QuestionnaireError[] = [];
  let desiredTotal = 0;
  for (const row of state.expenses) {
    checkMoney(errors, `expenses.${row.id}.essential`, 5, `Essential: ${row.id}`, row.essential);
    checkMoney(errors, `expenses.${row.id}.desired`, 5, `Desired: ${row.id}`, row.desired);
    if (row.desired !== null && Number.isFinite(row.desired)) {
      desiredTotal += row.desired;
    }
    if (
      row.essential !== null &&
      row.desired !== null &&
      row.desired < row.essential
    ) {
      err(
        errors,
        `expenses.${row.id}.desired`,
        5,
        "Desired spending is the total figure for this category, so it must cover the essential amount.",
      );
    }
    if (row.essential !== null && row.desired === null) {
      err(
        errors,
        `expenses.${row.id}.desired`,
        5,
        "Enter a desired (total) figure for this category — it must cover the essential amount.",
      );
    }
  }
  // A desired total of exactly S$0 is not a plan: it would make
  // every coverage/progress ratio meaningless. Require > 0.
  if (!(desiredTotal > 0)) {
    err(
      errors,
      "expenses",
      5,
      "Enter a desired monthly figure above S$0 for at least one category — the plan needs a spending total to work from.",
    );
  }
  return errors;
}

export function validateStep6(state: QuestionnaireState): QuestionnaireError[] {
  const errors: QuestionnaireError[] = [];
  // Stated savings are required as explicit figures (0 is a valid
  // answer); they are informational in the baseline, never derived.
  checkMoney(errors, "savings.monthlySavings", 6, "Monthly savings", state.monthlySavings, {
    required: true,
  });
  checkMoney(errors, "savings.monthlyInvestment", 6, "Monthly investment contribution", state.monthlyInvestment, {
    required: true,
  });
  const firstAge = state.persons[0].age;
  const longevityAge = state.persons[0].longevityAge;
  // Arrival ages must be finite and inside [current age, longevity]
  // (longevity is collected in Step 8, so it is only enforced here
  // once known; the engine backbone enforces it at review either
  // way). A NaN age is rejected, never silently dropped.
  const checkArrivalAge = (
    field: string,
    label: string,
    atAge: number | null,
  ): void => {
    if (atAge === null) {
      err(errors, field, 6, `Enter the age at which ${label} arrives.`);
    } else if (!Number.isFinite(atAge)) {
      err(errors, field, 6, `The age at which ${label} arrives must be a number.`);
    } else if (firstAge !== null && Number.isFinite(firstAge) && atAge < firstAge) {
      err(errors, field, 6, `The arrival age for ${label} cannot be before the current age.`);
    } else if (
      longevityAge !== null &&
      Number.isFinite(longevityAge) &&
      atAge > longevityAge
    ) {
      err(errors, field, 6, `The arrival age for ${label} cannot be after the plan-until age (${longevityAge}).`);
    }
  };
  for (const lump of state.lumpSums) {
    checkMoney(errors, `savings.lumpSums.${lump.id}`, 6, "Lump sum amount", lump.amount);
    if (lump.amount !== null && lump.amount > 0) {
      checkArrivalAge(`savings.lumpSums.${lump.id}.atAge`, "this lump sum", lump.atAge);
    } else if (lump.atAge !== null && !Number.isFinite(lump.atAge)) {
      err(errors, `savings.lumpSums.${lump.id}.atAge`, 6, "The lump sum arrival age must be a number.");
    }
  }
  for (const line of state.futureIncomeChanges) {
    checkMoney(errors, `savings.futureIncomeChanges.${line.id}`, 6, "Future income amount", line.monthlyAmount);
    if (line.monthlyAmount !== null && line.monthlyAmount > 0) {
      if (line.startAge === null) {
        err(errors, `savings.futureIncomeChanges.${line.id}.startAge`, 6, "Enter the age at which this income starts.");
      } else if (!Number.isFinite(line.startAge)) {
        err(errors, `savings.futureIncomeChanges.${line.id}.startAge`, 6, "The age at which this income starts must be a number.");
      } else if (
        longevityAge !== null &&
        Number.isFinite(longevityAge) &&
        line.startAge > longevityAge
      ) {
        err(errors, `savings.futureIncomeChanges.${line.id}.startAge`, 6, `This income cannot start after the plan-until age (${longevityAge}).`);
      }
    } else if (line.startAge !== null && !Number.isFinite(line.startAge)) {
      err(errors, `savings.futureIncomeChanges.${line.id}.startAge`, 6, "The age at which this income starts must be a number.");
    }
  }
  if (state.propertyProceedsInclude) {
    checkMoney(errors, "assumptions.propertyProceeds.amount", 6, "the property proceeds", state.propertyProceedsAmount, {
      required: true,
    });
    checkArrivalAge(
      "assumptions.propertyProceeds.atAge",
      "the property proceeds",
      state.propertyProceedsAtAge,
    );
  }
  return errors;
}

export function validateStep7(state: QuestionnaireState): QuestionnaireError[] {
  const errors: QuestionnaireError[] = [];
  // The target age is ONE field, collected in Step 1 and re-confirmed
  // (editable) here — never two copies.
  validatePersonProfile(errors, state, 0, 7);
  if (state.mode === "household") {
    validatePersonProfile(errors, state, 1, 7);
  }
  const count = state.mode === "household" ? 2 : 1;
  for (let i = 0; i < count; i++) {
    const person = state.persons[i];
    const who = i === 0 ? "Your" : "Your partner's";
    checkMoney(errors, `persons[${i}].retirement.partTimeIncomeMonthly`, 7, `${who} part-time income after retirement`, person.partTimeIncomeMonthly, {
      required: true,
    });
    checkMoney(errors, `persons[${i}].retirement.businessAfterRetirementMonthly`, 7, `${who} business income after retirement`, person.businessAfterRetirementMonthly);
    if (
      person.partTimeEndAge !== null &&
      !Number.isFinite(person.partTimeEndAge)
    ) {
      err(
        errors,
        `persons[${i}].retirement.partTimeEndAge`,
        7,
        "The age part-time income stops must be a number.",
      );
    } else if (
      person.partTimeEndAge !== null &&
      person.targetFreedomAge !== null &&
      person.partTimeEndAge <= person.targetFreedomAge
    ) {
      err(
        errors,
        `persons[${i}].retirement.partTimeEndAge`,
        7,
        "Part-time income must stop after the target freedom age.",
      );
    }
    // Cross-field (longevity is collected in Step 8, so this only
    // bites once it is known; Step 8 and the engine re-check it).
    if (
      person.targetFreedomAge !== null &&
      Number.isFinite(person.targetFreedomAge) &&
      person.longevityAge !== null &&
      Number.isFinite(person.longevityAge) &&
      person.targetFreedomAge > person.longevityAge
    ) {
      err(
        errors,
        `persons[${i}].targetFreedomAge`,
        7,
        "Target freedom age must not be after the plan-until age.",
      );
    }
  }
  return errors;
}

export function validateStep8(state: QuestionnaireState): QuestionnaireError[] {
  const errors: QuestionnaireError[] = [];
  const checkRate = (
    field: string,
    label: string,
    value: number,
    min: number,
    max: number,
  ): void => {
    if (!Number.isFinite(value) || value < min || value > max) {
      err(errors, field, 8, `${label} must be between ${Number((min * 100).toFixed(1))}% and ${Number((max * 100).toFixed(1))}%.`);
    }
  };
  checkRate("assumptions.inflation", "Inflation", state.inflation, 0, 0.2);
  checkRate("assumptions.returnBefore", "Investment return before retirement", state.returnBefore, -0.1, 0.25);
  checkRate("assumptions.returnDuring", "Investment return during retirement", state.returnDuring, -0.1, 0.25);
  checkRate("assumptions.withdrawalRate", "Withdrawal rate", state.withdrawalRate, 0.001, 0.2);
  checkRate("assumptions.cpfGrowthRate", "CPF growth rate", state.cpfGrowthRate, 0, 0.1);
  // Longevity lives here (Step 8): it is an assumption.
  const count = state.mode === "household" ? 2 : 1;
  for (let i = 0; i < count; i++) {
    const person = state.persons[i];
    const who = i === 0 ? "Plan-until age" : "Your partner's plan-until age";
    if (person.longevityAge === null) {
      err(errors, `persons[${i}].longevityAge`, 8, `${who} is required.`);
    } else if (
      !Number.isFinite(person.longevityAge) ||
      person.longevityAge > AGE_MAX ||
      (person.age !== null && person.longevityAge <= person.age)
    ) {
      err(errors, `persons[${i}].longevityAge`, 8, `${who} must be after the current age and no more than 100.`);
    }
    // Cross-field: target freedom age must not sit beyond longevity.
    if (
      person.targetFreedomAge !== null &&
      Number.isFinite(person.targetFreedomAge) &&
      person.longevityAge !== null &&
      Number.isFinite(person.longevityAge) &&
      person.targetFreedomAge > person.longevityAge
    ) {
      err(
        errors,
        `persons[${i}].targetFreedomAge`,
        8,
        "Target freedom age must not be after the plan-until age — raise the plan-until age or lower the target.",
      );
    }
  }
  return errors;
}

/** Validate one questionnaire step (1–8). Step 9 (review) runs the full validation. */
export function validateQuestionnaireStep(
  state: QuestionnaireState,
  step: number,
): QuestionnaireError[] {
  switch (step) {
    case 1:
      return validateStep1(state);
    case 2:
      return validateStep2(state);
    case 3:
      return validateStep3(state);
    case 4:
      return validateStep4(state);
    case 5:
      return validateStep5(state);
    case 6:
      return validateStep6(state);
    case 7:
      return validateStep7(state);
    case 8:
      return validateStep8(state);
    default:
      return [];
  }
}

/**
 * Map an engine `ValidationError.path` back to the questionnaire step
 * that owns the field, so the review screen can point at the step.
 */
export function enginePathToStep(path: string): number {
  if (path.startsWith("asOf")) return 8;
  if (path.startsWith("persons[")) {
    if (path.includes(".longevityAge")) return 8;
    if (path.includes(".cpf.")) return 2;
    if (path.includes(".retirement.")) return 7;
    if (
      path.includes(".employmentIncomeMonthly") ||
      path.includes(".businessIncomeMonthly")
    ) {
      return 4;
    }
    return 1;
  }
  if (path.startsWith("assets[")) return 2;
  if (path.startsWith("liabilities[")) return 3;
  if (path.startsWith("income[")) return 4;
  if (path.startsWith("expenses[")) return 5;
  if (path.startsWith("savings.")) return 6;
  if (path.startsWith("assumptions.")) {
    if (path.includes("propertyProceeds")) return 6;
    return 8;
  }
  return 8;
}

/**
 * Full validation: every step, then the engine backbone on the mapped
 * inputs, then the CPF mirror check. Returns every problem found.
 */
export function validateQuestionnaire(
  state: QuestionnaireState,
  asOf: { year: number; month: number },
): QuestionnaireError[] {
  const errors: QuestionnaireError[] = [];
  for (let step = 1; step <= 8; step++) {
    errors.push(...validateQuestionnaireStep(state, step));
  }
  if (errors.length > 0) return errors;
  const inputs: BlueprintInputs = buildBlueprintInputs(state, asOf);
  for (const engineError of validateBlueprintInputs(inputs)) {
    errors.push({
      field: engineError.path,
      step: enginePathToStep(engineError.path),
      message: engineError.message,
    });
  }
  for (const problem of checkCpfMirror(inputs)) {
    errors.push({ field: "persons.cpf", step: 2, message: problem });
  }
  return errors;
}
