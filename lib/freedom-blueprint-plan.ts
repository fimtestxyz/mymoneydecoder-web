/**
 * Freedom Blueprint (route /tools/freedom-blueprint) — pure state,
 * validation and projection logic for the 8-step flow + Step 9 summary.
 * No React, no storage access, no analytics: the component owns those.
 * All projections are in today's real SGD.
 */

export const BLUEPRINT_DRAFT_KEY = "mmd_blueprint_v1";

export interface BlueprintDraftV1 {
  schemaVersion: 1;
  updatedAt: string;
  currentStep: number; // 1..9
  completedSteps: number[];
  sourceHydratedFrom: "basic_check" | "full_score" | "fire_planner" | null;
  profile: {
    mode: "individual" | "household";
    country: "SG" | "MY" | "AU" | "UK" | "US" | "OTHER";
    age: number | null;
    partnerAge: number | null;
    employmentStatus:
      | "full_time" | "part_time" | "self_employed" | "not_working" | "semi_retired" | null;
    dependantsCount: number;
    dependantsNotes: string;
    educationPreset: "none" | "local_uni" | "overseas_uni" | "custom";
    educationLumpSum: number;
  };
  assets: {
    inputMode: "detailed" | "rough";
    cashAndTBills: number;
    investmentsAndSRS: number;
    cpfOA: number;
    cpfSA: number;
    cpfMA: number;
    propertyEquity: number;
    otherLiquidAssets: number;
    otherIlliquidAssets: number;
    /** Carried lump not yet split — NOT counted as liquid/paper
     *  until the reader allocates it in Step 2 (P1 integrity). */
    unallocatedAssets: number;
    /** CPF quick total, split not entered — NOT counted until split. */
    cpfUnsplitTotal: number;
    roughTotalLiquid: number;
    roughTotalPaper: number;
  };
  liabilities: {
    mortgageBalance: number;
    carOrPersonalLoans: number;
    creditCardDebt: number;
    otherLiabilities: number;
    avgDebtInterestRate: number;
  };
  income: {
    monthlyGrossIncome: number;
    annualBonusMonths: number;
    passiveIncomeMonthly: number;
    otherHouseholdIncome: number;
    partnerMonthlyGrossIncome: number;
    partnerAnnualBonusMonths: number;
  };
  expenses: {
    monthlyCoreExpenses: number;
    monthlyDiscretionary: number;
    monthlyDebtServicing: number;
    annualIrregularCosts: number;
  };
  savings: {
    monthlySavingsInvestment: number;
    monthlyCpfTopUp: number;
    emergencyFundMonths: number;
  };
  retirement: {
    targetFreedomAge: number | null;
    lifestylePreset: "lean" | "current" | "comfortable" | "affluent" | "custom";
    retirementMonthlySpend: number;
    planUntilAge: number;
    includeCpfLife: boolean;
  };
  assumptions: {
    expectedAnnualReturn: number;
    inflationRate: number;
    safeWithdrawalRate: number;
  };
}

export function emptyBlueprintDraft(): BlueprintDraftV1 {
  return {
    schemaVersion: 1,
    updatedAt: "1970-01-01T00:00:00.000Z", // deterministic for prerender; real stamp on save
    currentStep: 1,
    completedSteps: [],
    sourceHydratedFrom: null,
    profile: {
      mode: "individual", country: "SG", age: null, partnerAge: null,
      employmentStatus: null, dependantsCount: 0, dependantsNotes: "",
      educationPreset: "none", educationLumpSum: 0,
    },
    assets: {
      inputMode: "detailed", cashAndTBills: 0, investmentsAndSRS: 0,
      cpfOA: 0, cpfSA: 0, cpfMA: 0, propertyEquity: 0,
      otherLiquidAssets: 0, otherIlliquidAssets: 0,
      unallocatedAssets: 0, cpfUnsplitTotal: 0,
      roughTotalLiquid: 0, roughTotalPaper: 0,
    },
    liabilities: {
      mortgageBalance: 0, carOrPersonalLoans: 0, creditCardDebt: 0,
      otherLiabilities: 0, avgDebtInterestRate: 4.0,
    },
    income: {
      monthlyGrossIncome: 0, annualBonusMonths: 0, passiveIncomeMonthly: 0,
      otherHouseholdIncome: 0, partnerMonthlyGrossIncome: 0,
      partnerAnnualBonusMonths: 0,
    },
    expenses: {
      monthlyCoreExpenses: 0, monthlyDiscretionary: 0,
      monthlyDebtServicing: 0, annualIrregularCosts: 0,
    },
    savings: { monthlySavingsInvestment: 0, monthlyCpfTopUp: 0, emergencyFundMonths: 6 },
    retirement: {
      targetFreedomAge: null, lifestylePreset: "current",
      retirementMonthlySpend: 0, planUntilAge: 90, includeCpfLife: true,
    },
    assumptions: { expectedAnnualReturn: 5.0, inflationRate: 2.5, safeWithdrawalRate: 4.0 },
  };
}

