import FreedomCalculator from "@/components/FreedomCalculator";
import FreedomJourneyStrip from "@/components/FreedomJourneyStrip";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import Disclaimer from "@/components/Disclaimer";
import Disclosure from "@/components/calculator/Disclosure";
import FaqSection from "@/components/FaqSection";
import MethodologyBox from "@/components/calculator/MethodologyBox";
import PrivacyControls from "@/components/calculator/PrivacyControls";
import RelatedReading from "@/components/calculator/RelatedReading";
import Tooltip from "@/components/calculator/Tooltip";
import { SITE_URL } from "@/content/site";
import { CALCULATOR_FAQS } from "@/lib/freedom-faqs";
import { faqPageJsonLd, pageMetadata, webApplicationJsonLd } from "@/lib/seo";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";

export const metadata = pageMetadata({
  title: "Full Freedom Score Calculator — Singapore",
  description:
    "Predict your Freedom Number and Freedom Age in about 2 minutes. How financially free are you in Singapore? Illustrative and educational. Not financial advice.",
  path: "/tools/freedom-calculator",
});

const OUTPUTS = [
  { value: "0–100", label: "Freedom Score" },
  { value: "S$ amount", label: "Freedom Number" },
  { value: "Age", label: "Freedom Age" },
] as const;
const inputTitleClass = "font-display text-base font-bold text-navy";
const inputTextClass = "mt-1 text-sm leading-relaxed text-slate";

/**
 * Full Freedom Score page. The calculator is the first action: a compact
 * editorial hero states the promise and three outputs, then the wizard
 * starts immediately. The detailed input guide follows the calculator.
 */
export default function FreedomCalculatorPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
      <BreadcrumbJsonLd trail={[{ name: "Tools & Calculators", path: "/tools" }, { name: "Full Freedom Score", path: "/tools/freedom-calculator" }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageJsonLd(CALCULATOR_FAQS)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            webApplicationJsonLd({
              name: "Full Freedom Score",
              url: `${SITE_URL}/tools/freedom-calculator`,
              description:
                "Predict your Freedom Number and Freedom Age in about 2 minutes. How financially free are you in Singapore? Illustrative and educational. Not financial advice.",
            }),
          ),
        }}
      />
      <PageHeader
        variant="tool" large
        className="mx-auto max-w-container-reading"
        eyebrow="Tools · Full Freedom Score"
        beforeTitle={(
          <p className="mt-3 text-sm text-slate">
          Step 2 of 3 — Score yourself (Full Freedom Score) ·{" "}
          <Link
            href="/#freedom-journey"
            className="font-semibold text-emerald-dark hover:text-navy"
          >
            Back to the three steps →
          </Link>
        </p>
        )}
        title="How financially free are you?"
        lede="See how close you are to work becoming optional."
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
          About 2 minutes · Rough figures fine · Private · Educational,
          not advice
        </p>
      </PageHeader>

      <div className="mt-10 sm:mt-14">
        <FreedomCalculator />
      </div>

      <div className="mx-auto mt-16 max-w-container-reading">
        <FreedomJourneyStrip currentStep={2} embedded />
      </div>

      <section aria-label="More about the Full Freedom Score" className="mt-16">
        <h2 className="font-display text-2xl font-extrabold leading-tight text-navy">
          More about the Full Freedom Score
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate">
          Open only what you need — each section below stays collapsed
          until you choose it.
        </p>
        <div className="mt-6">
        <Disclosure title="What you'll enter">
          <p className="max-w-2xl text-sm leading-relaxed text-slate">
            Seven short sections across four screens, totals first; detail only if you want it.
            Leave anything blank — blank never means zero.
          </p>
          <ol className="mt-4 divide-y divide-sage/70">
            <li className="py-4 first:pt-0">
              <p className={inputTitleClass}>1. Your freedom</p>
              <p className={inputTextClass}>
                What financial freedom means to you. It frames your results and
                never changes your score.
              </p>
            </li>
            <li className="py-4">
              <p className={inputTitleClass}>2. Introduction</p>
              <p className={inputTextClass}>
                What you will get, how missing figures work, and optional
                example figures.
              </p>
            </li>
            <li className="py-4">
              <p className={inputTitleClass}>3. About you</p>
              <p className={inputTextClass}>
                Your ages and household context, including when you would like
                work to become optional.
              </p>
            </li>
            <li className="py-4">
              <p className={inputTitleClass}>
                4. Income
                <Tooltip term="Monthly savings surplus">
                  Your monthly income less your monthly spending — what you
                  could invest. It is separate from your monthly investment
                  contribution, which is what you actually invest.
                </Tooltip>
              </p>
              <p className={inputTextClass}>
                What comes in after tax, including sustainable passive income.
                Return of capital is never counted as income.
              </p>
            </li>
            <li className="py-4">
              <p className={inputTitleClass}>
                5. Spending
                <Tooltip term="Freedom Number">
                  Your annual retirement spending divided by your withdrawal
                  rate — the wealth the calculator uses as your target.
                </Tooltip>
              </p>
              <p className={inputTextClass}>
                Current, essential and retirement spending. Retirement
                spending sets your Freedom Number.
              </p>
            </li>
            <li className="py-4">
              <p className={inputTitleClass}>
                6. Assets &amp; liabilities
                <Tooltip term="Accessible investable assets">
                  Cash plus listed investments — the capital that can fund
                  freedom. CPF and your home&apos;s equity are shown separately
                  and never counted here.
                </Tooltip>
              </p>
              <p className={inputTextClass}>
                Cash, investments, CPF, property and debts. CPF counts toward
                net worth only, never as accessible capital.
              </p>
            </li>
            <li className="py-4 last:pb-0">
              <p className={inputTitleClass}>
                7. Assumptions
                <Tooltip term="Withdrawal rate">
                  The share of your Freedom Number you would draw each year. An
                  assumption you choose — not a guaranteed sustainable rate. A
                  lower rate gives a larger Freedom Number.
                </Tooltip>
                <Tooltip term="Real return">
                  Your nominal return less inflation — the growth the projection
                  uses, in today&apos;s dollars.
                </Tooltip>
              </p>
              <p className={inputTextClass}>
                Withdrawal rate, return and inflation. Change any assumption
                and the results change with it.
              </p>
            </li>
          </ol>
        </Disclosure>

        <Disclosure title="How this is calculated">
          <MethodologyBox plain />
        </Disclosure>

        <Disclosure title="Questions">
          <FaqSection faqs={CALCULATOR_FAQS} collapsible hideHeading />
        </Disclosure>

        <Disclosure title="Related reading">
          <RelatedReading pillar="fire-and-freedom" plain />
        </Disclosure>

        <Disclosure title="Privacy">
          <PrivacyControls
            plain
            automaticDraft
            draftKeys={["mmd-freedom-calculator-draft-v1"]}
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
