import NetWorthCalculator from "@/components/NetWorthCalculator";
import Disclaimer from "@/components/Disclaimer";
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
        How financially healthy are you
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
      <Disclaimer />
    </div>
  );
}
