/**
 * Hero infographic — "SRS Is More Than a Tax Decision". The SRS
 * decision as a five-stage journey, ending in financial freedom.
 * Pure markup (no image) so the text stays exact and selectable; the
 * Instagram PNG twin lives in ~/workspace/mmd-srs-infographics/.
 */

const STEPS = [
  {
    label: "TAX SAVING",
    detail: "Up to S$3,672 back in YA 2027 — real money, but not the whole story.",
  },
  {
    label: "INVESTMENT GROWTH",
    detail: "Invested inside SRS, it compounds for decades — if you invest it at all.",
  },
  {
    label: "LIQUIDITY TRADE-OFF",
    detail: "Locked away until 64 without penalty. No refunds once contributed.",
  },
  {
    label: "FIRE TIMELINE",
    detail: "It funds the years after 64 — not the bridge to an early retirement.",
  },
  {
    label: "FINANCIAL FREEDOM",
    detail: "Money with a job, pointed at the life you actually want.",
  },
] as const;

export default function SrsJourneyInfographic() {
  return (
    <section
      aria-labelledby="srs-journey-heading"
      className="overflow-hidden rounded-card bg-navy px-6 py-8 text-center text-ivory sm:px-10"
    >
      <h2
        id="srs-journey-heading"
        className="font-display text-2xl font-extrabold leading-tight text-ivory sm:text-3xl"
      >
        SRS Is More Than a Tax Decision
      </h2>
      <div className="mx-auto mt-8 flex max-w-xl flex-col items-center">
        {STEPS.map((step, index) => (
          <div key={step.label} className="flex w-full flex-col items-center">
            <div className="w-full rounded-xl border border-ivory/25 bg-ivory/10 px-5 py-4">
              <p className="font-display text-lg font-extrabold tracking-wide text-ivory">
                {step.label}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ivory/75">
                {step.detail}
              </p>
            </div>
            {index < STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className="py-1 font-display text-xl font-extrabold leading-none text-gold"
              >
                ↓
              </span>
            )}
          </div>
        ))}
      </div>
      <p className="mx-auto mt-8 max-w-xl border-t border-ivory/20 pt-5 text-sm leading-relaxed text-ivory/85">
        A tax saving is useful only if it supports the life you&rsquo;re
        trying to build.
      </p>
    </section>
  );
}
