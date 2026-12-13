import Link from "next/link";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import Disclaimer from "@/components/Disclaimer";
import Disclosure from "@/components/calculator/Disclosure";
import FreedomJourneyStrip from "@/components/FreedomJourneyStrip";
import TrackedLink from "@/components/TrackedLink";
import { EDITORIAL_PROMISE_LINE, SIDE_TOOL_GROUPS } from "@/content/site";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/PageHeader";

export const metadata = pageMetadata({
  title: "Calculators — See Your Number, Score Yourself, Plan",
  description:
    "Free Singapore calculators, nothing to sell you: see your Freedom Number, score yourself in about 2 minutes, see your full plan — plus side calculators for net worth, work-optional dates, SRS, cash and living in Johor Bahru. Educational, not financial advice.",
  path: "/tools",
});

/**
 * Tools index — the simplified roadmap (2026-12-13). One main
 * path first (the three steps, FreedomJourneyStrip), then side
 * calculators grouped by job, one question and one link each.
 * Steps 2–3 are not repeated in a list below, and the article
 * calculators are listed where they live. Every URL and
 * wealth_tool_click event from the old list is preserved; the
 * Full Freedom Score click now fires from the Step 2 card.
 */
export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-container-reading px-4 py-10 sm:px-6 sm:py-16">
      <BreadcrumbJsonLd trail={[{ name: "Calculators", path: "/tools" }]} />
      <PageHeader
        variant="tool"
        eyebrow="Calculators"
        title="Start with three steps. Everything else is optional."
        lede="See your number, score yourself, then see your full plan. Free, figures stay on your device, nothing to sell you."
      >
        <p className="mt-3 text-sm text-slate">
          {EDITORIAL_PROMISE_LINE}
        </p>
      </PageHeader>

      <div className="mt-12">
        <FreedomJourneyStrip embedded />
      </div>

      <section aria-labelledby="side-calculators-heading" className="mt-14">
        <h2
          id="side-calculators-heading"
          className="font-display text-2xl font-extrabold leading-tight text-navy sm:text-3xl"
        >
          Side calculators — one question each
        </h2>
        <p className="mt-2 max-w-2xl leading-relaxed text-slate">
          Skip these until a question is actually yours. Each answers
          one thing, in minutes, and ends in actions — never a bare
          number.
        </p>

        {SIDE_TOOL_GROUPS.map((group) => (
          <div key={group.heading} className="mt-10">
            <h3 className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
              {group.heading}
            </h3>
            <p className="mt-1 text-sm text-slate">{group.line}</p>
            <div className="mt-3 divide-y divide-sage/80 border-y border-sage/80">
              {group.tools.map((tool) => (
                <article key={tool.href} className="py-5">
                  <h4 className="font-display text-xl font-extrabold leading-tight text-navy">
                    <TrackedLink
                      href={tool.href}
                      events={[
                        {
                          event: "wealth_tool_click",
                          tool: tool.tool,
                          location: "tools-page",
                        },
                      ]}
                      className="inline-flex min-h-[44px] items-center hover:text-emerald-dark"
                    >
                      {tool.job}
                    </TrackedLink>
                  </h4>
                  <p className="mt-1 text-sm text-slate">
                    {tool.title} · {tool.time}
                    {tool.inArticle ? " · inside the article" : ""}
                  </p>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>

      <Disclosure
        title="Privacy and important information"
        detail="How your inputs are handled"
        className="mt-10"
      >
        <p className="max-w-2xl text-sm leading-relaxed text-slate">
Your inputs stay in your browser and are never sent to us, and your
          typed figures, name and email are never included in analytics.
          Analytics records usage events (such as starting and finishing a
          tool) and, for some calculators, a banded result — such as a
          score band or a broad range, never exact figures. Accepting analytics cookies ties that record to a
 cookie identifier; if you decline, Google may still receive limited
          cookieless signals, and Vercel Analytics records page views
          either way. See
          our{" "}
          <Link
            href="/legal/privacy"
            className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
          >
            Privacy Policy
          </Link>
          .
        </p>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
          Some tools save a draft on this device so you can come back to
          it; you can delete saved inputs any time.
        </p>
        <div className="mt-6">
          <Disclaimer plain />
        </div>
      </Disclosure>
    </div>
  );
}
