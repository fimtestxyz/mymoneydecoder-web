import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  description:
    "That page does not exist on MyMoneyDecoder. Browse the wealth insights, tools and pillars instead.",
  robots: { index: false, follow: true },
};

/**
 * Branded 404 — rendered inside the root layout chrome (nav, footer,
 * consent banner), so a dead link still lands on MyMoneyDecoder, with
 * the three useful ways back in: insights, tools, and the Basic
 * Freedom Score check.
 */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald">
        404 · Page not found
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
        This page took a different path to freedom.
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-slate">
        The page you are looking for does not exist — it may have moved,
        or the link may be mistyped. The reading and the tools are all
        still here.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          href="/#basic-freedom-check"
          className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
        >
          See my Basic Freedom Score
        </Link>
        <Link
          href="/articles"
          className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-navy/20 bg-white px-7 py-3.5 font-display text-base font-bold text-navy transition-colors hover:border-emerald hover:text-emerald"
        >
          Browse Wealth Insights
        </Link>
        <Link
          href="/tools"
          className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-navy/20 bg-white px-7 py-3.5 font-display text-base font-bold text-navy transition-colors hover:border-emerald hover:text-emerald"
        >
          Wealth Tools
        </Link>
      </div>
    </div>
  );
}
