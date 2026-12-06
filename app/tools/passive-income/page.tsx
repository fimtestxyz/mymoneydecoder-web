import PassiveIncomeCalculator from "@/components/PassiveIncomeCalculator";
import Disclaimer from "@/components/Disclaimer";
import MethodologyBox from "@/components/calculator/MethodologyBox";
import NextSteps from "@/components/calculator/NextSteps";
import PrivacyControls from "@/components/calculator/PrivacyControls";
import RelatedReading from "@/components/calculator/RelatedReading";
import { PASSIVE_INCOME_DRAFT_KEY } from "@/components/PassiveIncomeCalculator";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Passive Income Calculator",
  description:
    "See if your investments can cover your income needs. An illustrative, educational tool based on your own assumptions. Not financial advice.",
  path: "/tools/passive-income",
});

export default function PassiveIncomeCalculatorPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
        Tools · Passive Income
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
        Can your investments cover your income needs?
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate">
        Work out how much monthly income your portfolio could produce at a
        yield you choose, add any other recurring income, and see how much
        of your monthly needs that covers.
      </p>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
        These are illustrative estimates for education, not a plan and not
        advice. The yield is an assumption you supply — not a forecast, and
        no yield is guaranteed. Change any figure and the results change
        with it.
      </p>
      <div className="mt-10">
        <PassiveIncomeCalculator />
      </div>
      <NextSteps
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
            title: "Check your Freedom Score",
            description:
              "See your score across five dimensions — and what is still missing.",
          },
        ]}
      />
      <MethodologyBox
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
      <RelatedReading pillar="wealth-optimisation" />
      <PrivacyControls
        blueprintCarryforward={false}
        draftKeys={[PASSIVE_INCOME_DRAFT_KEY]}
      />
      <Disclaimer />
    </div>
  );
}
