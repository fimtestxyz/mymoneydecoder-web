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
 *
 * SEO/GEO audit 2026-12-24: "Small steps, every week" implied the
 * weekly email subscription stopped 2026-12-22; eyebrow/headline
 * now point at the Basic Freedom Check instead.
 */
export default function BrandIntro() {
  return (
    <section id="improve" aria-labelledby="brand-intro-heading" className="scroll-mt-24 bg-navy text-ivory">
      <div className="mx-auto max-w-container-standard px-4 py-section sm:px-6 sm:py-16">
        <div className="mx-auto max-w-container-reading text-center">
          <Emblem light className="mx-auto mb-6 h-12 w-auto" sizes="78px" />
          <p className="text-xs font-bold uppercase tracking-eyebrow text-gold">
            Basic Freedom Check
          </p>
          <h2
            id="brand-intro-heading"
            className="mt-4 font-display text-4xl font-normal leading-tight text-ivory sm:text-5xl"
          >
            See your number free.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-ivory/85">
            I built MyMoneyDecoder for people like us: Singapore
            households past the basics, with money left over each
            month, wondering how much is enough before work becomes a
            choice.
          </p>
          <p className="mt-4 text-base leading-relaxed text-ivory/70">
            I have spent 20 years in banking and financial data. I do
            not earn product commissions or affiliate links, so the
            maths here has to stand on its own.
          </p>
        </div>
      </div>
    </section>
  );
}
