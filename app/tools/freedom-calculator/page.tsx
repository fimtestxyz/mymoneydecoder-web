import FreedomCalculator from "@/components/FreedomCalculator";
import Disclaimer from "@/components/Disclaimer";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Freedom Calculator",
  description:
    "How financially free are you? Get your personalised Freedom Score, Freedom Number and projected Freedom Age — an illustrative, educational tool based on your own assumptions. Not financial advice.",
  path: "/tools/freedom-calculator",
});

export default function FreedomCalculatorPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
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
      <div className="mt-10">
        <FreedomCalculator />
      </div>
      <Disclaimer />
    </div>
  );
}
