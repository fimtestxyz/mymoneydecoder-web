import NetWorthCalculator from "@/components/NetWorthCalculator";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import Disclaimer from "@/components/Disclaimer";
import Disclosure from "@/components/calculator/Disclosure";
import MethodologyBox from "@/components/calculator/MethodologyBox";
import NextSteps from "@/components/calculator/NextSteps";
import PrivacyControls from "@/components/calculator/PrivacyControls";
import RelatedReading from "@/components/calculator/RelatedReading";
import { NET_WORTH_DRAFT_KEY } from "@/config/net-worth-assumptions";
import FaqSection from "@/components/FaqSection";
import { NET_WORTH_FAQS } from "@/lib/tool-faqs";
import { faqPageJsonLd, pageMetadata, webApplicationJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/content/site";
import { PageHeader } from "@/components/PageHeader";

export const metadata = pageMetadata({
  title: "Net Worth Decoder — Singapore",
  description:
    "See your total, investable and liquid wealth. An illustrative, educational tool based on your own assumptions. Not financial advice.",
  path: "/tools/net-worth",
});

const OUTPUTS = [
  { value: "S$ amount", label: "Total net worth" },
  { value: "S$ amount", label: "Investable wealth" },
  { value: "S$ amount", label: "Liquid wealth" },
] as const;

export default function NetWorthPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
      <BreadcrumbJsonLd trail={[{ name: "Tools & Calculators", path: "/tools" }, { name: "Net Worth Decoder", path: "/tools/net-worth" }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            webApplicationJsonLd({
              name: "Net Worth Decoder",
              url: `${SITE_URL}/tools/net-worth`,
              description:
                "See your total, investable and liquid wealth. An illustrative, educational tool based on your own assumptions. Not financial advice.",
            }),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageJsonLd(NET_WORTH_FAQS)),
        }}
      />
      <PageHeader
        variant="tool" large
        className="mx-auto max-w-container-reading"
        eyebrow="Tools · Net Worth"
        title="How financially healthy are you?"
        lede="See what you own, what you owe, and where you stand today."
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
        <NetWorthCalculator />
      </div>

      <NextSteps
        plain
        location="calculator-next-steps"
        links={[
          {
            href: "/tools/passive-income",
            title: "See what your wealth could earn",
            description:
              "Work out how much monthly income your portfolio could produce — and how much of your spending that covers.",
          },
          {
            href: "/tools/fire",
            title: "Plan your path to freedom",
            description:
              "Estimate your Freedom Number and the timeline to reach it.",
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
            Add up what you own, subtract what you owe, and see where you
            stand today — your total net worth, your investable wealth and
            your liquid wealth, in one place.
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate sm:text-base">
            These are illustrative estimates for education, not a plan and not
            advice. Change any figure and the results change with it.
          </p>
        </Disclosure>

        <Disclosure title="How this is calculated">
          <MethodologyBox
            plain
            title="How your net worth is worked out"
            method={[
              "Total net worth is all of your assets minus all of your liabilities.",
              "Investable wealth is cash & savings + investments + other assets. Property and CPF are excluded: you cannot spend your home, and CPF is set aside for retirement and cannot be freely used.",
              "Liquid wealth is cash & savings + other assets. This treats your other assets as reachable within days — if some of them would take longer to sell, the liquid figure here is an upper estimate.",
              "The debt ratio is total liabilities divided by total assets.",
            ]}
            limits={[
              "Property is valued at your estimate and CPF at your latest statement balance. Figures are a snapshot, not a valuation.",
              "It is general education, not financial advice, and not a recommendation to buy or sell any product. Figures are estimates based on the figures you enter.",
            ]}
            methodologyHref={null}
          />
        </Disclosure>

        <Disclosure title="Frequently asked questions">
          <FaqSection faqs={NET_WORTH_FAQS} collapsible hideHeading />
        </Disclosure>

        <Disclosure title="Related reading">
          <RelatedReading pillar="wealth-foundations" plain />
        </Disclosure>

        <Disclosure title="Privacy">
          <PrivacyControls
            blueprintCarryforward={false}
            draftKeys={[NET_WORTH_DRAFT_KEY]}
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
