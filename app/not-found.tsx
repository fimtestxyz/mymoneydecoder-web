import type { Metadata } from "next";
import { CtaLink } from "@/components/Button";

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
    <div className="mx-auto max-w-container-reading px-4 py-16 text-center sm:px-6 sm:py-24">
      <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
        404 · Page not found
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-5xl">
        This page took a different path to freedom.
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-slate">
        The page you are looking for does not exist — it may have moved,
        or the link may be mistyped. The reading and the tools are all
        still here.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <CtaLink href="/#basic-freedom-check" variant="primary" size="lg" className="min-h-[52px]">
          See my Basic Freedom Score
        </CtaLink>
        <CtaLink href="/articles" variant="secondary" size="lg" className="min-h-[52px]">
          Browse Wealth Insights
        </CtaLink>
        <CtaLink href="/tools" variant="secondary" size="lg" className="min-h-[52px]">
          Wealth Tools
        </CtaLink>
      </div>
    </div>
  );
}
