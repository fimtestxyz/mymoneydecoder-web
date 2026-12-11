/**
 * Visual 1 — "Salary vs Investment Income".
 * A simple conceptual visual, not a chart of real figures: twelve
 * equal monthly bars for a salary against irregular, varying-height
 * bars for investment distributions across the same year.
 */
export default function SalaryVsIncomeVisual() {
  const salaryBars = Array.from({ length: 12 }, (_, i) => i);
  // Irregular distributions: some months nothing, some months a
  // larger payout — the shape of dividend and interest income.
  const incomeHeights = [0, 55, 0, 90, 0, 40, 0, 75, 0, 100, 0, 60];
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  return (
    <figure
      aria-label="A salary arrives as twelve equal monthly payments; investment income arrives irregularly, in varying amounts, across the year"
      className="my-8 overflow-hidden rounded-card border border-sage bg-white"
    >
      <figcaption className="border-b border-sage bg-ivory px-6 py-4 font-display text-lg font-extrabold text-navy">
        Salary vs investment income
      </figcaption>
      <div className="grid gap-6 px-6 py-6 sm:grid-cols-2">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-dark">
            A monthly salary
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate">
            The same amount, every month. Predictable, measurable,
            recognised.
          </p>
          <div
            className="mt-4 flex h-28 items-end gap-1.5"
            aria-hidden="true"
          >
            {salaryBars.map((i) => (
              <div
                key={i}
                className="flex-1 rounded-t bg-emerald"
                style={{ height: "62%" }}
              />
            ))}
          </div>
          <div
            className="mt-1 flex gap-1.5 text-[10px] text-slate/80"
            aria-hidden="true"
          >
            {months.map((m) => (
              <span key={m} className="flex-1 text-center">
                {m.slice(0, 1)}
              </span>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-navy">
            Investment income
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate">
            Quarterly, semi-annual, irregular — and the amounts move
            with markets.
          </p>
          <div
            className="mt-4 flex h-28 items-end gap-1.5"
            aria-hidden="true"
          >
            {incomeHeights.map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t bg-gold"
                style={{ height: h === 0 ? "4%" : `${h}%` }}
              />
            ))}
          </div>
          <div
            className="mt-1 flex gap-1.5 text-[10px] text-slate/80"
            aria-hidden="true"
          >
            {months.map((m) => (
              <span key={m} className="flex-1 text-center">
                {m.slice(0, 1)}
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="border-t border-sage bg-ivory px-6 py-3 text-xs leading-relaxed text-slate/80">
        Illustrative pattern only — not real income figures. The point
        is the shape: one is a metronome, the other is weather.
      </p>
    </figure>
  );
}
