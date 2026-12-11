import Link from "next/link";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import BlueprintNotifyMe from "@/components/BlueprintNotifyMe";
import BlueprintQuestionnaire from "@/components/BlueprintQuestionnaire";
import BlueprintReportOutline from "@/components/BlueprintReportOutline";
import FreedomJourneyStrip from "@/components/FreedomJourneyStrip";
import Disclaimer from "@/components/Disclaimer";
import Disclosure from "@/components/calculator/Disclosure";
import { pageMetadata, webApplicationJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/content/site";

export const metadata = pageMetadata({
  title: "Freedom Footprint — Singapore",
  description:
    "Build your free Freedom Footprint: eight short steps that turn your Full Freedom Score into an illustrative plan. Educational only, not financial advice.",
  path: "/tools/freedom-blueprint",
});

/**
 * Freedom Footprint page. Presentation only: a compact hero, the
 * questionnaire as the primary focus, and tiers / future report /
 * notify / disclaimer collapsed below it (full text stays in the
 * DOM). No payment, checkout or report product exists here.
 */
export default function FreedomBlueprintPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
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
      <header className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
          Tools · Freedom Footprint
        </p>
        <p className="mt-3 text-sm text-slate">
          Step 3 of 3 — Freedom Footprint ·{" "}
          <Link
            href="/#freedom-journey"
            className="font-semibold text-emerald hover:text-navy"
          >
            Back to the three steps →
          </Link>
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-5xl">
          Turn your Full Freedom Score into a plan
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-slate">
          Eight short steps about your money, your household and your
          assumptions.
        </p>
        <p className="mt-3 text-sm text-slate">
          Free · Saved on this device · Educational, not advice
        </p>
      </header>

      <div className="mt-10 sm:mt-12">
        <BlueprintQuestionnaire />
      </div>

      <div className="mt-16">
        <FreedomJourneyStrip currentStep={3} embedded />
      </div>

      <div className="mt-16">
        <Disclosure
          title="More information"
          detail="What's free, what's coming later, and important information"
        >
          <p className="max-w-2xl leading-relaxed text-slate">
            Answer eight short steps about your money, your household and
            your assumptions. Your answers are saved on this device, and
            you can review them, with the figures they produce, before you
            finish. Free to use.
          </p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
            These are illustrative estimates for education, not a plan and
            not advice. Change any assumption and the results change with
            it.
          </p>

          <section
            aria-labelledby="blueprint-tiers-heading"
            className="mt-10"
          >
            <h2
              id="blueprint-tiers-heading"
              className="font-display text-2xl font-extrabold leading-tight text-navy"
            >
              What&apos;s free today — and what&apos;s coming later
            </h2>
            <div className="mt-6 space-y-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald">
                  Free today
                </p>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate">
                  <li>
                    <Link
                      href="/#basic-freedom-check"
                      className="font-medium text-navy underline underline-offset-2 hover:text-emerald"
                    >
                      Basic Freedom Score
                    </Link>
                    {" — "}a four-input indicative check on the homepage.
                  </li>
                  <li>
                    <Link
                      href="/tools/freedom-calculator"
                      className="font-medium text-navy underline underline-offset-2 hover:text-emerald"
                    >
                      Full Freedom Score
                    </Link>
                    {" — "}the five-dimension assessment and methodology.
                  </li>
                  <li>
                    <strong className="text-navy">Freedom Footprint</strong>
                    {" — "}this eight-step questionnaire and review, free
                    to use.
                  </li>
                </ul>
                <p className="mt-4 text-sm leading-relaxed text-slate">
                  There is nothing to pay and no checkout.
                </p>
              </div>
              <BlueprintReportOutline />
            </div>
          </section>

          <div className="mt-10">
            <Disclaimer plain />
          </div>
        </Disclosure>

        <div id="blueprint-report-notify">
          <Disclosure
            title="Notify me when the Footprint Report launches"
            detail="Optional email update — nothing is for sale yet"
          >
            <BlueprintNotifyMe />
          </Disclosure>
        </div>
      </div>
    </div>
  );
}
