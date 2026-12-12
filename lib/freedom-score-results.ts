/**
 * Freedom Score results presentation — the "what the score is saying"
 * layer (WP1, Freedom Score 2.0 Phase 3).
 *
 * These are pure functions over the v2 engine result. They contain NO
 * calculation logic: every figure comes from the engine, and the
 * titles are conditional observations about those figures — never
 * imperatives, never product advice, never buy/sell/hold instructions
 * (safe framing per WP0 decision (e); the formal compliance review
 * covers this copy before launch).
 *
 * Moved from components/FreedomCalculator.tsx so the extracted results
 * components and tests can use them directly.
 */
import {
  FLEXIBILITY_SCENARIO_LABELS,
  type DimensionResult,
  type FlexibilityScenarioId,
  type FreedomScoreV2Result,
} from "./freedom-score-v2";
import {
  formatCoverage,
  formatMonths,
  formatPct,
  formatSGD,
} from "./freedom-number";

/** Human-readable labels for the engine's missing-input strings. */
const MISSING_LABELS: Record<string, string> = {
  annualRetirementExpenses: "Annual retirement expenses",
  annualEssentialExpenses: "Annual essential expenses",
  annualCurrentExpenses: "Annual current expenses",
  annualIncomeAfterTax: "Annual income after tax",
  accessibleInvestableAssets: "Accessible investable assets",
  cpfAssets: "CPF balances",
  propertyEquity: "Property equity",
  otherAssets: "Other assets",
  otherLiabilities: "Other liabilities",
};

export function humanizeMissing(missing: string): string {
  if (MISSING_LABELS[missing]) return MISSING_LABELS[missing];
  const scenario = missing.match(/^scenarioIncomes\.(.+)$/);
  if (scenario) {
    const id = scenario[1] as FlexibilityScenarioId;
    return `Expected recurring income — ${FLEXIBILITY_SCENARIO_LABELS[id] ?? id} scenario`;
  }
  return missing;
}

/**
 * One educational observation about a weakest dimension. The title is
 * a conditional observation about the figures (per the Nov 2026
 * wording draft, Tweak 1: imperative titles become observations);
 * the detail keeps the numbers unchanged.
 */
export interface ResultsNextStep {
  /** The dimension this observation is drawn from (for pillar links). */
  dimensionId: DimensionResult["id"];
  title: string;
  detail: string;
}

