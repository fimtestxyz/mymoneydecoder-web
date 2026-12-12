/**
 * Input validation for the Freedom Blueprint engine.
 *
 * The engine returns a list of validation errors instead of silently
 * clamping bad inputs. Sanitisation is limited to what is safe and is
 * documented in `sanitizeBlueprintInputs` in engine.ts: ages are
 * rounded to whole years; nothing else is silently corrected.
 * A negative amount, an impossible age, or a rate outside its range
 * is an error, not a quiet fix.
 */

import type { BlueprintInputs } from "./types";

export interface ValidationError {
  /** Dotted path to the offending input, e.g. "persons[0].targetFreedomAge". */
  path: string;
  message: string;
}

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

function checkNonNegative(
  errors: ValidationError[],
  path: string,
  value: unknown,
): void {
  if (!isFiniteNumber(value)) {
    errors.push({ path, message: `${path} must be a number.` });
  } else if (value < 0) {
    errors.push({ path, message: `${path} must not be negative.` });
  }
}

function checkRate(
  errors: ValidationError[],
  path: string,
  value: unknown,
  min: number,
  max: number,
): void {
  if (!isFiniteNumber(value)) {
    errors.push({ path, message: `${path} must be a number.` });
  } else if (value < min || value > max) {
    errors.push({
      path,
      message: `${path} must be between ${min} and ${max}.`,
    });
  }
}

/**
 * Validate a set of blueprint inputs. Returns an empty list when the
 * inputs are valid. Every problem is reported; validation never throws.
 */
