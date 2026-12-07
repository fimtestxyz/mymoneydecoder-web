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
import {
  faqPageJsonLd,
  pageMetadata,
  webApplicationJsonLd,
} from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Freedom Calculator",
  description:
    "How financially free are you? Get your personalised Freedom Score, Freedom Number and projected Freedom Age — an illustrative, educational tool based on your own assumptions. Not financial advice.",
  path: "/tools/freedom-calculator",
});

/**
 * Freedom Calculator page — 2.0 Phase 2 (part 1) shared interface.
 *
 * The seven-step wizard below starts with the freedom aspiration
 * (Freedom Score 2.0 Phase 2), then the five groups of figures; this
 * page frames it the way every calculator page will be framed (2.0
 * spec §6E): the input groups are named up front in plain language,
 * with tooltips for the terms that need explaining; the methodology
 * and its limits are on the page, not only on the methodology page;
 * and the privacy control says what is (and is not) stored. The
 * wizard keeps the only H1.
 */
export default function FreedomCalculatorPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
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
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
        Tools · Freedom Score
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
        How financially free are you?
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate">
        Get your personalised Freedom Score and discover how close you are
        to having the freedom to choose whether you work.
      </p>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
        These are illustrative estimates for education, not a plan and not
        advice. Change any assumption and the results change with it.{" "}
        <Link
          href="/freedom-score-methodology"
          className="font-medium text-emerald underline underline-offset-2 hover:text-navy"
        >
          How we calculate your Freedom Score
        </Link>
      </p>

      <CalculatorSection
        eyebrow="Inputs"
        title="What you&apos;ll enter"
        description="Your freedom aspiration first, then five groups of figures, in the order the calculator asks for them. Anything you leave empty stays empty — it is never counted as zero, and the calculator tells you what is still missing."
      >
        <ol className="space-y-5">
          <li>
            <p className="font-display text-base font-bold text-navy">
              Step 1 — Your freedom
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate">
              What financial freedom means to you. Your aspiration frames
              the journey and is shown with your results — it never changes
              your score.
            </p>
          </li>
          <li>
            <p className="font-display text-base font-bold text-navy">
              Step 3 — About you
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate">
              Your ages and household context. The score is calculated for
              your situation, including the age you would like to become
              work-optional.
            </p>
          </li>
          <li>
            <p className="font-display text-base font-bold text-navy">
              Step 4 — Income
              <Tooltip term="Monthly savings surplus">
                Your monthly income less your monthly spending — what you
                could invest. It is separate from your monthly investment
                contribution, which is what you actually invest.
              </Tooltip>
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate">
              What comes in each year after tax, including the sustainable
              part of your passive income. Return of capital is tracked
              separately and never counted as income.
            </p>
          </li>
          <li>
            <p className="font-display text-base font-bold text-navy">
              Step 5 — Spending
              <Tooltip term="Freedom Number">
                Your annual retirement spending divided by your withdrawal
                rate — the wealth the calculator uses as your target.
              </Tooltip>
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate">
              Your current spending, your essential spending, and the
              spending you want in retirement. Retirement spending sets your
              Freedom Number.
            </p>
          </li>
          <li>
            <p className="font-display text-base font-bold text-navy">
              Step 6 — Assets &amp; liabilities
              <Tooltip term="Accessible investable assets">
                Cash plus listed investments — the capital that can fund
                freedom. CPF and your home&apos;s equity are shown
                separately and never counted here.
              </Tooltip>
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate">
              What you own and what you owe: cash, investments, CPF,
              property and debts. CPF counts toward net worth only, never
              as accessible capital.
            </p>
          </li>
          <li>
            <p className="font-display text-base font-bold text-navy">
              Step 7 — Assumptions
              <Tooltip term="Withdrawal rate">
                The share of your Freedom Number you would draw each year.
                An assumption you choose — not a guaranteed sustainable
                rate. A lower rate gives a larger Freedom Number.
              </Tooltip>
              <Tooltip term="Real return">
                Your nominal return less inflation — the growth the
                projection uses, in today&apos;s dollars.
              </Tooltip>
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate">
              The assumptions the results depend on: withdrawal rate,
              nominal return and inflation. Change any of them and the
              results change with it.
            </p>
          </li>
        </ol>
      </CalculatorSection>

      <div className="mt-10">
        <FreedomCalculator />
      </div>
      <MethodologyBox />
      <FaqSection faqs={CALCULATOR_FAQS} />
      <RelatedReading pillar="fire-and-freedom" />
      <PrivacyControls />
      <Disclaimer />
    </div>
  );
}
