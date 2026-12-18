/**
 * Child cost example maths for "Cost of Raising a Child in
 * Singapore". Labelled examples in today's dollars, no
 * inflation. School fees: MOE 2026 citizen rates (primary
 * S$13/mo, secondary S$25/mo). Degree: 4 years.
 */

export type ChildCostInputs = {
  preschoolMonthly: number; // after subsidy, 6 years
  enrichmentMonthly: number; // school years, 12 years
  livingMonthly: number; // everyday costs, 18 years
  degreeYearly: number; // tuition per year, 4 years
};

export const CHILD_COST_ONE_OFF = 5000; // gear + delivery example
export const CHILD_COST_SCHOOL_FEES = 13 * 72 + 25 * 72; // S$2,736

export const CHILD_COST_PRESETS: (ChildCostInputs & { label: string })[] = [
  { label: "Lean", preschoolMonthly: 150, enrichmentMonthly: 100, livingMonthly: 300, degreeYearly: 8300 },
  { label: "Typical example", preschoolMonthly: 365, enrichmentMonthly: 350, livingMonthly: 500, degreeYearly: 8300 },
  { label: "High spend", preschoolMonthly: 1200, enrichmentMonthly: 800, livingMonthly: 900, degreeYearly: 11550 },
];

export function childCostOutcome(inputs: ChildCostInputs) {
  const preschool = inputs.preschoolMonthly * 72;
  const enrichment = inputs.enrichmentMonthly * 144;
  const living = inputs.livingMonthly * 216;
  const degree = inputs.degreeYearly * 4;
  const to18 = CHILD_COST_ONE_OFF + preschool + CHILD_COST_SCHOOL_FEES + enrichment + living;
  const total = to18 + degree;
  return {
    preschool,
    enrichment,
    living,
    degree,
    schoolFees: CHILD_COST_SCHOOL_FEES,
    to18,
    total,
    monthlyTo18: to18 / 216,
    // Saving from birth for 18 years at an assumed 4% a year,
    // to cover the degree: illustration only.
    monthlyForDegree:
      degree / (((Math.pow(1 + 0.04 / 12, 216) - 1) / (0.04 / 12))),
  };
}