const num = (v: unknown, fallback = 0): number =>
  typeof v === "number" && Number.isFinite(v) ? v : fallback;
const numOrNull = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;
const oneOf = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  typeof v === "string" && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;

/** Defensive parse: unknown/corrupt/incompatible drafts return null. */
/**
 * A draft worth resuming/prompting about — not the empty shell a
 * delete re-saves. One definition shared by the questionnaire
 * (resume + carry-forward collision) and the homepage/tools
 * resume banner, so they can never disagree.
 */
export function isMeaningfulBlueprintDraft(d: BlueprintDraftV1): boolean {
  return (
    d.currentStep > 1 ||
    d.completedSteps.length > 0 ||
    d.profile.age !== null ||
    d.assets.cashAndTBills + d.assets.investmentsAndSRS + d.assets.cpfOA +
      d.assets.cpfSA + d.assets.cpfMA + d.assets.propertyEquity +
      d.assets.otherLiquidAssets + d.assets.otherIlliquidAssets +
      d.assets.unallocatedAssets + d.assets.cpfUnsplitTotal +
      d.assets.roughTotalLiquid + d.assets.roughTotalPaper > 0 ||
    d.expenses.monthlyCoreExpenses > 0 ||
    d.retirement.retirementMonthlySpend > 0
  );
}

