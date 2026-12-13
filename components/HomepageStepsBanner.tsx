/**
 * HomepageStepsBanner — the four steps, up front (2026-12-12).
 *
 * Sits directly under the hero, before the Basic Freedom Check,
 * so a first-time visitor sees the whole journey — Discover →
 * Understand → Plan → Improve — before being asked for a single
 * figure. It replaces the small arc line that used to sit inside
 * the hero. Orientation only: no CTA of its own, each step is a
 * quiet anchor to its stage section further down the page, so
 * the banner doubles as navigation.
 *
 * Mobile-first: 2×2 grid on phones (four across would squeeze
 * each step to ~90px and wrap the descriptors awkwardly), one
 * row of four from lg up with chevron connectors. Numbers match
 * the 01–04 stage eyebrows on the sections below.
 */
const STEPS = [
  {
    number: "01",
    name: "Discover",
    descriptor: "See your number",
    href: "#basic-freedom-check",
  },
  {
    number: "02",
    name: "Understand",
    descriptor: "Six pillars, plain words",
    href: "#understand",
  },
  {
    number: "03",
    name: "Plan",
    descriptor: "Score it, then plan it",
    href: "#freedom-journey",
  },
  {
    number: "04",
    name: "Improve",
    descriptor: "One email a week",
    href: "#improve",
  },
] as const;

export default function HomepageStepsBanner() {
  return (
    <nav aria-label="The four steps" className="border-b border-sage bg-white">
      <div className="mx-auto max-w-container-standard px-4 py-5 sm:px-6 sm:py-6">
        <p className="text-center text-[13px] font-semibold text-slate">
          Four steps, in order. Start at the top — each one builds on
          the last.
        </p>
        <ol className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 lg:grid-cols-4 lg:gap-x-0">
          {STEPS.map((step, index) => (
            <li key={step.number} className="relative">
              {/* Connector chevron between steps, wide screens only. */}
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -left-2 top-1/2 hidden -translate-y-1/2 text-lg font-semibold text-gold-dark lg:block"
                >
                  →
                </span>
              )}
              <a
                href={step.href}
                className="group flex min-h-[44px] items-center gap-3 rounded-card px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-dark focus-visible:ring-offset-2 lg:justify-center"
              >
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy font-display text-sm font-bold text-gold"
                >
                  {step.number}
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-base font-extrabold leading-tight text-navy group-hover:text-emerald-dark">
                    {step.name}
                  </span>
                  <span className="block text-[13px] leading-snug text-slate">
                    {step.descriptor}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
