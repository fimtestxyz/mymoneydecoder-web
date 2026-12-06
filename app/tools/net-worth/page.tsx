import NetWorthCalculator from "@/components/NetWorthCalculator";
import Disclaimer from "@/components/Disclaimer";
import MethodologyBox from "@/components/calculator/MethodologyBox";
import NextSteps from "@/components/calculator/NextSteps";
import PrivacyControls from "@/components/calculator/PrivacyControls";
import RelatedReading from "@/components/calculator/RelatedReading";
import { NET_WORTH_DRAFT_KEY } from "@/config/net-worth-assumptions";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Net Worth Decoder",
  description:
    "See your total, investable and liquid wealth. An illustrative, educational tool based on your own assumptions. Not financial advice.",
  path: "/tools/net-worth",
});

export default function NetWorthPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
        Tools · Net Worth
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
        How financially healthy are you?
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate">
        Add up what you own, subtract what you owe, and see where you
        stand today — your total net worth, your investable wealth and
        your liquid wealth, in one place.
      </p>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
        These are illustrative estimates for education, not a plan and not
        advice. Change any figure and the results change with it.
      </p>
      <div className="mt-10">
        <NetWorthCalculator />
      </div>
      <NextSteps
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
      <MethodologyBox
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
      <RelatedReading pillar="wealth-foundations" />
      <PrivacyControls
        blueprintCarryforward={false}
        draftKeys={[NET_WORTH_DRAFT_KEY]}
      />
      <Disclaimer />
    </div>
  );
}
