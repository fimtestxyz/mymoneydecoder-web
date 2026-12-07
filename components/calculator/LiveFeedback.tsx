/**
 * LiveFeedback — in-step preliminary feedback strip (WP4, spec 3.5).
 *
 * Prop-driven presentational component: the parent computes the ratios
 * from entered values and existing engine outputs and passes them in.
 * No engine call, no state, no score — the final Freedom Score appears
 * only on the results page. When an indicator is not computable the
 * parent passes a hint instead; the strip never renders an empty box.
 */
import { formatCoveragePercent } from "@/lib/freedom-score-live-feedback";

function formatSGD(value: number): string {
  return `S$${Math.round(value).toLocaleString("en-SG")}`;
}

export type LiveFeedbackPassiveIncome = {
  /** sustainablePassiveIncome ÷ annualCurrentExpenses (uncapped). */
  ratio: number;
  sustainableAnnual: number;
  currentAnnual: number;
};

export type LiveFeedbackEssentialShare = {
  /** annualEssentialExpenses ÷ annualCurrentExpenses (uncapped). */
  share: number;
  essentialAnnual: number;
  currentAnnual: number;
};

export type LiveFeedbackAssets = {
  /** accessibleInvestableAssets ÷ Freedom Number value (uncapped). */
  ratio: number;
  accessible: number;
  freedomNumber: number;
  /** Withdrawal rate as a fraction, e.g. 0.04. */
  withdrawalRate: number;
};

type LiveFeedbackProps = {
  passiveIncomeCoverage?: LiveFeedbackPassiveIncome | null;
  essentialShare?: LiveFeedbackEssentialShare | null;
  assetsRatio?: LiveFeedbackAssets | null;
  /** Muted hint lines for indicators that are not computable yet. */
  hints?: string[];
};

const boxClass =
  "rounded-lg bg-sage/50 px-4 py-3 text-sm leading-relaxed text-navy";

export default function LiveFeedback({
  passiveIncomeCoverage,
  essentialShare,
  assetsRatio,
  hints = [],
}: LiveFeedbackProps) {
  const hasIndicator =
    passiveIncomeCoverage != null ||
    essentialShare != null ||
    assetsRatio != null;
  if (!hasIndicator && hints.length === 0) return null;

  return (
    <div
      aria-label="Preliminary feedback based on the figures entered so far"
      className="space-y-3"
    >
      {passiveIncomeCoverage != null && (
        <p className={boxClass}>
          Your passive income currently covers{" "}
          <strong>
            {formatCoveragePercent(passiveIncomeCoverage.ratio)}
          </strong>{" "}
          of your monthly lifestyle expenses.
          <br />
          <span className="text-slate">
            {formatSGD(passiveIncomeCoverage.sustainableAnnual)} a year of
            sustainable passive income ÷{" "}
            {formatSGD(passiveIncomeCoverage.currentAnnual)} a year of
            current spending.
          </span>
        </p>
      )}
      {essentialShare != null && (
        <p className={boxClass}>
          Your essential expenses account for{" "}
          <strong>{formatCoveragePercent(essentialShare.share)}</strong> of
          your monthly spending (discretionary{" "}
          {formatCoveragePercent(1 - essentialShare.share)}).
          <br />
          <span className="text-slate">
            {formatSGD(essentialShare.essentialAnnual)} a year essential ÷{" "}
            {formatSGD(essentialShare.currentAnnual)} a year of current
            spending.
          </span>
        </p>
      )}
      {assetsRatio != null && (
        <p className={boxClass}>
          Your current accessible investment assets represent{" "}
          <strong>{formatCoveragePercent(assetsRatio.ratio)}</strong> of
          your capital-based Freedom Number.
          <br />
          <span className="text-slate">
            {formatSGD(assetsRatio.accessible)} of accessible assets ÷{" "}
            {formatSGD(assetsRatio.freedomNumber)} Freedom Number
            (withdrawal rate{" "}
            {formatCoveragePercent(assetsRatio.withdrawalRate)}).
          </span>
        </p>
      )}
      {hints.map((hint) => (
        <p key={hint} className="text-sm leading-relaxed text-slate">
          {hint}
        </p>
      ))}
      <p className="text-xs leading-relaxed text-slate">
        <span className="font-bold text-navy">Preliminary</span> — based on
        the figures you&apos;ve entered so far, not your final score.
      </p>
    </div>
  );
}