export function parseBlueprintDraft(raw: string | null): BlueprintDraftV1 | null {
  if (!raw) return null;
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { return null; }
  if (!parsed || typeof parsed !== "object") return null;
  const d = parsed as Record<string, any>;
  if (d.schemaVersion !== 1) return null;
  const base = emptyBlueprintDraft();
  const p = d.profile ?? {}, a = d.assets ?? {}, l = d.liabilities ?? {},
    i = d.income ?? {}, e = d.expenses ?? {}, s = d.savings ?? {},
    r = d.retirement ?? {}, as = d.assumptions ?? {};
  return {
    schemaVersion: 1,
    updatedAt: typeof d.updatedAt === "string" ? d.updatedAt : base.updatedAt,
    currentStep: Math.min(9, Math.max(1, Math.round(num(d.currentStep, 1)))),
    completedSteps: Array.isArray(d.completedSteps)
      ? d.completedSteps.filter((x: unknown) => typeof x === "number" && x >= 1 && x <= 8)
      : [],
    sourceHydratedFrom: d.sourceHydratedFrom === "basic_check" || d.sourceHydratedFrom === "full_score" || d.sourceHydratedFrom === "fire_planner" ? d.sourceHydratedFrom : null,
    profile: {
      mode: oneOf(p.mode, ["individual", "household"] as const, "individual"),
      country: oneOf(p.country, ["SG", "MY", "AU", "UK", "US", "OTHER"] as const, "SG"),
      age: numOrNull(p.age), partnerAge: numOrNull(p.partnerAge),
      employmentStatus: ["full_time", "part_time", "self_employed", "not_working", "semi_retired"].includes(p.employmentStatus) ? p.employmentStatus : null,
      dependantsCount: num(p.dependantsCount),
      dependantsNotes: typeof p.dependantsNotes === "string" ? p.dependantsNotes.slice(0, 120) : "",
      educationPreset: oneOf(p.educationPreset, ["none", "local_uni", "overseas_uni", "custom"] as const, "none"),
      educationLumpSum: num(p.educationLumpSum),
    },
    assets: {
      inputMode: oneOf(a.inputMode, ["detailed", "rough"] as const, "detailed"),
      cashAndTBills: num(a.cashAndTBills), investmentsAndSRS: num(a.investmentsAndSRS),
      cpfOA: num(a.cpfOA), cpfSA: num(a.cpfSA), cpfMA: num(a.cpfMA),
      propertyEquity: num(a.propertyEquity), otherLiquidAssets: num(a.otherLiquidAssets),
      otherIlliquidAssets: num(a.otherIlliquidAssets),
      unallocatedAssets: num(a.unallocatedAssets),
      cpfUnsplitTotal: num(a.cpfUnsplitTotal),
      roughTotalLiquid: num(a.roughTotalLiquid), roughTotalPaper: num(a.roughTotalPaper),
    },
    liabilities: {
      mortgageBalance: num(l.mortgageBalance), carOrPersonalLoans: num(l.carOrPersonalLoans),
      creditCardDebt: num(l.creditCardDebt), otherLiabilities: num(l.otherLiabilities),
      avgDebtInterestRate: num(l.avgDebtInterestRate, 4),
    },
    income: {
      monthlyGrossIncome: num(i.monthlyGrossIncome), annualBonusMonths: num(i.annualBonusMonths),
      passiveIncomeMonthly: num(i.passiveIncomeMonthly),
      otherHouseholdIncome: num(i.otherHouseholdIncome),
      partnerMonthlyGrossIncome: num(i.partnerMonthlyGrossIncome),
      partnerAnnualBonusMonths: num(i.partnerAnnualBonusMonths),
    },
    expenses: {
      monthlyCoreExpenses: num(e.monthlyCoreExpenses),
      monthlyDiscretionary: num(e.monthlyDiscretionary),
      monthlyDebtServicing: num(e.monthlyDebtServicing),
      annualIrregularCosts: num(e.annualIrregularCosts),
    },
    savings: {
      monthlySavingsInvestment: num(s.monthlySavingsInvestment),
      monthlyCpfTopUp: num(s.monthlyCpfTopUp),
      emergencyFundMonths: num(s.emergencyFundMonths, 6),
    },
    retirement: {
      targetFreedomAge: numOrNull(r.targetFreedomAge),
      lifestylePreset: oneOf(r.lifestylePreset,
        ["lean", "current", "comfortable", "affluent", "custom"] as const, "current"),
      retirementMonthlySpend: num(r.retirementMonthlySpend),
      planUntilAge: num(r.planUntilAge, 90),
      includeCpfLife: r.includeCpfLife !== false,
    },
    assumptions: {
      expectedAnnualReturn: num(as.expectedAnnualReturn, 5),
      inflationRate: num(as.inflationRate, 2.5),
      safeWithdrawalRate: num(as.safeWithdrawalRate, 4),
    },
  };
}

export interface BlueprintError { field: string; message: string }
const MAX_MONEY = 999_999_999;

function moneyErrors(
  fields: Array<[string, number]>, errors: BlueprintError[],
): void {
  for (const [field, value] of fields) {
    if (!Number.isFinite(value) || value < 0)
      errors.push({ field, message: "Enter S$0 or more. Negative amounts don't count here." });
    else if (value > MAX_MONEY)
      errors.push({ field, message: "That amount is too large for this planner." });
  }
}

