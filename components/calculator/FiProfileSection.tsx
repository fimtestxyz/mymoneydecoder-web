"use client";

import {
  FI_CLASSIFICATION_LABELS,
  type FiClassification,
  type FiClassificationStatus,
  type FiProfile,
} from "@/lib/freedom-score-v2";
import { formatCoverage, formatMonths, formatSgd } from "@/lib/freedom-number";

/**
 * Your financial independence profile (WP1, spec 3.7 Section B).
 *
 * Renders all six FI classifications from the engine's fiProfile —
 * no new calculation. Each card shows the status, the engine's
 * reason, the relevant financial evidence, and what remains, derived
 * from the existing fields only. More than one classification can be
 * achieved at the same time, so all six are always shown — never
 * collapsed to a single verdict.
 *
 * Status badge colours use the existing palette only (WP11 owns the
 * amber/red indicator system): emerald for Achieved, gold for In
 * Progress, sage for the rest. Shared with ScenarioComparison (WP3)
 * — one definition, one palette.
 */
export const STATUS_BADGE: Record<FiClassificationStatus, string> = {
  achieved: "bg-emerald/10 text-emerald-dark",
  "in-progress": "bg-gold/20 text-navy",
  "not-yet-achieved": "bg-sage/60 text-navy",
  "insufficient-information": "bg-sage/60 text-slate",
};

interface Remains {
  label: "Already there" | "What remains";
  text: string;
}

interface ClassificationDisplay {
  evidence: string[];
  remains: Remains | null;
}

function displayFor(
  c: FiClassification,
  context: {
    annualRetirementExpenses: number | null;
    sustainablePassiveIncome: number | null;
    targetFreedomAge: number | null;
  },
): ClassificationDisplay {
  switch (c.id) {
    case "capital-based": {
      // The engine's reason already states the Freedom Ratio in
      // words, so the evidence here is just the two S$ figures.
      const evidence: string[] = [];
      if (c.accessibleInvestableAssets !== null)
        evidence.push(
          `Accessible investable assets ${formatSgd(c.accessibleInvestableAssets)}.`,
        );
      if (c.freedomNumber !== null)
        evidence.push(`Freedom Number ${formatSgd(c.freedomNumber)}.`);
      const gap =
        c.freedomNumber !== null && c.accessibleInvestableAssets !== null
          ? c.freedomNumber - c.accessibleInvestableAssets
          : null;
      return {
        evidence,
        remains:
          c.status === "achieved"
            ? {
                label: "Already there",
                text: "Your accessible capital covers your Freedom Number.",
              }
            : gap !== null && gap > 0
              ? {
                  label: "What remains",
                  text: `${formatSgd(gap)} more accessible capital would close the gap.`,
                }
              : null,
      };
    }
    case "passive-income": {
      const evidence: string[] =
        c.coverage !== null
          ? [
              `Sustainable passive income covers ${formatCoverage(c.coverage)} of your retirement spending.`,
            ]
          : [];
      const shortfall =
        context.annualRetirementExpenses !== null &&
        context.sustainablePassiveIncome !== null
          ? context.annualRetirementExpenses -
            context.sustainablePassiveIncome
          : null;
      return {
        evidence,
        remains:
          c.status === "achieved"
            ? {
                label: "Already there",
                text: "Your sustainable passive income covers your retirement spending.",
              }
            : shortfall !== null && shortfall > 0
              ? {
                  label: "What remains",
                  text: `${formatSgd(shortfall)} a year more sustainable passive income would cover your retirement spending.`,
                }
              : null,
      };
    }
    case "coast": {
      const evidence: string[] =
        c.coastAge !== null
          ? [
              `Your current assets reach your Freedom Number at age ${c.coastAge} with no further contributions.`,
            ]
          : [];
      return {
        evidence,
        remains:
          c.coastAge !== null && context.targetFreedomAge !== null
            ? c.coastAge <= context.targetFreedomAge
              ? {
                  label: "Already there",
                  text: `That is at or before your target freedom age of ${context.targetFreedomAge}.`,
                }
              : {
                  label: "What remains",
                  text: `That is after your target freedom age of ${context.targetFreedomAge}.`,
                }
            : null,
      };
    }
    case "partial": {
      const evidence: string[] = [];
      if (c.coverage !== null)
        evidence.push(
          `Non-employment resources cover ${formatCoverage(c.coverage)} of your spending.`,
        );
      if (c.band !== null) evidence.push(`Band: ${c.band}.`);
      return {
        evidence,
        remains:
          c.coverage === null
            ? null
            : c.coverage >= 1
              ? {
                  label: "Already there",
                  text: "Non-employment resources already cover your spending.",
                }
              : {
                  label: "What remains",
                  text: "The rest still depends on employment income or capital.",
                },
      };
    }
    case "work-optional": {
      const legs = [
        { label: "Capital or age", leg: c.legs.capitalOrAge },
        { label: "Resilience", leg: c.legs.resilience },
        { label: "Debt", leg: c.legs.debt },
      ];
      const evidence = legs.map(
        (l) =>
          `${l.label}: ${l.leg.passed === null ? "cannot be assessed yet" : l.leg.passed ? "met" : "not met"} — ${l.leg.detail}`,
      );
      const unmet = legs.filter((l) => l.leg.passed === false);
      const allMet = legs.every((l) => l.leg.passed === true);
      return {
        evidence,
        remains: allMet
          ? { label: "Already there", text: "All three legs are met." }
          : unmet.length > 0
            ? {
                label: "What remains",
                text: `Still to meet: ${unmet.map((l) => l.label).join(", ")}.`,
              }
            : null,
      };
    }
    case "resilience": {
      const evidence: string[] =
        c.emergencyFundMonths !== null
          ? [
              `Liquid assets cover ${formatMonths(c.emergencyFundMonths)} of essential spending.`,
            ]
          : [];
      return {
        evidence,
        remains:
          c.emergencyFundMonths === null
            ? null
            : c.emergencyFundMonths >= 12
              ? {
                  label: "Already there",
                  text: "At or above the 12-month reference used here.",
                }
              : {
                  label: "What remains",
                  text: `${(12 - c.emergencyFundMonths).toFixed(1)} months short of the 12-month reference used here.`,
                },
      };
    }
  }
}

