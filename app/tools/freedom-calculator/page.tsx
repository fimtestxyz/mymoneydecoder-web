import FreedomCalculator from "@/components/FreedomCalculator";
import Disclaimer from "@/components/Disclaimer";
import CalculatorSection from "@/components/calculator/CalculatorSection";
import FaqSection from "@/components/FaqSection";
import MethodologyBox from "@/components/calculator/MethodologyBox";
import PrivacyControls from "@/components/calculator/PrivacyControls";
import RelatedReading from "@/components/calculator/RelatedReading";
import Tooltip from "@/components/calculator/Tooltip";
import Link from "next/link";
import { SITE_URL } from "@/content/site";
import { CALCULATOR_FAQS } from "@/lib/freedom-faqs";
import { faqPageJsonLd, pageMetadata, webApplicationJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Freedom Calculator",
  description:
    "How financially free are you? Get your personalised Freedom Score, Freedom Number and projected Freedom Age — an illustrative, educational tool based on your own assumptions. Not financial advice.",
  path: "/tools/freedom-calculator",
});

const OUTPUTS = [
  { value: "0–100", label: "Freedom Score", detail: "Where you stand today" },
  {
    value: "S$ amount",
    label: "Freedom Number",
    detail: "Wealth your lifestyle needs",
  },
  {
    value: "Age",
    label: "Freedom Age",
    detail: "When work could become optional",
  },
] as const;
const inputCardClass = "rounded-2xl border border-sage bg-white p-5 shadow-sm";
const inputTitleClass = "font-display text-base font-bold text-navy";
const inputTextClass = "mt-1.5 text-sm leading-relaxed text-slate";

/**
 * Freedom Calculator page. The calculator is the first action: a compact
 * editorial hero states the promise and three outputs, then the wizard
 * starts immediately. The detailed input guide follows the calculator.
 */
export default function FreedomCalculatorPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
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
              name: "Freedom Calculator",
              url: `${SITE_URL}/tools/freedom-calculator`,
              description:
                "How financially free are you? Get your personalised Freedom Score, Freedom Number and projected Freedom Age — an illustrative, educational tool based on your own assumptions. Not financial advice.",
            }),
          ),
        }}
      />
      <header className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
            Tools · Freedom Score
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold leading-[1.05] text-navy sm:text-5xl">
            How financially free are you?
          </h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-slate">
            Get your personalised Freedom Score and discover how close you are
            to having the freedom to choose whether you work.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs font-bold text-navy sm:text-sm">
            <li className="rounded-full bg-sage/60 px-3 py-1.5">
              About 3–5 minutes
            </li>
            <li className="rounded-full bg-sage/60 px-3 py-1.5">
              Figures stay in this browser tab
            </li>
            <li className="rounded-full bg-sage/60 px-3 py-1.5">
              Blank never means zero
            </li>
          </ul>
        </div>
        <div
          aria-label="What you will get"
          className="rounded-3xl bg-navy p-4 text-ivory shadow-sm sm:p-5"
        >
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">
            What you will get
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
            {OUTPUTS.map((output) => (
              <div
                key={output.label}
                className="rounded-2xl bg-ivory/10 px-3 py-3 sm:px-4"
              >
                <p className="font-display text-base font-extrabold leading-tight text-ivory sm:text-2xl">
                  {output.value}
                </p>
                <p className="mt-1 text-xs font-bold leading-snug text-ivory sm:text-sm">
                  {output.label}
                </p>
                <p className="mt-1 hidden text-xs leading-snug text-ivory/75 sm:block">
                  {output.detail}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ivory/75 sm:text-sm">
            Illustrative estimates for education, not a plan and not advice.{" "}
            <Link
              href="/freedom-score-methodology"
              className="font-bold text-ivory underline decoration-gold underline-offset-4 hover:text-gold"
            >
              How we calculate your Freedom Score
            </Link>
          </p>
        </div>
      </header>

      <div className="mt-6 sm:mt-8">
        <FreedomCalculator />
      </div>

      <CalculatorSection
        eyebrow="Inputs"
        title="What you'll enter"
        description="Your freedom aspiration first, then an introduction and five groups of figures, in the order the calculator asks for them. Anything you leave empty stays empty — it is never counted as zero, and the calculator tells you what is still missing."
      >
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li className={inputCardClass}>
            <p className={inputTitleClass}>Step 1 — Your freedom</p>
            <p className={inputTextClass}>
              What financial freedom means to you. Your aspiration frames the
              journey and is shown with your results — it never changes your
              score.
            </p>
          </li>
          <li className={inputCardClass}>
            <p className={inputTitleClass}>Step 2 — Introduction</p>
            <p className={inputTextClass}>
              What the calculator produces, how missing figures are handled, and
              an optional set of example figures to explore the full result
              first.
            </p>
          </li>
          <li className={inputCardClass}>
            <p className={inputTitleClass}>Step 3 — About you</p>
            <p className={inputTextClass}>
              Your ages and household context. The score is calculated for your
              situation, including the age you would like to become
              work-optional.
            </p>
          </li>
          <li className={inputCardClass}>
            <p className={inputTitleClass}>
              Step 4 — Income
              <Tooltip term="Monthly savings surplus">
                Your monthly income less your monthly spending — what you could
                invest. It is separate from your monthly investment
                contribution, which is what you actually invest.
              </Tooltip>
            </p>
            <p className={inputTextClass}>
              What comes in each year after tax, including the sustainable part
              of your passive income. Return of capital is tracked separately
              and never counted as income.
            </p>
          </li>
          <li className={inputCardClass}>
            <p className={inputTitleClass}>
              Step 5 — Spending
              <Tooltip term="Freedom Number">
                Your annual retirement spending divided by your withdrawal rate
                — the wealth the calculator uses as your target.
              </Tooltip>
            </p>
            <p className={inputTextClass}>
              Your current spending, your essential spending, and the spending
              you want in retirement. Retirement spending sets your Freedom
              Number.
            </p>
          </li>
          <li className={inputCardClass}>
            <p className={inputTitleClass}>
              Step 6 — Assets &amp; liabilities
              <Tooltip term="Accessible investable assets">
                Cash plus listed investments — the capital that can fund
                freedom. CPF and your home&apos;s equity are shown separately
                and never counted here.
              </Tooltip>
            </p>
            <p className={inputTextClass}>
              What you own and what you owe: cash, investments, CPF, property
              and debts. CPF counts toward net worth only, never as accessible
              capital.
            </p>
          </li>
          <li className={inputCardClass}>
            <p className={inputTitleClass}>
              Step 7 — Assumptions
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
              The assumptions the results depend on: withdrawal rate, nominal
              return and inflation. Change any of them and the results change
              with it.
            </p>
          </li>
        </ol>
      </CalculatorSection>

      <MethodologyBox />
      <FaqSection faqs={CALCULATOR_FAQS} />
      <RelatedReading pillar="fire-and-freedom" />
      <PrivacyControls />
      <Disclaimer />
    </div>
  );
}
