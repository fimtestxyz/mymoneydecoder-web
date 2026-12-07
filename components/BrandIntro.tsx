import Link from "next/link";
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
 */
export default function BrandIntro() {
  return (
    <section aria-labelledby="brand-intro-heading" className="bg-navy text-ivory">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <Emblem light className="mx-auto mb-6 h-12 w-auto" />
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
            Introducing MyMoneyDecoder
          </p>
          <h2
            id="brand-intro-heading"
            className="mt-4 font-display text-3xl font-extrabold leading-tight text-ivory sm:text-4xl"
          >
            Towards Financial Freedom.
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
            <Link
              href="/about"
              className="inline-block rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
            >
              Explore Our Framework
            </Link>
            <Link
              href="/articles"
              className="inline-block rounded-full border border-ivory/60 px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:border-ivory hover:bg-ivory/10"
            >
              Discover Our Insights
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