export default function FiProfileSection({
  fiProfile,
  annualRetirementExpenses,
  sustainablePassiveIncome,
  targetFreedomAge,
  plain = false,
}: {
  fiProfile: FiProfile;
  annualRetirementExpenses: number | null;
  sustainablePassiveIncome: number | null;
  targetFreedomAge: number | null;
  plain?: boolean;
}) {
  return (
    <section
      aria-labelledby="fi-profile-heading"
      className={
        plain
          ? "mt-10 border-t border-sage/70 pt-8"
          : "mt-4 rounded-xl border border-sage bg-white px-5 py-4"
      }
    >
      <h3
        id="fi-profile-heading"
        className="font-display text-lg font-bold text-navy"
      >
        Your financial independence profile
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-slate">
        Six ways of looking at financial independence, from the same
        figures. More than one can apply at the same time — each one is
        assessed on its own terms.
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {fiProfile.classifications.map((c) => {
          const display = displayFor(c, {
            annualRetirementExpenses,
            sustainablePassiveIncome,
            targetFreedomAge,
          });
          return (
            <li
              key={c.id}
              className="rounded-lg border border-sage/60 p-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-display text-base font-bold text-navy">
                  {c.label}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold ${STATUS_BADGE[c.status]}`}
                >
                  {FI_CLASSIFICATION_LABELS[c.status]}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate">
                {c.reason}
              </p>
              {display.evidence.map((line) => (
                <p
                  key={line}
                  className="mt-1 text-sm leading-relaxed text-slate"
                >
                  {line}
                </p>
              ))}
              {display.remains !== null && (
                <p className="mt-2 text-sm leading-relaxed text-navy">
                  <strong>
                    {display.remains.label}:
                  </strong>{" "}
                  {display.remains.text}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
