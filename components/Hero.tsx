import TrackedCtaLink from "@/components/TrackedCtaLink";
import TrackedLink from "@/components/TrackedLink";

const FREEDOM_CHECK_HREF = "#basic-freedom-check";

/**
 * Homepage hero — premium HNW redo (2026-12-10). Quiet private-bank
 * editorial confidence: fewer words, more whitespace, one large
 * question, a muted ivory CTA, and a minimal number treatment
 * instead of a SaaS card. The H1 stays the standing brand line
 * "Decode Money. Design Freedom." but is visually subordinate to
 * the question. The illustrative example is at HNW scale
 * (S$15,000/mo at a 4% withdrawal rate implies S$4,500,000) and
 * labelled illustrative; the benchmark line reuses the SingStat
 * HES 2023 retiree-household figure already sourced across the
 * articles. No "free / 30 seconds" lead-gen language — discretion
 * is the reassurance.
 */
export default function Hero() {
  return (
    <section className="bg-navy text-ivory">
      <div className="mx-auto max-w-6xl px-5 py-9 sm:px-6 sm:py-20 lg:py-28">
        <div className="grid gap-10 lg:gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-24">
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-[0.3em] text-gold">
              MyMoneyDecoder · Singapore
            </p>
            <h1 className="mt-4 font-display text-xl font-medium tracking-tight text-ivory/70 sm:text-2xl">
              Decode Money. Design Freedom.
            </h1>
            <p className="mt-6 font-display text-[2.35rem] font-normal leading-[1.08] tracking-tight text-ivory sm:mt-10 sm:text-6xl lg:text-7xl">
              How much is enough for work to become optional?
            </p>
            <p className="mt-5 max-w-md sm:mt-7 text-lg leading-relaxed text-ivory/75">
              Wealth is a system, not a salary.
            </p>
            <div className="mt-7 sm:mt-9">
              <TrackedCtaLink
                href={FREEDOM_CHECK_HREF}
                ctaId="hero_freedom_check"
                ctaLabel="Calculate My Freedom Number"
                location="hero"
                className="inline-flex min-h-[52px] w-full items-center justify-center rounded-sm bg-ivory px-8 py-3.5 font-display text-base font-semibold tracking-wide text-navy transition-colors hover:bg-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy sm:w-auto"
              >
                See my Freedom Number
              </TrackedCtaLink>
            </div>
            <p className="mt-4 text-sm text-ivory/60">
              Private by design — inputs stay on your device.
            </p>
          </div>

          <div
            aria-label="Illustrative Freedom Number example"
            className="self-end border-t border-gold/50 pt-6 lg:pb-2"
          >
            <p className="text-[13px] font-semibold uppercase tracking-[0.25em] text-ivory/50">
              Illustrative
            </p>
            <p className="mt-5 text-base leading-relaxed text-ivory/75">
              A month costing{" "}
              <span className="text-ivory">S$15,000</span>, at a 4%
              withdrawal rate, implies
            </p>
            <p className="mt-3 font-display text-5xl font-normal tracking-tight text-ivory sm:text-6xl">
              S$4,500,000
            </p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/60">
              Yet the average retiree household spent S$2,349 a month
              in 2023. Headline numbers mean little without the month
              behind them.
            </p>
          </div>
        </div>
            <p className="mt-12 border-t border-ivory/15 pt-5 lg:mt-16 text-base text-ivory/75">
              <span className="text-ivory/50">Reading&nbsp;·&nbsp;</span>
              <TrackedLink
                href="/articles/how-to-optimise-500k-cash-singapore"
                events={[
                  {
                    event: "article_click",
                    article_slug: "how-to-optimise-500k-cash-singapore",
                    article_title:
                      "S$500,000 cash: latest rates, compared fairly",
                    location: "homepage-hero",
                  },
                ]}
                className="inline-flex min-h-[44px] items-center font-medium text-ivory underline decoration-gold/60 underline-offset-4 transition-colors hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                S$500,000 cash: latest rates, compared fairly
              </TrackedLink>
            </p>
      </div>
    </section>
  );
}
