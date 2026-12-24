import Link from "next/link";
import TrackedLink from "@/components/TrackedLink";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import BlueprintQuestionnaire from "@/components/BlueprintQuestionnaire";
import FreedomJourneyStrip from "@/components/FreedomJourneyStrip";
import Disclaimer from "@/components/Disclaimer";
import Disclosure from "@/components/calculator/Disclosure";
import FaqSection from "@/components/FaqSection";
import { BLUEPRINT_FAQS } from "@/lib/tool-faqs";
import { faqPageJsonLd, pageMetadata, webApplicationJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/content/site";
import { PageHeader } from "@/components/PageHeader";
import PrivacyPill from "@/components/PrivacyPill";

export const metadata = pageMetadata({
  title: "Freedom Blueprint — Singapore",
  description:
    "Build your free Freedom Blueprint: eight short steps that turn your Full Freedom Score into an illustrative educational action plan. Not personalised financial advice.",
  path: "/tools/freedom-blueprint",
});

/**
 * Freedom Blueprint page. Presentation only: a compact hero, the
 * questionnaire as the primary focus, a visible what's-free
 * section below it, then collapsed about / disclaimer sections
 * (full text stays in the DOM). The downloadable Blueprint Report,
 * sensitivity analysis and methodology are free on Step 9 — no
 * payment, checkout, email or signup.
 */
export default function FreedomBlueprintPage() {
  return (
    <div className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6 sm:py-16">
      <BreadcrumbJsonLd trail={[{ name: "Tools & Calculators", path: "/tools" }, { name: "Freedom Blueprint", path: "/tools/freedom-blueprint" }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            webApplicationJsonLd({
              name: "Freedom Blueprint",
              url: `${SITE_URL}/tools/freedom-blueprint`,
              description:
                "Build your free Freedom Blueprint: eight short steps that turn your Full Freedom Score into an illustrative educational action plan. Not personalised financial advice.",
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
        eyebrow="Tools · Freedom Blueprint"
        beforeTitle={(
          <p className="mt-3 text-sm text-slate">
          Step 3 of 3 — Freedom Blueprint ·{" "}
          <Link
            href="/#freedom-journey"
            className="font-semibold text-emerald-dark hover:text-navy"
          >
            Back to the three steps →
          </Link>
        </p>
        )}
        title="Turn your score into an action plan"
        lede="Step 2 scored where you stand. This step turns that score
          into a dated, illustrative educational action plan — your
          freedom age, your biggest lever, three prioritised actions,
          and what changes if life does. Not personalised financial
          advice."
      >
        <p className="mt-3 text-sm font-semibold text-navy">
          Your freedom age · biggest lever · three actions · passive
          coverage · income-stop and spending-up checks · year-by-year
        </p>
        <p className="mt-2 text-sm text-slate">
          Free · about 5–8 minutes · 8 short steps · your answers
          carry forward — check them, don&apos;t re-enter them · no
          email asked · draft saves automatically on this device
          until you delete it · educational, not advice
        </p>
        <p className="mt-2 text-sm text-slate">
          Exact figures are not sent to us. Analytics records usage,
          choices and banded results, never exact figures; a cookie
          identifier is used only if you accept analytics cookies.
        </p>
        <div className="mt-3">
          <PrivacyPill />
        </div>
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
          What&apos;s free today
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
                  Basic Freedom Check
                </Link>
                {" — "}quick check.
              </li>
              <li>
                <Link
                  href="/tools/freedom-calculator"
                  className="font-medium text-navy underline underline-offset-2 hover:text-emerald-dark"
                >
                  Full Freedom Score
                </Link>
                {" — "}five-dimension check.
              </li>
              <li>
                <strong className="text-navy">Freedom Blueprint</strong>
                {" — "}this plan.
              </li>
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-slate">
              All free. No checkout.
            </p>
          </div>
          <div className="rounded-2xl border border-gold-dark/40 bg-gold/10 p-5">
            <p className="text-xs font-bold uppercase tracking-eyebrow text-gold-dark">
              Also free now — on your Step 9 summary
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate">
              A downloadable <strong className="text-navy">Blueprint
              Report</strong>: full audit, scenario levers, sensitivity
              analysis, year-by-year projections, prioritised checklist
              and full methodology — made on your device. Download it
              as a formatted report or CSV, or print / save it as PDF.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate">
              Free, with no checkout and no email asked. Your Freedom
              Number is never paywalled. No product commissions or
              affiliate links.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate">
              A paid{" "}
              <TrackedLink
                href="/blueprint-report"
                events={[{ event: "cta_click", cta_id: "blueprint-report-sales", cta_label: "Blueprint Report (introductory S$29)", destination: "/blueprint-report", location: "freedom-blueprint" }]}
                className="font-medium text-navy underline underline-offset-2 hover:text-emerald-dark"
              >
                Blueprint Report (introductory S$29)
              </TrackedLink>{" "}
              is being prepared — scenario pack, annual refresh and
              formatted PDF pack. Checkout is not live yet and
              nothing above is gated.
            </p>
          </div>
        </div>
      </section>

      <section aria-label="More about the Freedom Blueprint" className="mt-12">
        <h2 className="font-display text-2xl font-extrabold leading-tight text-navy">
          More about the Freedom Blueprint
        </h2>
        <div className="mt-6">
          <Disclosure title="About this questionnaire">
            <p className="max-w-2xl text-sm leading-relaxed text-slate">
              Eight short steps. Exact figures are not sent to us;
              your draft saves automatically in this browser on this
              device, with no expiry, until you delete it in the tool
              or clear browser storage. Analytics records usage,
              choices and banded results, never exact figures; a
              cookie identifier is used only if you accept analytics
              cookies. Estimates for learning, not advice.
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

    </div>
  );
}
