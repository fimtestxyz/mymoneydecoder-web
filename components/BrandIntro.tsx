import Link from "next/link";
import TrackedCtaLink from "@/components/TrackedCtaLink";
import { Emblem } from "@/components/Logo";

/**
 * Brand-led homepage intro — replaces the former Founder section
 * (Homepage Founder Section – Replacement Specification, 2026-12-07).
 * MyMoneyDecoder is the primary brand here; professional experience
 * supports its credibility rather than a founder personal journey.
 * Copy is verbatim from the spec, except the headline: the Featured
 * Articles Enhancement (2026-12-07) shortened it from "Beyond Building
 * Wealth. Towards Financial Freedom." to "Towards Financial Freedom."
 * because the featured section directly above this one now carries
 * "Beyond Building Wealth" as its H2. The credibility statement uses
 * the same domain list as the About page (§3) with no years figure.
 *
 * Homepage redesign (2026-12-11): the headline and primary CTA now
 * advance the journey instead of repeating Step 1 — "Your number is
 * only the start." with the CTA to the Full Freedom Score (Step 2).
 * The body paragraphs and the secondary link are unchanged.
 */
export default function BrandIntro() {
  return (
    <section aria-labelledby="brand-intro-heading" className="bg-navy text-ivory">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <Emblem light className="mx-auto mb-6 h-12 w-auto" />
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
            Introducing MyMoneyDecoder
          </p>
          <h2
            id="brand-intro-heading"
            className="mt-4 font-display text-4xl font-normal leading-tight text-ivory sm:text-5xl"
          >
            Your number is only the start.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-ivory/85">
            MyMoneyDecoder brings together financial insights, practical
            frameworks and interactive tools to help you understand, build,
            optimise and preserve wealth.
          </p>
          <p className="mt-4 text-base leading-relaxed text-ivory/70">
            Built on professional experience in banking, digital banking,
            wealth management analytics and financial data.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <TrackedCtaLink
              href="/tools/freedom-calculator"
              ctaId="final_full_freedom_score"
              ctaLabel="Take the Full Freedom Score"
              location="brand-intro"
              className="inline-flex min-h-[52px] items-center rounded-sm bg-ivory px-8 py-3.5 font-display text-base font-semibold tracking-wide text-navy transition-colors hover:bg-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
            >
              Take the Full Freedom Score
            </TrackedCtaLink>
            <Link
              href="/articles"
              className="inline-block rounded-sm border border-ivory/40 px-8 py-3.5 font-display text-base font-medium text-ivory transition-colors hover:border-ivory hover:bg-ivory/10"
            >
              Read the articles
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
