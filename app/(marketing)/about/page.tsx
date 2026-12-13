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

/**
 * About v3.0 §4 — the spec's per-pillar long descriptions, page-local
 * to /about. The pillar landing pages keep their own PILLAR_INTROS.
 */
const ABOUT_PILLAR_DESCRIPTIONS: Record<PillarSlug, string> = {
  "wealth-foundations":
    "Understand the fundamentals of personal finance, cash flow, budgeting, financial planning and asset allocation.",
  "wealth-building":
    "Explore wealth accumulation, investing principles, portfolio growth and long-term compounding.",
  "fire-and-freedom":
    "Understand financial independence, retirement readiness, passive income and the different paths towards greater financial freedom.",
  "wealth-optimisation":
    "Explore ways to improve financial efficiency, manage cash, optimise financial structures and make informed wealth decisions.",
  "wealth-preservation":
    "Understand risk management, insurance, estate planning and strategies for protecting accumulated wealth.",
  "life-and-money":
    "Explore how financial decisions connect with lifestyle choices, family priorities, personal goals and different stages of life.",
};

/** About v3.0 §4 — one simple icon per pillar, matching the homepage pillar grid. */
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

export const metadata = pageMetadata({
  title: "About MyMoneyDecoder — Wealth Intelligence & Financial Freedom",
  // Absolute: the title already carries the brand, so the layout
  // template must not append "— MyMoneyDecoder" a second time.
  absoluteTitle:
    "About MyMoneyDecoder — Wealth Intelligence & Financial Freedom",
  description:
    "The maths of enough, in Singapore: how much Singapore households past the basics need for work to become a choice. Nothing to sell you — no product commissions or affiliate links.",
  path: "/about",
});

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

      {/* Section 1 — Hero (About v3.0 §3). The H1 here is the /about
          headline; the homepage hero H1 stays "Decode Money. Design
          Freedom." — see components/Hero.tsx. */}
      <header className="mx-auto max-w-container-reading px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-20">
        <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
          About MyMoneyDecoder
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-5xl">
          How much is enough? Answered with Singapore maths, nothing to
          sell you.
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-slate">
          MyMoneyDecoder is for Singapore households past the basics —
          people with money left over each month, asking when work can
          become a choice, not a must. Not retire-early hype. Not
          product advice. The maths of enough, in plain words.
        </p>
        <p className="mt-8 font-display text-xl font-extrabold tracking-wide text-emerald-dark">
          {TAGLINE}
        </p>
      </header>

      {/* Section 2 — Our Story */}
      <section
        aria-labelledby="our-story-heading"
        className="border-t border-sage"
      >
        <div className="mx-auto max-w-container-reading px-4 py-section sm:px-6 sm:py-16">
          <h2
            id="our-story-heading"
            className="font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
          >
            Why MyMoneyDecoder Exists
          </h2>
          <div className="mt-6 space-y-5 text-lg leading-relaxed text-slate">
            <p>
              Most money content exists to sell something: a product, a
              course, a sign-up. The maths bends towards the sale.
            </p>
            <p>
              This publication has nothing to sell you, so the maths has
              to stand on its own. That is the whole editorial model —
              and it changes what we write:
            </p>
          </div>
          <ul className="mt-8 space-y-5">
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
                Free, no sign-up, your figures stay on your device. Every
                result names your top lever and the next steps — never a
                bare number.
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

      {/* Section 3 — The Founder. Text-led, no portrait, no personal
          Instagram links. Years figure is 20 per the user's decision
          2026-12-07 (About v3.0 decision 1). */}
      <section
        aria-labelledby="founder-heading"
        className="border-t border-sage bg-white"
      >
        <div className="mx-auto max-w-container-reading px-4 py-section sm:px-6 sm:py-16">
          <h2
            id="founder-heading"
            className="font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
          >
            Professional Experience. A Practical Perspective.
          </h2>
          <div className="mt-6 space-y-5 text-lg leading-relaxed text-slate">
            <p>
              I founded MyMoneyDecoder after 20 years across banking,
              digital banking, wealth management analytics and financial
              data. That experience informs how I explain money — it is
              not a licence, and it does not turn general education into
              personal advice.
            </p>
            <p>
              Too much financial content exists to sell a product. This
              platform does the opposite: structured analysis, clear
              definitions, and figures linked to their sources — so a
              simple question, how much is enough, gets a straight
              answer.
            </p>
            <p>
              Rather than relying on personal financial claims or
              one-size-fits-all rules, MyMoneyDecoder focuses on helping
              individuals understand their own financial position through
              transparent frameworks, educational resources and practical
              tools.
            </p>
          </div>
        </div>
      </section>

      {/* Section 4 — Our Framework */}
      <section
        aria-labelledby="framework-heading"
        className="border-t border-sage"
      >
        <div className="mx-auto max-w-container-standard px-4 py-section sm:px-6 sm:py-16">
          <p className="text-center text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
            Our Framework
          </p>
          <h2
            id="framework-heading"
            className="mx-auto mt-3 max-w-container-reading text-center font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
          >
            A Holistic Framework for Wealth and Freedom
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-lg leading-relaxed text-slate">
            We organise our content and resources around six interconnected
            pillars. Together, they cover the key stages and dimensions of an
            individual&rsquo;s wealth journey — from building a strong
            foundation to aligning money with life.
          </p>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((pillar) => {
              const Icon = PILLAR_ICONS[pillar.slug];
              return (
                <article key={pillar.slug} className="h-full">
                  <Link
                    href={pillar.href}
                    aria-label={`Explore ${pillar.title}`}
                    className="group flex h-full flex-col rounded-xl border border-sage bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-md"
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
                    <p className="mt-2 font-semibold text-navy">
                      {pillar.description}
                    </p>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate">
                      {ABOUT_PILLAR_DESCRIPTIONS[pillar.slug]}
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

      {/* Section 5 — Methodology and Editorial Standards */}
      <section
        aria-labelledby="methodology-heading"
        className="border-t border-sage bg-white"
      >
        <div className="mx-auto max-w-container-reading px-4 py-section sm:px-6 sm:py-16">
          <h2
            id="methodology-heading"
            className="font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
          >
            Clarity, Transparency and Responsible Financial Education
          </h2>
          <div className="mt-6 space-y-5 text-lg leading-relaxed text-slate">
            <p>
              Financial information should be useful, understandable and
              transparent.
            </p>
            <p>
              MyMoneyDecoder aims to make financial concepts easier to
              evaluate by explaining the sources, assumptions and limitations
              behind our content and tools.
            </p>
            {/* Enhancement §5.4 AI wording, verbatim — retained from the
                previous /about page. */}
            <p>
              MyMoneyDecoder may use AI-assisted tools to support research,
              analysis and content development. Published material is reviewed
              and edited for clarity, accuracy and relevance. Sources and
              assumptions are provided where appropriate.
            </p>
          </div>

          <h3 className="mt-10 font-display text-xl font-bold text-navy">
            Research and Sources
          </h3>
          <div className="mt-4 space-y-5 text-lg leading-relaxed text-slate">
            <p>
              Where relevant, our content draws on official information,
              publicly available data, industry publications and other
              credible sources.
            </p>
            <p>
              For Singapore-specific financial matters, we refer to relevant
              sources such as MAS, CPF Board, IRAS, SGX, government agencies
              and financial institutions.
            </p>
            <p>
              Readers should be able to identify the original sources used to
              support important factual statements.
            </p>
          </div>

          <h3 className="mt-10 font-display text-xl font-bold text-navy">
            Transparent Calculations
          </h3>
          <div className="mt-4 space-y-5 text-lg leading-relaxed text-slate">
            <p>
              Our calculators and financial frameworks are designed to help
              users explore their financial position and understand possible
              scenarios.
            </p>
            <p>Where applicable, we explain:</p>
            <ul className="list-disc space-y-2 pl-6">
              <li>Calculation methodology.</li>
              <li>Inputs and assumptions.</li>
              <li>Definitions used.</li>
              <li>Important limitations.</li>
              <li>Factors that may affect results.</li>
            </ul>
            <p>
              Illustrative results should not be presented as guaranteed
              outcomes.
            </p>
          </div>

          <h3 className="mt-10 font-display text-xl font-bold text-navy">
            Content Updates
          </h3>
          <div className="mt-4 space-y-5 text-lg leading-relaxed text-slate">
            <p>
              We aim to review and update content when there are material
              changes to relevant rules, rates, market information or other
              underlying facts.
            </p>
            <p>
              We display publication and update dates, and use a
              last-verified date for information that changes frequently,
              such as bank rates and promotions, only when it has actually
              been checked.
            </p>
          </div>

          <h3 className="mt-10 font-display text-xl font-bold text-navy">
            Educational Scope
          </h3>
          <div className="mt-4 space-y-5 text-lg leading-relaxed text-slate">
            <p>
              MyMoneyDecoder provides general financial education, information
              and analytical tools. MyMoneyDecoder is not licensed by the
              Monetary Authority of Singapore (MAS) and does not provide
              financial advice.
            </p>
            <p>
              Our content and calculators are not a substitute for
              personalised financial, investment, legal or tax advice. Users
              should consider their individual circumstances and seek
              appropriate professional advice where necessary.
            </p>
          </div>

          <p className="mt-10">
            <Link
              href="/legal/editorial-policy"
              className="font-semibold text-emerald-dark underline-offset-4 hover:text-navy hover:underline"
            >
              Read Our Editorial Policy →
            </Link>
          </p>
        </div>
      </section>

      {/* Section 6 — Our Philosophy */}
      <section
        aria-labelledby="philosophy-heading"
        className="border-t border-sage"
      >
        <div className="mx-auto max-w-container-reading px-4 py-section text-center sm:px-6 sm:py-16">
          <h2
            id="philosophy-heading"
            className="font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
          >
            Wealth Is a Means, Not the Destination.
          </h2>
          <div className="mt-6 space-y-5 text-lg leading-relaxed text-slate">
            <p>Financial success is not simply about accumulating more money.</p>
            <p>
              It is about having a clearer understanding of your financial
              position, making informed choices and creating greater control
              over your time, priorities and lifestyle.
            </p>
            <p>
              At MyMoneyDecoder, we believe wealth should support the life you
              want to live.
            </p>
          </div>
          <p className="mt-8 font-display text-xl font-extrabold tracking-wide text-emerald-dark">
            {TAGLINE}
          </p>
        </div>
      </section>

      {/* Section 7 — Call to Action */}
      <section aria-labelledby="cta-heading" className="bg-navy text-ivory">
        <div className="mx-auto max-w-container-reading px-4 py-16 text-center sm:px-6 sm:py-section-lg">
          <h2
            id="cta-heading"
            className="font-display text-3xl font-extrabold leading-tight text-ivory sm:text-4xl"
          >
            Start Understanding Your Financial Freedom.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-ivory/85">
            Take the first step towards understanding your financial position
            with the Full Freedom Score.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/tools/freedom-calculator"
              className={buttonClasses({ variant: "primary", size: "lg" })}
            >
              Take the Full Freedom Score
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
