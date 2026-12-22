/**
 * ResultsBar — the shared visual progress bar for calculator results
 * Shared component: every calculator result view uses this same bar.
 * (2.0 spec §6A/§6E: dynamic visual results).
 *
 * One visual language for every "how far along are you" figure: FI
 * progress (accessible assets ÷ Freedom Number), passive income
 * coverage (sustainable passive income ÷ retirement spending), and
 * emergency-fund cover. The bar is a real progressbar for assistive
 * tech, the percentage is always written out as text next to it, and
 * the caption says what the figure is a share of — a bar without that
 * context would be decoration. A ratio above 1 (more than covered)
 * shows its full percentage in text while the bar caps at 100%.
 * When the figure cannot be calculated, the bar says so instead of
 * showing 0% — a missing figure is never presented as no progress.
 */

export default function ResultsBar({
  label,
  ratio,
  caption,
}: {
  /** Visible label for the figure, e.g. "FI progress". */
  label?: string;
  /** The figure as a fraction (0.8 = 80%), or null when not calculable. */
  ratio: number | null | undefined;
  /** What the figure is a share of, e.g. "of your Freedom Number". */
  caption?: string;
}) {
  if (ratio === null || ratio === undefined || !Number.isFinite(ratio)) {
    return (
      <div>
        {label !== undefined && (
          <p className="text-xs font-bold uppercase tracking-wide text-slate">
            {label}
          </p>
        )}
        <p className="mt-1 text-sm leading-relaxed text-slate">
          Not calculable yet
        </p>
        {caption !== undefined && (
          <p className="mt-1 text-sm leading-relaxed text-slate">
            {caption}
          </p>
        )}
      </div>
    );
  }

  const percent = ratio < 1 ? Math.min(99, Math.round(ratio * 100)) : Math.round(ratio * 100);
  const barPercent = Math.min(100, Math.max(0, percent));

  return (
    <div>
      <p className="flex flex-wrap items-baseline justify-between gap-2">
        {label !== undefined && (
          <span className="text-xs font-bold uppercase tracking-wide text-slate">
            {label}
          </span>
        )}
        <span className="font-display text-2xl font-extrabold text-navy">
          {percent}%
        </span>
      </p>
      <div
        className="mt-2 h-2.5 overflow-hidden rounded-full bg-sage/60"
        role="progressbar"
        aria-valuenow={barPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Progress"}
      >
        <div
          className="h-full rounded-full bg-emerald"
          style={{ width: `${barPercent}%` }}
        />
      </div>
      {caption !== undefined && (
        <p className="mt-2 text-sm leading-relaxed text-slate">{caption}</p>
      )}
    </div>
  );
}
