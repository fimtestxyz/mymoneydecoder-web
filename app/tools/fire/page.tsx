import FireCalculator from "@/components/FireCalculator";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import Disclaimer from "@/components/Disclaimer";
import Disclosure from "@/components/calculator/Disclosure";
import MethodologyBox from "@/components/calculator/MethodologyBox";
import NextSteps from "@/components/calculator/NextSteps";
import PrivacyControls from "@/components/calculator/PrivacyControls";
import RelatedReading from "@/components/calculator/RelatedReading";
import { pageMetadata, webApplicationJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/content/site";

export const metadata = pageMetadata({
  title: "FIRE & Freedom Planner — Singapore",
  description:
    "Estimate your Freedom Number and the timeline to reach it — an illustrative, educational tool based on your own assumptions. Not financial advice.",
  path: "/tools/fire",
});

const OUTPUTS = [
  { value: "S$ amount", label: "Freedom Number" },
  { value: "Age", label: "Projected FIRE age" },
  { value: "%", label: "Funded so far" },
] as const;

export default function FireCalculatorPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
      <BreadcrumbJsonLd trail={[{ name: "Tools & Calculators", path: "/tools" }, { name: "FIRE & Freedom Planner", path: "/tools/fire" }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            webApplicationJsonLd({
              name: "FIRE & Freedom Planner",
              url: `${SITE_URL}/tools/fire`,
              description:
                "Estimate your Freedom Number and the timeline to reach it — an illustrative, educational tool based on your own assumptions. Not financial advice.",
            }),
          ),
        }}
      />
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
          Tools · FIRE &amp; Freedom
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-6xl">
          FIRE &amp; Freedom Planner
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-slate">
          See the portfolio size that could cover your spending — and when
          you might reach it.
        </p>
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
          Four short steps · Private · Educational, not advice
        </p>
      </header>

      <div className="mx-auto mt-10 max-w-3xl sm:mt-14">
        <FireCalculator />
      </div>

      <NextSteps
        plain
        location="calculator-next-steps"
        links={[
          {
            href: "/tools/freedom-calculator",
            title: "Check your Freedom Score",
            description:
              "See your score across five dimensions — and what is still missing.",
          },
          {
            href: "/fire-and-freedom",
            title: "Read about FIRE & Freedom",
            description:
              "The pillar hub: articles and ideas on designing financial independence.",
          },
        ]}
      />

      <Disclosure
        title="More information"
        detail="About, method, reading, privacy and disclaimer"
        className="mt-16"
      >
        <Disclosure title="About this calculator" className="border-t-0">
          <p className="max-w-2xl text-sm leading-relaxed text-slate sm:text-base">
            Estimate your Freedom Number — the portfolio size at which your
            investments could cover your spending — and the timeline to reach
            it. Four short steps, based entirely on your own assumptions.
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate sm:text-base">
            These are illustrative estimates for education, not a plan and not
            advice. Change any assumption and the results change with it.
          </p>
        </Disclosure>

        <Disclosure title="How this is calculated">
          <MethodologyBox
            plain
            title="How your FIRE plan is worked out"
            method={[
              "Your Freedom Number is your annual spending divided by your withdrawal rate — for example S$60,000 a year ÷ 4% = S$1,500,000.",
              "Your projected FIRE age comes from a year-by-year projection: your portfolio grows at the real return (your expected return less inflation) and you add your annual investment each year.",
              "Funded so far is your current investable assets divided by your Freedom Number.",
              "The what-if sliders change one assumption at a time — extra monthly investing, lower retirement spending, or retiring later — and show the effect on your projected FIRE age.",
            ]}
            limits={[
              "It does not model tax, market volatility, or income that changes over time. The return, inflation and withdrawal rate you enter are assumed to stay constant — an illustration, not a forecast.",
              "CPF is not included, and neither is your home or other property equity — only liquid / investable assets count toward the number.",
              "It is general education, not financial advice, and not a recommendation to buy or sell any product. Figures are estimates based on the assumptions you enter.",
            ]}
            methodologyHref={null}
          />
          <p className="mt-4 text-sm leading-relaxed text-slate">
            Sources: the 4% rule —{" "}
            <a
              href="https://www.financialplanningassociation.org/sites/default/files/2021-04/MAR04%20Determining%20Withdrawal%20Rates%20Using%20Historical%20Data.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-emerald underline underline-offset-2 hover:text-navy"
            >
              Bengen (1994)
            </a>
            {", "}
            <a
              href="https://www.aaii.com/files/pdf/6794_retirement-savings-choosing-a-withdrawal-rate-that-is-sustainable.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-emerald underline underline-offset-2 hover:text-navy"
            >
              Cooley, Hubbard &amp; Walz (1998), the Trinity study
            </a>
            {", and "}
            <a
              href="https://www.morningstar.com/content/cs-assets/v3/assets/blt9415ea4cc4157833/bltb73b87c5d0c70ead/The_State_of_Retirement_Income_2025.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-emerald underline underline-offset-2 hover:text-navy"
            >
              Morningstar (2025)
            </a>{" "}
            (3.7% base case, 30-year, 90% success). Expected return
            and inflation are your own long-run assumptions, not
            forecasts — Singapore CPI history is published by{" "}
            <a
              href="https://www.singstat.gov.sg/find-data/explore-data-themes/economy-prices/consumer-price-index/latest-news-data"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-emerald underline underline-offset-2 hover:text-navy"
            >
              SingStat
            </a>
            .
          </p>
          <p className="mt-4 text-sm leading-relaxed text-slate">
            A note on comparing tools: this planner projects year by
            year in today&apos;s dollars, while the Basic Freedom Check
            on the homepage compounds monthly and projects in nominal
            dollars to age 65 — so the same inputs can give different
            projected ages. That is the models differing, not a mistake.
          </p>
        </Disclosure>

        <Disclosure title="Related reading">
          <RelatedReading pillar="fire-and-freedom" plain />
        </Disclosure>

        <Disclosure title="Privacy">
          <PrivacyControls blueprintCarryforward={false} plain />
        </Disclosure>

        <Disclosure title="Disclaimer">
          <Disclaimer plain />
        </Disclosure>
      </Disclosure>
    </div>
  );
}
