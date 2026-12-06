"use client";

import Link from "next/link";
import {
  trackFreedomBlueprintClick,
  trackFreedomCalculatorClick,
  trackFullFreedomScoreClick,
} from "@/lib/analytics";

/**
 * Article CTAs (Specification §7) — one subtle conversion block near
 * the end of the article. Trust-building, not a sales banner: a
 * question, a line, and two links. No pop-ups, no interruption.
 *
 * Both CTAs exist as real pages: the free Freedom Calculator at
 * /tools/freedom-calculator and the Freedom Blueprint questionnaire
 * at /tools/freedom-blueprint.
 */
export default function ArticleCtas({
  slug,
  title,
  category,
}: {
  slug: string;
  title: string;
  category: string;
}) {
  const placement = "article-cta";
  return (
    <aside
      aria-labelledby="freedom-journey-cta"
      className="my-10 rounded-2xl border border-sage bg-ivory px-6 py-8 text-center sm:px-10"
    >
      <p
        id="freedom-journey-cta"
        className="font-display text-2xl font-extrabold leading-tight text-navy"
      >
        Where are you on your financial freedom journey?
      </p>
      <p className="mx-auto mt-3 max-w-xl leading-relaxed text-slate">
        Understanding your financial independence position is the first
        step towards making better financial decisions.
      </p>
      <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/tools/freedom-calculator"
          onClick={() => {
            trackFreedomCalculatorClick({
              article_slug: slug,
              article_title: title,
              cta_placement: placement,
            });
            // §6.4: the same click also counts as a
            // full_freedom_score_click (the generic CTA funnel keeps
            // its existing freedom_calculator_click + cta_click).
            trackFullFreedomScoreClick({ location: "article-cta" });
          }}
          className="rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
        >
          Calculate Your Freedom Score
        </Link>
        <Link
          href="/tools/freedom-blueprint"
          onClick={() =>
            trackFreedomBlueprintClick({
              article_slug: slug,
              article_title: title,
              cta_placement: placement,
            })
          }
          className="rounded-full border border-navy/20 bg-white px-7 py-3.5 font-display text-base font-bold text-navy transition-colors hover:border-emerald hover:text-emerald"
        >
          Explore the Freedom Blueprint
        </Link>
      </div>
      <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-slate/80">
        Want a more comprehensive understanding of your financial
        independence position? Explore the Freedom Blueprint.
      </p>
    </aside>
  );
}