export function validateBlueprintStep(d: BlueprintDraftV1, step: number): BlueprintError[] {
  const errors: BlueprintError[] = [];
  if (step === 1) {
    if (d.profile.age === null || d.profile.age < 18 || d.profile.age > 85)
      errors.push({ field: "age", message: "Enter your age, between 18 and 85." });
    if (d.profile.mode === "household" &&
        (d.profile.partnerAge === null || d.profile.partnerAge < 18 || d.profile.partnerAge > 85))
      errors.push({ field: "partnerAge", message: "Enter your partner's age, between 18 and 85." });
    if (d.profile.dependantsCount < 0 || d.profile.dependantsCount > 15)
      errors.push({ field: "dependantsCount", message: "Enter 0 to 15 dependants." });
    moneyErrors([["educationLumpSum", d.profile.educationLumpSum]], errors);
  }
  if (step === 2) {
    const a = d.assets;
    moneyErrors(a.inputMode === "rough"
      ? [["roughTotalLiquid", a.roughTotalLiquid], ["roughTotalPaper", a.roughTotalPaper]]
      : [["cashAndTBills", a.cashAndTBills], ["investmentsAndSRS", a.investmentsAndSRS],
         ["cpfOA", a.cpfOA], ["cpfSA", a.cpfSA], ["cpfMA", a.cpfMA],
         ["propertyEquity", a.propertyEquity], ["otherLiquidAssets", a.otherLiquidAssets],
         ["otherIlliquidAssets", a.otherIlliquidAssets],
         ["unallocatedAssets", a.unallocatedAssets],
         ["cpfUnsplitTotal", a.cpfUnsplitTotal]], errors);
  }
  if (step === 3) {
    const l = d.liabilities;
    moneyErrors([["mortgageBalance", l.mortgageBalance],
      ["carOrPersonalLoans", l.carOrPersonalLoans],
      ["creditCardDebt", l.creditCardDebt], ["otherLiabilities", l.otherLiabilities]], errors);
    if (l.avgDebtInterestRate < 0 || l.avgDebtInterestRate > 50)
      errors.push({ field: "avgDebtInterestRate", message: "Enter a rate between 0% and 50%." });
  }
  if (step === 4) {
    const i = d.income;
    moneyErrors([["monthlyGrossIncome", i.monthlyGrossIncome],
      ["passiveIncomeMonthly", i.passiveIncomeMonthly],
      ["otherHouseholdIncome", i.otherHouseholdIncome],
      ["partnerMonthlyGrossIncome", i.partnerMonthlyGrossIncome]], errors);
    for (const [field, v] of [["annualBonusMonths", i.annualBonusMonths],
        ["partnerAnnualBonusMonths", i.partnerAnnualBonusMonths]] as const)
      if (v < 0 || v > 24)
        errors.push({ field, message: "Enter bonus months, 0 to 24." });
  }
  if (step === 5) {
    const e = d.expenses;
    moneyErrors([["monthlyCoreExpenses", e.monthlyCoreExpenses],
      ["monthlyDiscretionary", e.monthlyDiscretionary],
      ["monthlyDebtServicing", e.monthlyDebtServicing],
      ["annualIrregularCosts", e.annualIrregularCosts]], errors);
    if (totalMonthlyExpenses(d) <= 0)
      errors.push({ field: "monthlyCoreExpenses",
        message: "Enter your monthly spending — at least S$1 — so we can work out your target." });
  }
  if (step === 6) {
    moneyErrors([["monthlySavingsInvestment", d.savings.monthlySavingsInvestment],
      ["monthlyCpfTopUp", d.savings.monthlyCpfTopUp]], errors);
    if (d.savings.emergencyFundMonths < 0 || d.savings.emergencyFundMonths > 36)
      errors.push({ field: "emergencyFundMonths", message: "Enter 0 to 36 months." });
  }
  if (step === 7) {
    const age = d.profile.age ?? 18;
    if (d.retirement.targetFreedomAge === null ||
        d.retirement.targetFreedomAge <= age || d.retirement.targetFreedomAge > 90)
      errors.push({ field: "targetFreedomAge",
        message: "Pick a target age older than you are now, up to 90." });
    if (d.retirement.retirementMonthlySpend <= 0)
      errors.push({ field: "retirementMonthlySpend",
        message: "Enter retirement spending of at least S$1 a month." });
    moneyErrors([["retirementMonthlySpend", d.retirement.retirementMonthlySpend]], errors);
    if (d.retirement.planUntilAge < 60 || d.retirement.planUntilAge > 110)
      errors.push({ field: "planUntilAge", message: "Enter an age between 60 and 110." });
  }
  if (step === 8) {
    const a = d.assumptions;
    if (a.expectedAnnualReturn < 2 || a.expectedAnnualReturn > 10)
      errors.push({ field: "expectedAnnualReturn", message: "Choose a return between 2% and 10%." });
    if (a.inflationRate < 1 || a.inflationRate > 6)
      errors.push({ field: "inflationRate", message: "Choose inflation between 1% and 6%." });
    if (a.safeWithdrawalRate < 2.5 || a.safeWithdrawalRate > 5)
      errors.push({ field: "safeWithdrawalRate", message: "Choose a withdrawal rate between 2.5% and 5%." });
  }
  return errors;
}

export function totalMonthlyExpenses(d: BlueprintDraftV1): number {
  const e = d.expenses;
  return e.monthlyCoreExpenses + e.monthlyDiscretionary + e.monthlyDebtServicing;
}

export function monthlyIncomeTotal(d: BlueprintDraftV1): number {
  const i = d.income;
  return i.monthlyGrossIncome + (i.monthlyGrossIncome * i.annualBonusMonths) / 12
    + i.passiveIncomeMonthly + i.otherHouseholdIncome
    + i.partnerMonthlyGrossIncome
    + (i.partnerMonthlyGrossIncome * i.partnerAnnualBonusMonths) / 12;
}

