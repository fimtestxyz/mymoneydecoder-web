import Link from "next/link";
import {
  EDITORIAL_PROMISE,
  PILLARS,
  SITE_URL,
  TAGLINE,
  type PillarSlug,
} from "@/content/site";
import { aboutPageJsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import {
  FlagIcon,
  HeartIcon,
  LandmarkIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  TrendingUpIcon,
} from "@/components/icons";
import { buttonClasses } from "@/lib/button-classes";
import Newsletter from "@/components/Newsletter";

/** One simple icon per pillar, matching the homepage pillar grid. */
const PILLAR_ICONS: Record<
  PillarSlug,
  React.ComponentType<{ className?: string }>
> = {
  "wealth-foundations": LandmarkIcon,
  "wealth-building": TrendingUpIcon,
  "fire-and-freedom": FlagIcon,
  "wealth-optimisation": SlidersHorizontalIcon,
  "wealth-preservation": ShieldCheckIcon,
  "life-and-money": HeartIcon,
};

/**
 * Founder timeline (Journey Phase 3B) — the four areas behind
 * the 20 years, as a visual strip instead of a corporate
 * paragraph. No dates and no personal financial figures: the
 * story is experience and perspective, never income or a
 * personal timeline of wealth.
 */
const FOUNDER_TIMELINE = [
  { label: "Banking", line: "How money products really work" },
  { label: "Digital banking", line: "How people actually use them" },
  { label: "Wealth analytics", line: "What the numbers say, in aggregate" },
  { label: "Financial data", line: "Sources, definitions, honest dates" },
] as const;

export const metadata = pageMetadata({
  title: "About MyMoneyDecoder — Financial Freedom",
  // Absolute: the title already carries the brand, so the layout
  // template must not append "— MyMoneyDecoder" a second time.
  absoluteTitle: "About MyMoneyDecoder — Financial Freedom",
  description:
    "The maths of enough, in Singapore: how much households past the basics need for work to become a choice. No product commissions or affiliate links.",
  path: "/about",
});

/**
 * About — restructured Journey Phase 3B (2026-12-15): the
 * founder story comes first, not buried under corporate
 * headings; a timeline visual carries the 20 years and the
 * six pillars stay as tiles; the newsletter ask (with sample
 * issue) sits early, after the founder, instead of after
 * ~999 words in the footer; corporate methodology copy is
 * trimmed to the trust essentials. Settled decisions
 * preserved: H1 "Financial freedom is personal. Understanding
 * it shouldn't be complicated.", founder 20 years, no founder
 * Instagram, Editorial Policy link, CTA to
 * /tools/freedom-calculator, §5.4 AI wording verbatim, no
 * personal financial disclosure. The footer compact
 * newsletter is suppressed on /about
 * (components/FooterNewsletter.tsx) so the ask appears once.
 */
export default function AboutPage() {
  return (
    <div className="bg-ivory">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              { name: "About MyMoneyDecoder", url: `${SITE_URL}/about` },
            ]),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(aboutPageJsonLd()),
        }}
      />

      {/* Hero — settled H1. The homepage hero H1 stays
          "Decode Money. Design Freedom." (components/Hero.tsx). */}
      <header className="mx-auto max-w-container-reading px-4 pb-12 pt-16 text-center sm:px-6 sm:pt-20">
        <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
          About MyMoneyDecoder
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-5xl">
          Financial freedom is personal. Understanding it
          shouldn&rsquo;t be complicated.
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-slate">
          How much is enough? Answered with Singapore maths, no product commissions or affiliate links — for households past the basics, asking when
          work can become a choice, not a must.
        </p>
      </header>

      {/* Founder first — the person, then the timeline visual.
          Text-led, no portrait, no personal Instagram links.
          Years figure is 20 per the user's decision 2026-12-07
          (About v3.0 decision 1). */}
      <section
        aria-labelledby="founder-heading"
        className="border-t border-sage bg-white"
      >
        <div className="mx-auto max-w-container-standard px-4 py-section sm:px-6 sm:py-16">
          <div className="mx-auto max-w-container-reading">
            <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
              The founder
            </p>
            <h2
              id="founder-heading"
              className="mt-3 font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
            >
              I&rsquo;m Yumi. I built the publication I couldn&rsquo;t
              find.
            </h2>
            <div className="mt-6 space-y-5 text-lg leading-relaxed text-slate">
              <p>
                I founded MyMoneyDecoder after 20 years across
                banking, digital banking, wealth management analytics
                and financial data. Too much money content exists to
                sell a product, so the maths bends towards the sale.
              </p>
              <p>
                This publication has no product commissions or affiliate links, so the maths
                has to stand on its own: structured analysis, clear
                definitions, figures linked to their sources — so a
                simple question, how much is enough, gets a straight
                answer.
              </p>
              <p>
                That experience informs how I explain money. It is not
                a licence, and it does not turn general education into
                personal advice — which is why you will find
                frameworks and calculators here, not personal claims.
              </p>
            </div>
          </div>

          {/* Timeline visual: 20 years, four areas, no dates. */}
          <ol className="mx-auto mt-12 grid max-w-container-standard grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FOUNDER_TIMELINE.map((step, index) => (
              <li
                key={step.label}
                className="relative rounded-xl border border-sage bg-ivory p-6"
              >
                <p className="font-display text-2xl font-extrabold text-gold-dark">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <p className="mt-2 font-display text-lg font-bold text-navy">
                  {step.label}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate">
                  {step.line}
                </p>
                {index < FOUNDER_TIMELINE.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-4 top-1/2 hidden -translate-y-1/2 font-display text-xl font-extrabold text-emerald-dark lg:block"
                  >
                    →
                  </span>
                )}
              </li>
            ))}
          </ol>
          <p className="mt-6 text-center text-sm font-semibold text-navy">
            20 years, four lenses — one question: how much is enough
            for work to become a choice?
          </p>
        </div>
      </section>

      {/* Newsletter ask, early — with the sample-issue visual.
          Same Kit form and payload as every variant (email +
          coarse "about" source label); no figures are sent. */}
      <Newsletter source="about" variant="default" showSample />

      {/* Why it exists — the editorial promise, compact. */}
      <section
        aria-labelledby="our-story-heading"
        className="border-t border-sage"
      >
        <div className="mx-auto max-w-container-reading px-4 py-section sm:px-6 sm:py-16">
          <h2
            id="our-story-heading"
            className="font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
          >
            Why MyMoneyDecoder exists
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-slate">
            Not retire-early hype. Not product advice. The maths of
            enough, in plain words — and it changes what we write:
          </p>
          <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {EDITORIAL_PROMISE.map((item) => (
              <li key={item.title} className="border-l-2 border-gold/70 pl-4">
                <p className="font-display text-lg font-bold text-navy">
                  {item.title}
                </p>
                <p className="mt-1 leading-relaxed text-slate">{item.line}</p>
              </li>
            ))}
            <li className="border-l-2 border-gold/70 pl-4">
              <p className="font-display text-lg font-bold text-navy">
                Calculators that end in actions
              </p>
              <p className="mt-1 leading-relaxed text-slate">
                Free, no sign-up, your figures stay on your device.
                Every result names your top lever and the next steps.
              </p>
            </li>
            <li className="border-l-2 border-gold/70 pl-4">
              <p className="font-display text-lg font-bold text-navy">
                Work-optional, not retire-early hype
              </p>
              <p className="mt-1 leading-relaxed text-slate">
                The goal is a Tuesday where work is a choice. We count
                paper wealth — home and CPF — separately from spendable
                money, because only one of them pays for that Tuesday.
              </p>
            </li>
          </ul>
        </div>
      </section>

      {/* Six pillars — tiles, short descriptions only. */}
      <section
        aria-labelledby="framework-heading"
        className="border-t border-sage bg-white"
      >
        <div className="mx-auto max-w-container-standard px-4 py-section sm:px-6 sm:py-16">
          <p className="text-center text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
            Our Framework
          </p>
          <h2
            id="framework-heading"
            className="mx-auto mt-3 max-w-container-reading text-center font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
          >
            Six pillars, one journey
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-lg leading-relaxed text-slate">
            From a strong foundation to aligning money with life —
            start where your question is.
          </p>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((pillar) => {
              const Icon = PILLAR_ICONS[pillar.slug];
              return (
                <article key={pillar.slug} className="h-full">
                  <Link
                    href={pillar.href}
                    aria-label={`Explore ${pillar.title}`}
                    className="group flex h-full flex-col rounded-xl border border-sage bg-ivory p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-display text-2xl font-extrabold text-gold-dark">
                        {pillar.number}
                      </p>
                      <Icon className="h-6 w-6 text-emerald-dark" />
                    </div>
                    <h3 className="mt-3 font-display text-xl font-bold text-navy transition-colors group-hover:text-emerald-dark">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 flex-1 font-semibold text-navy">
                      {pillar.description}
                    </p>
                    <span className="mt-4 text-sm font-semibold text-emerald-dark group-hover:text-navy">
                      Explore →
                    </span>
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trust essentials — trimmed corporate copy; the full
          standards live in the Editorial Policy. */}
      <section
        aria-labelledby="methodology-heading"
        className="border-t border-sage"
      >
        <div className="mx-auto max-w-container-reading px-4 py-section sm:px-6 sm:py-16">
          <h2
            id="methodology-heading"
            className="font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
          >
            How we keep the maths honest
          </h2>
          <ul className="mt-8 space-y-5 text-lg leading-relaxed text-slate">
            <li className="border-l-2 border-gold/70 pl-4">
              <strong className="font-display text-navy">
                Sources you can check.
              </strong>{" "}
              For Singapore matters we refer to MAS, CPF Board, IRAS,
              SGX and other official sources, linked where they
              support an important figure.
            </li>
            <li className="border-l-2 border-gold/70 pl-4">
              <strong className="font-display text-navy">
                Assumptions in the open.
              </strong>{" "}
              Calculators explain their methodology, inputs,
              definitions and limitations. Illustrative results are
              never presented as guaranteed outcomes.
            </li>
            <li className="border-l-2 border-gold/70 pl-4">
              <strong className="font-display text-navy">
                Honest dates.
              </strong>{" "}
              We show publication and update dates, and a
              last-verified date only when a figure has actually been
              checked.
            </li>
          </ul>
          {/* Enhancement §5.4 AI wording, verbatim. */}
          <p className="mt-8 text-lg leading-relaxed text-slate">
            MyMoneyDecoder may use AI-assisted tools to support
            research, analysis and content development. Published
            material is reviewed and edited for clarity, accuracy and
            relevance. Sources and assumptions are provided where
            appropriate.
          </p>
          <p className="mt-5 text-lg leading-relaxed text-slate">
            MyMoneyDecoder provides general financial education,
            information and analytical tools. It is not licensed by
            the Monetary Authority of Singapore (MAS) and does not
            provide financial advice — consider your own
            circumstances, and seek professional advice where
            necessary.
          </p>
          <p className="mt-8">
            <Link
              href="/legal/editorial-policy"
              className="font-semibold text-emerald-dark underline-offset-4 hover:text-navy hover:underline"
            >
              Read Our Editorial Policy →
            </Link>
          </p>
        </div>
      </section>

      {/* Philosophy — short, human-centred. */}
      <section
        aria-labelledby="philosophy-heading"
        className="border-t border-sage bg-white"
      >
        <div className="mx-auto max-w-container-reading px-4 py-section text-center sm:px-6 sm:py-16">
          <h2
            id="philosophy-heading"
            className="font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
          >
            Wealth is a means, not the destination.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-slate">
            Financial success is not simply accumulating more. It is
            understanding your position, making informed choices, and
            creating control over your time, priorities and lifestyle.
            Wealth should support the life you want to live.
          </p>
          <p className="mt-8 font-display text-xl font-extrabold tracking-wide text-emerald-dark">
            {TAGLINE}
          </p>
        </div>
      </section>

      {/* Call to action — settled destination: Full Freedom Score. */}
      <section aria-labelledby="cta-heading" className="bg-navy text-ivory">
        <div className="mx-auto max-w-container-reading px-4 py-16 text-center sm:px-6 sm:py-section-lg">
          <h2
            id="cta-heading"
            className="font-display text-3xl font-extrabold leading-tight text-ivory sm:text-4xl"
          >
            Start understanding your financial freedom.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-ivory/85">
            Take the first step towards understanding your financial
            position with the Freedom Score.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/tools/freedom-calculator"
              className={buttonClasses({ variant: "primary", size: "lg" })}
            >
              Get your Freedom Score
            </Link>
            <Link
              href="/articles"
              className={buttonClasses({ variant: "secondaryDark", size: "lg" })}
            >
              Read the articles
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