/** Educational observations for the three weakest dimensions (no product advice). */
export function nextStepsFor(result: FreedomScoreV2Result): ResultsNextStep[] {
  const ordered = [...result.dimensions].sort((a, b) => {
    const sa = a.score ?? -1;
    const sb = b.score ?? -1;
    return sa - sb;
  });
  const picked = ordered.slice(0, 3);
  return picked.map((d) => {
    if (d.status !== "complete") {
      return {
        dimensionId: d.id,
        title:
          d.status === "not-applicable"
            ? `${d.label} — not applicable to your situation`
            : `${d.label} — not yet assessed`,
        detail:
          `This dimension is ${d.status === "not-applicable" ? "not applicable to your situation" : "not assessed — it cannot be calculated yet"}. ` +
          (d.missingInputs.length > 0
            ? `Providing ${d.missingInputs.map(humanizeMissing).join(", ")} would let the score reflect it. A provisional score is not final: completing the missing information usually raises it, but adding debts lowers it.`
            : (d.reason ?? "")),
      };
    }
    switch (d.id) {
      case "financial-progress": {
        const fn = result.freedomNumber.value;
        const acc = result.accessibleInvestableAssets ?? 0;
        const gap = fn !== null ? fn - acc : null;
        return {
          dimensionId: d.id,
          title:
            fn === null
              ? "Freedom Number not yet calculated"
              : gap !== null && gap > 0
                ? "Accessible capital below your Freedom Number"
                : "Accessible capital already covers your Freedom Number",
          detail:
            gap !== null && gap > 0
              ? `Your accessible capital of ${formatSGD(acc)} is ${formatSGD(gap)} short of your Freedom Number of ${formatSGD(fn)}. Growing investable assets, reviewing retirement spending, or a combination of the two all move this figure — the Freedom Number itself is simply retirement spending divided by your withdrawal-rate assumption.`
              : `Your accessible capital already covers your Freedom Number. The figure to keep reviewing is the retirement spending behind it — change the spending assumption and the number changes with it.`,
        };
      }
      case "passive-income": {
        const cov = result.lifestyleCoverage;
        return {
          dimensionId: d.id,
          title:
            cov === null
              ? "Recurring income not yet measured"
              : cov < 1
                ? "Recurring income below desired spending"
                : "Recurring income covers desired spending",
          detail:
            cov !== null
              ? `Sustainable passive income of ${formatSGD(result.passiveIncome.sustainablePassiveIncome)} a year covers ${formatCoverage(cov)} of your retirement spending. The uncovered remainder is what your Freedom Number must fund.`
              : "Sustainable passive income is the recurring income your assets produce — interest, dividends, REIT distributions and net rental income, excluding any return of capital.",
        };
      }
      case "resilience": {
        const months = result.emergencyFundMonths;
        return {
          dimensionId: d.id,
          title:
            months === null
              ? "Liquid reserves not yet measured"
              : months < 12
                ? "Liquid reserves below 12 months of essential spending"
                : "Liquid reserves at 12 months or more",
          detail:
            months !== null
              ? `Your liquid assets cover ${formatMonths(months)} of essential spending; the reference used here is 12 months. Liquid reserves are cash, savings, fixed deposits and other liquid deposits — not investments or CPF.`
              : "Liquid reserves are measured against essential spending only, so the first figure to pin down is what you must spend each month.",
        };
      }
      case "accumulation": {
        const rate = result.savingsRate;
        return {
          dimensionId: d.id,
          title:
            rate === null
              ? "Income and spending not yet compared"
              : rate < 0
                ? "Spending above income"
                : rate < 0.5
                  ? "Savings rate below the 50% reference"
                  : "Savings rate at or above the 50% reference",
          detail:
            rate !== null
              ? `Your savings rate is ${formatPct(rate)} of after-tax income; the reference rate used here is 50%. The annual amount being invested is ${formatSGD(result.annualNetInvestment)} a year.`
              : "The accumulation dimension compares after-tax income with current spending — both figures are needed before it can be calculated.",
        };
      }
      default: {
        const selected = result.flexibility.scenarios.find(
          (s) => s.id === result.flexibility.selectedScenario,
        );
        return {
          dimensionId: d.id,
          title:
            selected && selected.scenarioCashFlow !== null
              ? selected.scenarioCashFlow >= 0
                ? "Selected way of working covers spending"
                : "Selected way of working leaves a shortfall"
              : "Ways of working not yet compared",
          detail:
            selected && selected.scenarioCashFlow !== null
              ? `Under the ${selected.label.toLowerCase()} scenario, recurring income plus passive income leaves ${selected.scenarioCashFlow >= 0 ? `a surplus of ${formatSGD(selected.scenarioCashFlow)}` : `a shortfall of ${formatSGD(-selected.scenarioCashFlow)}`} a year against retirement spending. The other scenarios show how each one changes the picture.`
              : "Each flexibility scenario carries its own expected recurring income. Completing them shows which ways of working still cover your spending.",
        };
      }
    }
  });
}

/** One of the three dimensions that drive the score most. */
export interface ResultsKeyFactor {
  id: DimensionResult["id"];
  label: string;
  score: number | null;
  weight: number;
  /** score × weight — the points this dimension adds to the total. */
  points: number;
  status: DimensionResult["status"];
}

/** The three dimensions that drive the score most, by weighted contribution. */
export function keyFactorsFor(result: FreedomScoreV2Result): ResultsKeyFactor[] {
  return [...result.dimensions]
    .map((d) => ({
      id: d.id,
      label: d.label,
      score: d.score,
      weight: d.weight,
      points: (d.score ?? 0) * d.weight,
      status: d.status,
    }))
    .sort((a, b) => b.points - a.points)
    .slice(0, 3);
}
