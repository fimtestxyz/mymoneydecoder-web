import Link from "next/link";
import BlueprintNotifyMe from "@/components/BlueprintNotifyMe";
import BlueprintQuestionnaire from "@/components/BlueprintQuestionnaire";
import BlueprintReportOutline from "@/components/BlueprintReportOutline";
import Disclaimer from "@/components/Disclaimer";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Freedom Blueprint",
  description:
    "Build your free Freedom Blueprint: eight short steps that turn your Freedom Score into an illustrative plan. Educational only, not financial advice.",
  path: "/tools/freedom-blueprint",
});

export default function FreedomBlueprintPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
        Tools · Freedom Blueprint
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
        Turn your Freedom Score into a plan
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate">
        Answer eight short steps about your money, your household and your
        assumptions. Your answers are saved on this device, and you can
        review them, with the figures they produce, before you finish.
        Free to use.
      </p>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
        These are illustrative estimates for education, not a plan and not
        advice. Change any assumption and the results change with it.
      </p>
      <section aria-labelledby="blueprint-tiers-heading" className="mt-10">
        <h2
          id="blueprint-tiers-heading"
          className="font-display text-2xl font-extrabold leading-tight text-navy"
        >
          What&apos;s free today — and what&apos;s coming later
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-sage bg-white px-6 py-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald">
              Free today
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate">
              <li>
                <Link
                  href="/#basic-freedom-check"
                  className="font-medium text-navy underline underline-offset-2 hover:text-emerald"
                >
                  Basic Freedom Check
                </Link>
                {" — "}a four-input indicative check on the homepage.
              </li>
              <li>
                <Link
                  href="/tools/freedom-calculator"
                  className="font-medium text-navy underline underline-offset-2 hover:text-emerald"
                >
                  Full Freedom Score
                </Link>
                {" — "}the five-dimension assessment and methodology.
              </li>
              <li>
                <strong className="text-navy">Freedom Blueprint</strong>
                {" — "}this eight-step questionnaire and review, free to
                use.
              </li>
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-slate">
              There is nothing to pay and no checkout.
            </p>
          </div>
          <BlueprintReportOutline />
        </div>
      </section>
      <div className="mt-10">
        <BlueprintQuestionnaire />
      </div>
      <div id="blueprint-report-notify" className="mt-10">
        <BlueprintNotifyMe />
      </div>
      <Disclaimer />
    </div>
  );
}
