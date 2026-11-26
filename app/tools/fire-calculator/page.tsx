import FireCalculator from "@/components/FireCalculator";
import Disclaimer from "@/components/Disclaimer";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "FIRE & Freedom Calculator",
  description:
    "Estimate your Freedom Number and timeline — an illustrative, educational tool based on your own assumptions. Not financial advice.",
  path: "/tools/fire-calculator",
});

export default function FireCalculatorPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
        Tools · FIRE &amp; Freedom
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
        FIRE &amp; Freedom Calculator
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
      <Disclaimer />
    </div>
  );
}
