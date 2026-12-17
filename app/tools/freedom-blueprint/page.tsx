import Link from "next/link";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import BlueprintNotifyMe from "@/components/BlueprintNotifyMe";
import BlueprintQuestionnaire from "@/components/BlueprintQuestionnaire";
import FreedomJourneyStrip from "@/components/FreedomJourneyStrip";
import Disclaimer from "@/components/Disclaimer";
import Disclosure from "@/components/calculator/Disclosure";
import FaqSection from "@/components/FaqSection";
import { BLUEPRINT_FAQS } from "@/lib/tool-faqs";
import { faqPageJsonLd, pageMetadata, webApplicationJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/content/site";
import { PageHeader } from "@/components/PageHeader";

export const metadata = pageMetadata({
  title: "Freedom Footprint — Singapore",
  description:
    "Build your free Freedom Footprint: eight short steps that turn your Full Freedom Score into an illustrative plan. Educational only, not financial advice.",
  path: "/tools/freedom-blueprint",
});

/**
 * Freedom Footprint page. Presentation only: a compact hero, the
 * questionnaire as the primary focus, a visible free-today vs
 * coming-later comparison below it, then collapsed about /
 * disclaimer sections (full text stays in the DOM). No payment, checkout or report product exists here.
 */
export default function FreedomBlueprintPage() {
  return (
    <div className="mx-auto max-w-container-reading px-4 py-10 sm:px-6 sm:py-16">
      <BreadcrumbJsonLd trail={[{ name: "Tools & Calculators", path: "/tools" }, { name: "Freedom Footprint", path: "/tools/freedom-blueprint" }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            webApplicationJsonLd({
              name: "Freedom Footprint",
              url: `${SITE_URL}/tools/freedom-blueprint`,
              description:
                "Build your free Freedom Footprint: eight short steps that turn your Full Freedom Score into an illustrative plan. Educational only, not financial advice.",
            }),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageJsonLd(BLUEPRINT_FAQS)),
        }}
      />
      <PageHeader
        variant="tool" large
        eyebrow="Tools · Freedom Footprint"
        beforeTitle={(
          <p className="mt-3 text-sm text-slate">
          Step 3 of 3 — See your full plan (Freedom Footprint) ·{" "}
          <Link
            href="/#freedom-journey"
            className="font-semibold text-emerald-dark hover:text-navy"
          >
            Back to the three steps →
          </Link>
        </p>
        )}
        title="Turn your score into a full plan"
        lede="Step 2 scored where you stand. This step turns that score
          into a dated plan — what to do first, and what changes if
          life does."
      >
        <p className="mt-3 text-sm text-slate">
          About 5–8 minutes · 8 short steps · Free · Saved on this
          device · Educational, not advice
        </p>
      </PageHeader>

      <div className="mt-10 sm:mt-12">
        <BlueprintQuestionnaire />
      </div>

      <div className="mt-16">
        <FreedomJourneyStrip currentStep={3} embedded />
      </div>

      <section
        aria-labelledby="blueprint-tiers-heading"
        className="mt-16"
      >
        <h2
          id="blueprint-tiers-heading"
          className="font-display text-2xl font-extrabold leading-tight text-navy sm:text-3xl"
        >
          What&apos;s free today — and what&apos;s coming later
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-emerald-dark/30 bg-emerald-dark/5 p-5">
            <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
              Free today
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate">
              <li>
                <Link
                  href="/#basic-freedom-check"
                  className="font-medium text-navy underline underline-offset-2 hover:text-emerald-dark"
                >
                  Basic Freedom Score
                </Link>
                {" — "}four-input check on the homepage.
              </li>
              <li>
                <Link
                  href="/tools/freedom-calculator"
                  className="font-medium text-navy underline underline-offset-2 hover:text-emerald-dark"
                >
                  Full Freedom Score
                </Link>
                {" — "}five-dimension assessment.
              </li>
              <li>
                <strong className="text-navy">Freedom Footprint</strong>
                {" — "}this eight-step questionnaire and review.
              </li>
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-slate">
              Nothing to pay, no checkout.
            </p>
          </div>
          <div className="rounded-2xl border border-gold-dark/40 bg-gold/10 p-5">
            <p className="text-xs font-bold uppercase tracking-eyebrow text-gold-dark">
              Coming later — not available yet
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate">
              A downloadable <strong className="text-navy">Footprint
              Report</strong> is planned, for individual plans first
              (household reports later). When it launches it will
              contain scenarios, year-by-year projections, sensitivity
              analysis, an actions checklist and full methodology.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate">
              There is no price yet and no payment — nothing here is
              for sale.{" "}
              <a
                href="#blueprint-report-notify"
                className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
              >
                Notify me when it launches →
              </a>
            </p>
          </div>
        </div>
      </section>

      <section aria-label="More about the Freedom Footprint" className="mt-12">
        <h2 className="font-display text-2xl font-extrabold leading-tight text-navy">
          More about the Freedom Footprint
        </h2>
        <div className="mt-6">
          <Disclosure title="About this questionnaire">
            <p className="max-w-2xl text-sm leading-relaxed text-slate">
              Answer eight short steps about your money, your household
              and your assumptions. Your answers are saved on this
              device, and you can review them, with the figures they
              produce, before you finish. Free to use.
            </p>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
              These are illustrative estimates for education, not a plan
              and not advice. Change any assumption and the results
              change with it.
            </p>
          </Disclosure>
          <Disclosure title="Frequently asked questions">
            <FaqSection faqs={BLUEPRINT_FAQS} collapsible hideHeading />
          </Disclosure>
          <Disclosure title="Disclaimer">
            <Disclaimer plain />
          </Disclosure>
        </div>
      </section>

      <div className="mt-16">
        {/* Conversion (2026-12-13): the notify-me capture was
            collapsed inside a disclosure at the page foot — the
            one email ask on this page, hidden. It now renders
            openly after the journey strip; copy stays honest
            that the report is not available yet. */}
        <div id="blueprint-report-notify" className="mt-16">
          <BlueprintNotifyMe />
        </div>
      </div>
    </div>
  );
}