export interface BlueprintSummary {
  liquidAssets: number;
  paperAssets: number;
  freedomNumber: number; // rounded to nearest S$1,000 for display
  spendableGap: number;
  realReturnPct: number;
  projectedFreedomAge: number | null; // null = not reached by 90 ("90+")
  savingsRatePct: number | null;
  impliedSurplus: number;
  progressPct: number;
}

export function projectFreedomAge(
  startBalance: number, monthlySaving: number, realReturnPct: number,
  freedomNumber: number, age: number,
): number | null {
  if (freedomNumber <= 0) return age;
  if (startBalance >= freedomNumber) return age;
  let balance = startBalance;
  const monthlyRate = realReturnPct / 100 / 12;
  const maxMonths = Math.max(0, (90 - age) * 12);
  for (let m = 1; m <= maxMonths; m++) {
    balance = balance * (1 + monthlyRate) + monthlySaving;
    if (balance >= freedomNumber) return age + m / 12;
  }
  return null;
}

export function computeBlueprint(
  d: BlueprintDraftV1,
  overrides: { extraMonthlySaving?: number; spendMultiplier?: number; extraReturnPct?: number } = {},
): BlueprintSummary {
  const a = d.assets, l = d.liabilities;
  const liquidGross = a.inputMode === "rough"
    ? a.roughTotalLiquid
    : a.cashAndTBills + a.investmentsAndSRS + a.otherLiquidAssets;
  const liquidAssets = liquidGross - l.carOrPersonalLoans - l.creditCardDebt - l.otherLiabilities;
  const paperAssets = a.inputMode === "rough"
    ? a.roughTotalPaper
    : a.cpfOA + a.cpfSA + a.cpfMA + a.propertyEquity + a.otherIlliquidAssets;
  const spend = d.retirement.retirementMonthlySpend * (overrides.spendMultiplier ?? 1);
  const swr = d.assumptions.safeWithdrawalRate;
  const freedomNumberRaw = swr > 0 ? (spend * 12) / (swr / 100) : 0;
  const freedomNumber = Math.round(freedomNumberRaw / 1000) * 1000;
  const realReturnPct = d.assumptions.expectedAnnualReturn
    + (overrides.extraReturnPct ?? 0) - d.assumptions.inflationRate;
  const age = d.profile.age ?? 40;
  const projectedFreedomAge = projectFreedomAge(
    liquidAssets,
    d.savings.monthlySavingsInvestment + (overrides.extraMonthlySaving ?? 0),
    realReturnPct, freedomNumber, age,
  );
  const income = monthlyIncomeTotal(d);
  return {
    liquidAssets,
    paperAssets,
    freedomNumber,
    spendableGap: Math.max(0, freedomNumber - liquidAssets),
    realReturnPct,
    projectedFreedomAge,
    savingsRatePct: income > 0
      ? (d.savings.monthlySavingsInvestment / income) * 100 : null,
    impliedSurplus: income - totalMonthlyExpenses(d) - d.expenses.annualIrregularCosts / 12,
    progressPct: freedomNumber > 0
      ? Math.min(100, Math.max(0, (liquidAssets / freedomNumber) * 100)) : 0,
  };
}

export type BlueprintLever = "save_500" | "spend_minus_10" | "return_plus_1";

export function leverDeltaYears(
  d: BlueprintDraftV1, lever: BlueprintLever,
): number | null {
  const base = computeBlueprint(d).projectedFreedomAge;
  const next = computeBlueprint(d,
    lever === "save_500" ? { extraMonthlySaving: 500 }
    : lever === "spend_minus_10" ? { spendMultiplier: 0.9 }
    : { extraReturnPct: 1 }).projectedFreedomAge;
  if (base === null || next === null) return null;
  return next - base; // negative = earlier
}

export function freedomAgeBand(age: number | null): "<45" | "45-54" | "55-64" | "65+" {
  if (age === null || age >= 65) return "65+";
  if (age < 45) return "<45";
  if (age < 55) return "45-54";
  return "55-64";
}

/** Lifestyle presets as multiples of current monthly expenses. */
export const LIFESTYLE_MULTIPLIERS: Record<string, number> = {
  lean: 0.8, current: 1, comfortable: 1.25, affluent: 1.6,
};