export function validateBlueprintInputs(
  inputs: BlueprintInputs,
): ValidationError[] {
  const errors: ValidationError[] = [];
  if (!inputs || typeof inputs !== "object") {
    return [{ path: "inputs", message: "Inputs are missing." }];
  }

  // Calendar reference.
  if (
    !inputs.asOf ||
    !isFiniteNumber(inputs.asOf.year) ||
    inputs.asOf.year < 2000 ||
    inputs.asOf.year > 2100
  ) {
    errors.push({
      path: "asOf.year",
      message: "asOf.year must be between 2000 and 2100.",
    });
  }
  if (
    !inputs.asOf ||
    !isFiniteNumber(inputs.asOf.month) ||
    inputs.asOf.month < 1 ||
    inputs.asOf.month > 12
  ) {
    errors.push({
      path: "asOf.month",
      message: "asOf.month must be between 1 and 12.",
    });
  }

  // People: 1 (individual) or 2 (household).
  if (!Array.isArray(inputs.persons) || inputs.persons.length < 1) {
    errors.push({
      path: "persons",
      message: "At least one person is required.",
    });
    return errors;
  }
  if (inputs.persons.length > 2) {
    errors.push({
      path: "persons",
      message: "At most two people are supported (individual or household).",
    });
  }
  const personIds = new Set<string>();
  inputs.persons.forEach((person, i) => {
    const base = `persons[${i}]`;
    if (!person || typeof person !== "object") {
      errors.push({ path: base, message: `${base} is missing.` });
      return;
    }
    if (!person.id || typeof person.id !== "string") {
      errors.push({ path: `${base}.id`, message: `${base}.id is required.` });
    } else if (personIds.has(person.id)) {
      errors.push({
        path: `${base}.id`,
        message: `Duplicate person id "${person.id}".`,
      });
    } else {
      personIds.add(person.id);
    }
    if (!isFiniteNumber(person.age) || person.age < 18 || person.age > 100) {
      errors.push({
        path: `${base}.age`,
        message: `${base}.age must be between 18 and 100.`,
      });
    }
    if (
      !isFiniteNumber(person.targetFreedomAge) ||
      person.targetFreedomAge < person.age
    ) {
      errors.push({
        path: `${base}.targetFreedomAge`,
        message: `${base}.targetFreedomAge must not be before the current age.`,
      });
    }
    if (
      isFiniteNumber(person.targetFreedomAge) &&
      person.targetFreedomAge > 100
    ) {
      errors.push({
        path: `${base}.targetFreedomAge`,
        message: `${base}.targetFreedomAge must not exceed 100.`,
      });
    }
    if (
      !isFiniteNumber(person.longevityAge) ||
      person.longevityAge <= person.age
    ) {
      errors.push({
        path: `${base}.longevityAge`,
        message: `${base}.longevityAge must be after the current age.`,
      });
    }
    if (isFiniteNumber(person.longevityAge) && person.longevityAge > 100) {
      errors.push({
        path: `${base}.longevityAge`,
        message: `${base}.longevityAge must not exceed 100.`,
      });
    }
    // Cross-field: the target freedom age cannot sit beyond the
    // plan-until (longevity) age.
    if (
      isFiniteNumber(person.targetFreedomAge) &&
      isFiniteNumber(person.longevityAge) &&
      person.targetFreedomAge > person.longevityAge
    ) {
      errors.push({
        path: `${base}.targetFreedomAge`,
        message: `${base}.targetFreedomAge must not be after the plan-until (longevity) age.`,
      });
    }
    checkNonNegative(errors, `${base}.employmentIncomeMonthly`, person.employmentIncomeMonthly);
    checkNonNegative(errors, `${base}.businessIncomeMonthly`, person.businessIncomeMonthly);
    if (person.cpf) {
      checkNonNegative(errors, `${base}.cpf.oa`, person.cpf.oa);
      checkNonNegative(errors, `${base}.cpf.saRa`, person.cpf.saRa);
      checkNonNegative(
        errors,
        `${base}.cpf.lifeEstimateMonthly`,
        person.cpf.lifeEstimateMonthly,
      );
      if (!isFiniteNumber(person.cpf.lifeStartAge)) {
        errors.push({
          path: `${base}.cpf.lifeStartAge`,
          message: `${base}.cpf.lifeStartAge must be a number.`,
        });
      } else if (
        person.cpf.lifeEstimateMonthly > 0 &&
        person.cpf.lifeStartAge !== 65 &&
        person.cpf.lifeStartAge !== 70
      ) {
        errors.push({
          path: `${base}.cpf.lifeStartAge`,
          message: `${base}.cpf.lifeStartAge must be 65 or 70 when a CPF LIFE estimate is given.`,
        });
      }
    } else {
      errors.push({ path: `${base}.cpf`, message: `${base}.cpf is required.` });
    }
    if (person.retirement) {
      checkNonNegative(
        errors,
        `${base}.retirement.partTimeIncomeMonthly`,
        person.retirement.partTimeIncomeMonthly,
      );
      if (
        person.retirement.partTimeEndAge !== undefined &&
        (!isFiniteNumber(person.retirement.partTimeEndAge) ||
          person.retirement.partTimeEndAge <= person.targetFreedomAge)
      ) {
        errors.push({
          path: `${base}.retirement.partTimeEndAge`,
          message: `${base}.retirement.partTimeEndAge must be after the target freedom age.`,
        });
      }
    } else {
      errors.push({
        path: `${base}.retirement`,
        message: `${base}.retirement is required.`,
      });
    }
  });

  const knownOwners = new Set<string>([...personIds, "shared"]);
  const checkOwner = (path: string, owner: unknown): void => {
    if (typeof owner !== "string" || !knownOwners.has(owner)) {
      errors.push({
        path,
        message: `${path} must be a person id or "shared".`,
      });
    }
  };

  // Assets.
  (inputs.assets ?? []).forEach((asset, i) => {
    const base = `assets[${i}]`;
    if (!asset) return;
    checkOwner(`${base}.owner`, asset.owner);
    checkNonNegative(errors, `${base}.value`, asset.value);
    if (
      asset.accessibilityAge !== undefined &&
      (!isFiniteNumber(asset.accessibilityAge) || asset.accessibilityAge < 0)
    ) {
      errors.push({
        path: `${base}.accessibilityAge`,
        message: `${base}.accessibilityAge must not be negative.`,
      });
    }
  });

  // Liabilities.
  (inputs.liabilities ?? []).forEach((liability, i) => {
    const base = `liabilities[${i}]`;
    if (!liability) return;
    checkOwner(`${base}.owner`, liability.owner);
    checkNonNegative(errors, `${base}.balance`, liability.balance);
    checkRate(errors, `${base}.annualRate`, liability.annualRate, 0, 1);
    checkNonNegative(errors, `${base}.monthlyRepayment`, liability.monthlyRepayment);
    if (
      !isFiniteNumber(liability.remainingMonths) ||
      liability.remainingMonths < 0
    ) {
      errors.push({
        path: `${base}.remainingMonths`,
        message: `${base}.remainingMonths must not be negative.`,
      });
    }
  });

  // Income lines.
  const checkIncomeLine = (line: BlueprintInputs["income"][number], base: string): void => {
    if (!line) return;
    checkOwner(`${base}.owner`, line.owner);
    checkNonNegative(errors, `${base}.monthlyAmount`, line.monthlyAmount);
    // A NaN start/end age must be rejected, not silently ignored by
    // the simulation's age comparisons (which would drop the income
    // from the projection while other figures still counted it).
    if (line.startAge !== undefined && !isFiniteNumber(line.startAge)) {
      errors.push({
        path: `${base}.startAge`,
        message: `${base}.startAge must be a number.`,
      });
    }
    if (line.endAge !== undefined && !isFiniteNumber(line.endAge)) {
      errors.push({
        path: `${base}.endAge`,
        message: `${base}.endAge must be a number.`,
      });
    }
    if (
      isFiniteNumber(line.startAge) &&
      isFiniteNumber(line.endAge) &&
      line.startAge >= line.endAge
    ) {
      errors.push({
        path: base,
        message: `${base}.startAge must be before ${base}.endAge.`,
      });
    }
  };
  (inputs.income ?? []).forEach((line, i) => checkIncomeLine(line, `income[${i}]`));
  (inputs.savings?.futureIncomeChanges ?? []).forEach((line, i) =>
    checkIncomeLine(line, `savings.futureIncomeChanges[${i}]`),
  );

  // Expenses: desired is the TOTAL desired figure, so it must cover essential.
  (inputs.expenses ?? []).forEach((line, i) => {
    const base = `expenses[${i}]`;
    if (!line) return;
    checkOwner(`${base}.owner`, line.owner);
    checkNonNegative(errors, `${base}.monthlyEssential`, line.monthlyEssential);
    checkNonNegative(errors, `${base}.monthlyDesired`, line.monthlyDesired);
    if (
      isFiniteNumber(line.monthlyEssential) &&
      isFiniteNumber(line.monthlyDesired) &&
      line.monthlyDesired < line.monthlyEssential
    ) {
      errors.push({
        path: base,
        message: `${base}.monthlyDesired must not be below monthlyEssential (desired is the total figure).`,
      });
    }
  });

  // Lump-sum / property-proceeds arrival ages are ages of the first
  // person: finite, and within [current age, longevity]. Outside
  // that window the money could never arrive inside the projection,
  // so it is an error rather than a silent no-op.
  const firstPerson = inputs.persons[0];
  const checkArrivalAge = (path: string, atAge: unknown): void => {
    if (!isFiniteNumber(atAge)) {
      errors.push({ path, message: `${path} must be a number.` });
      return;
    }
    if (
      isFiniteNumber(firstPerson?.age) &&
      isFiniteNumber(firstPerson?.longevityAge) &&
      (atAge < firstPerson.age || atAge > firstPerson.longevityAge)
    ) {
      errors.push({
        path,
        message: `${path} must be between the current age (${firstPerson.age}) and the plan-until age (${firstPerson.longevityAge}).`,
      });
    }
  };

  // Savings.
  if (inputs.savings) {
    checkNonNegative(errors, "savings.monthlySavings", inputs.savings.monthlySavings);
    checkNonNegative(errors, "savings.monthlyInvestment", inputs.savings.monthlyInvestment);
    (inputs.savings.lumpSums ?? []).forEach((lump, i) => {
      checkNonNegative(errors, `savings.lumpSums[${i}].amount`, lump?.amount);
      checkArrivalAge(`savings.lumpSums[${i}].atAge`, lump?.atAge);
    });
  }

  // Assumptions: explicit inputs, validated ranges (not silently clamped).
  if (inputs.assumptions) {
    const a = inputs.assumptions;
    checkRate(errors, "assumptions.inflation", a.inflation, 0, 0.2);
    checkRate(errors, "assumptions.returnBefore", a.returnBefore, -0.1, 0.25);
    checkRate(errors, "assumptions.returnDuring", a.returnDuring, -0.1, 0.25);
    checkRate(errors, "assumptions.withdrawalRate", a.withdrawalRate, 0.001, 0.2);
    checkRate(errors, "assumptions.cpfGrowthRate", a.cpfGrowthRate, 0, 0.1);
    (a.propertyProceeds ?? []).forEach((proceeds, i) => {
      checkNonNegative(
        errors,
        `assumptions.propertyProceeds[${i}].amount`,
        proceeds?.amount,
      );
      checkArrivalAge(
        `assumptions.propertyProceeds[${i}].atAge`,
        proceeds?.atAge,
      );
    });
  } else {
    errors.push({
      path: "assumptions",
      message: "assumptions are required.",
    });
  }

  return errors;
}
