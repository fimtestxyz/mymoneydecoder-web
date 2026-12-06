import FireCalculator from "@/components/FireCalculator";
import Disclaimer from "@/components/Disclaimer";
import MethodologyBox from "@/components/calculator/MethodologyBox";
import NextSteps from "@/components/calculator/NextSteps";
import PrivacyControls from "@/components/calculator/PrivacyControls";
import RelatedReading from "@/components/calculator/RelatedReading";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "FIRE & Freedom Planner",
  description:
    "Estimate your Freedom Number and the timeline to reach it — an illustrative, educational tool based on your own assumptions. Not financial advice.",
  path: "/tools/fire",
});

export default function FireCalculatorPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
        Tools · FIRE &amp; Freedom
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
        FIRE &amp; Freedom Planner
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate">
        Estimate your Freedom Number — the portfolio size at which your
        investments could cover your spending — and the timeline to reach it.
        Four short steps, based entirely on your own assumptions.
      </p>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
        These are illustrative estimates for education, not a plan and not
        advice. Change any assumption and the results change with it.
      </p>
      <div className="mt-10">
        <FireCalculator />
      </div>
      <NextSteps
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
      <MethodologyBox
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
      <RelatedReading pillar="fire-and-freedom" />
      <PrivacyControls blueprintCarryforward={false} />
      <Disclaimer />
    </div>
  );
}
