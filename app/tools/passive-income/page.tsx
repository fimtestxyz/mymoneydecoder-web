import PassiveIncomeCalculator from "@/components/PassiveIncomeCalculator";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import Disclaimer from "@/components/Disclaimer";
import Disclosure from "@/components/calculator/Disclosure";
import MethodologyBox from "@/components/calculator/MethodologyBox";
import NextSteps from "@/components/calculator/NextSteps";
import PrivacyControls from "@/components/calculator/PrivacyControls";
import RelatedReading from "@/components/calculator/RelatedReading";
import { PASSIVE_INCOME_DRAFT_KEY } from "@/components/PassiveIncomeCalculator";
import FaqSection from "@/components/FaqSection";
import { PASSIVE_INCOME_FAQS } from "@/lib/tool-faqs";
import { faqPageJsonLd, pageMetadata, webApplicationJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/content/site";
import { PageHeader } from "@/components/PageHeader";

export const metadata = pageMetadata({
  title: "Passive Income Calculator — Singapore",
  description:
    "See if your investments can cover your income needs. An illustrative, educational tool based on your own assumptions. Not financial advice.",
  path: "/tools/passive-income",
});

const OUTPUTS = [
  { value: "S$ / month", label: "Total passive income" },
  { value: "%", label: "Coverage of your needs" },
  { value: "Years", label: "Portfolio could cover needs" },
] as const;

export default function PassiveIncomeCalculatorPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
      <BreadcrumbJsonLd trail={[{ name: "Tools & Calculators", path: "/tools" }, { name: "Passive Income Calculator", path: "/tools/passive-income" }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            webApplicationJsonLd({
              name: "Passive Income Calculator",
              url: `${SITE_URL}/tools/passive-income`,
              description:
                "See if your investments can cover your income needs. An illustrative, educational tool based on your own assumptions. Not financial advice.",
            }),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageJsonLd(PASSIVE_INCOME_FAQS)),
        }}
      />
      <PageHeader
        variant="tool" large
        className="mx-auto max-w-container-reading"
        eyebrow="Tools · Passive Income"
        title="Can your investments cover your income needs?"
        lede="See how much monthly income your portfolio could produce — and how
          much of your needs it covers."
      >
        <div
          aria-label="What you will get"
          className="mx-auto mt-8 grid max-w-2xl grid-cols-3 divide-x divide-sage/80"
        >
          {OUTPUTS.map((output) => (
            <div key={output.label} className="px-2 sm:px-6">
              <p className="font-display text-xl font-extrabold leading-tight text-navy sm:text-3xl">
                {output.value}
              </p>
              <p className="mt-1 text-xs font-bold leading-snug text-slate sm:text-sm">
                {output.label}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-slate">
          Private · Educational, not advice
        </p>
      </PageHeader>

      <div className="mx-auto mt-10 max-w-container-reading sm:mt-14">
        <PassiveIncomeCalculator />
      </div>

      <NextSteps
        plain
        location="calculator-next-steps"
        links={[
          {
            href: "/tools/fire",
            title: "Plan your path to freedom",
            description:
              "Estimate your Freedom Number and the timeline to reach it.",
          },
          {
            href: "/tools/freedom-calculator",
            title: "Take the Full Freedom Score",
            description:
              "See your score across five dimensions — and what is still missing.",
          },
        ]}
      />

      <section aria-label="More about this calculator" className="mt-16">
        <h2 className="font-display text-2xl font-extrabold leading-tight text-navy">
          More about this calculator
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate">
          Open only what you need — each section below stays collapsed
          until you choose it.
        </p>
        <div className="mt-6">
        <Disclosure title="About this calculator">
          <p className="max-w-2xl text-sm leading-relaxed text-slate sm:text-base">
            Work out how much monthly income your portfolio could produce at a
            yield you choose, add any other recurring income, and see how much
            of your monthly needs that covers.
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate sm:text-base">
            These are illustrative estimates for education, not a plan and not
            advice. The yield is an assumption you supply — not a forecast, and
            no yield is guaranteed. Change any figure and the results change
            with it.
          </p>
        </Disclosure>

        <Disclosure title="How this is calculated">
          <MethodologyBox
            plain
            title="How your passive income is worked out"
            method={[
              "Monthly income from your portfolio is portfolio × annual yield ÷ 12.",
              "Total monthly passive income is that figure plus your other monthly passive income.",
              "Coverage is total monthly passive income ÷ your monthly income need.",
              "Years covered is how long the portfolio would last if you drew your monthly need from it at the stated yield. If the yield alone covers your need, it lasts indefinitely.",
            ]}
            limits={[
              "The yield is an assumption you supply, not a forecast: actual returns vary, and your portfolio can fall as well as rise.",
              "It is general education, not financial advice, and not a recommendation to buy or sell any product. Figures are estimates based on the assumptions you enter.",
            ]}
            methodologyHref={null}
          />
        </Disclosure>

        <Disclosure title="Frequently asked questions">
          <FaqSection faqs={PASSIVE_INCOME_FAQS} collapsible hideHeading />
        </Disclosure>

        <Disclosure title="Related reading">
          <RelatedReading pillar="wealth-optimisation" plain />
        </Disclosure>

        <Disclosure title="Privacy">
          <PrivacyControls
            blueprintCarryforward={false}
            draftKeys={[PASSIVE_INCOME_DRAFT_KEY]}
            plain
          />
        </Disclosure>

        <Disclosure title="Disclaimer">
          <Disclaimer plain />
        </Disclosure>
        </div>
      </section>
    </div>
  );
}
