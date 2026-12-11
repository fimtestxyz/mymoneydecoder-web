"use client";

import type { FreedomScoreV2Result } from "@/lib/freedom-score-v2";
import type {
  ResultsKeyFactor,
  ResultsNextStep,
} from "@/lib/freedom-score-results";

/**
 * What your score is saying (WP1, spec 3.7 Section E).
 *
 * Reframes the old "3 key factors behind your score" list into three
 * labelled observations built from the existing values only: your
 * financial strengths (strongest dimension + top key factor), your
 * main financial gap (weakest dimension), and your next opportunity
 * (the top move — the full list with links lives in the "What could
 * move your score" section below). Copy only; no new calculation.
 */
export default function ResultsInsights({
  result,
  keyFactors,
  nextSteps,
  plain = false,
}: {
  result: FreedomScoreV2Result;
  keyFactors: ResultsKeyFactor[];
  nextSteps: ResultsNextStep[];
  plain?: boolean;
}) {
  const strongest = result.score.strongest;
  const weakest = result.score.weakest;
  const topFactor = keyFactors[0] ?? null;
  const topMove = nextSteps[0] ?? null;

  return (
    <div
      className={
        plain ? "" : "mt-4 rounded-xl border border-sage bg-white px-5 py-4"
      }
    >
      <h3
        className={
          plain ? "sr-only" : "font-display text-lg font-bold text-navy"
        }
      >
        What your score is saying
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-slate">
        Three observations from your own figures: what is already
        working, what is holding the score back, and the change most
        likely to move it.
      </p>

      <div className="mt-4 space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
            Your financial strengths
          </p>
          {strongest !== null ? (
            <p className="mt-1 text-sm leading-relaxed text-navy">
              <strong className="font-display text-base">
                {strongest.label}
              </strong>{" "}
              — {Math.round(strongest.score ?? 0)} / 100
              {topFactor !== null && (
                <>
                  {" "}
                  · {topFactor.label} adds the most points to your score (
                  {topFactor.points.toFixed(1)} pts).
                </>
              )}
            </p>
          ) : (
            <p className="mt-1 text-sm leading-relaxed text-slate">
              No dimension is calculable yet — complete the missing
              inputs to see what is already working.
            </p>
          )}
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
            Your main financial gap
          </p>
          {weakest !== null ? (
            <>
              <p className="mt-1 text-sm leading-relaxed text-navy">
                <strong className="font-display text-base">
                  {weakest.label}
                </strong>{" "}
                — {Math.round(weakest.score ?? 0)} / 100 ·{" "}
                {Math.round(weakest.weight * 100)}% weight
              </p>
              {weakest.reason !== null && (
                <p className="mt-1 text-sm leading-relaxed text-slate">
                  {weakest.reason}
                </p>
              )}
            </>
          ) : (
            <p className="mt-1 text-sm leading-relaxed text-slate">
              No dimension is calculable yet — complete the missing
              inputs to see where the gap is.
            </p>
          )}
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
            Your next opportunity
          </p>
          {topMove !== null ? (
            <>
              <p className="mt-1 font-display text-base font-bold text-navy">
                {topMove.title}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate">
                {topMove.detail}
              </p>
            </>
          ) : (
            <p className="mt-1 text-sm leading-relaxed text-slate">
              No observation is available yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
