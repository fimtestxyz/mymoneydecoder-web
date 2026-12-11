import Link from "next/link";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import Disclaimer from "@/components/Disclaimer";
import Disclosure from "@/components/calculator/Disclosure";
import FreedomJourneyStrip from "@/components/FreedomJourneyStrip";
import TrackedLink, {
  type TrackedClickEvent,
} from "@/components/TrackedLink";
import { PILLARS, TOOLS } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Singapore Wealth Tools & Calculators",
  description:
    "Five free Singapore wealth tools: Full Freedom Score, FIRE planning, net worth, passive income and a Freedom Footprint. Educational — not financial advice.",
  path: "/tools",
});

/**
 * Tools index — the one tool list, shared with the homepage Tools
 * section (components/Tools.tsx renders the same TOOLS array).
 * Served by the Next.js app, so the current header, footer, legal
 * links and cookie banner apply (root layout).
 *
 * Presentation: a compact hero and a quiet list; privacy and the
 * full disclaimer sit in a disclosure below (still in the DOM),
 * with a short educational cue kept visible.
 */
export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <BreadcrumbJsonLd trail={[{ name: "Tools & Calculators", path: "/tools" }]} />
      <header className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
          Tools &amp; Calculators
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-5xl">
          Your wealth. Your numbers. Your freedom.
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-slate">
          Five tools are live today.
        </p>
        <p className="mt-3 text-sm text-slate">
          Free · Private · Educational, not advice
        </p>
      </header>

      <div className="mt-12">
        <FreedomJourneyStrip embedded />
      </div>

      <div className="mt-12 divide-y divide-sage/80 border-y border-sage/80">
        {TOOLS.map((tool) => {
          const pillar =
            PILLARS.find((p) => p.slug === tool.pillar)?.title ?? "";
          // Every tool link click fires wealth_tool_click; the
          // Full Freedom Score link also fires
          // full_freedom_score_click (§6.4).
          const events: TrackedClickEvent[] = [
            {
              event: "wealth_tool_click",
              tool: tool.href.replace("/tools/", ""),
              location: "tools-page",
            },
          ];
          if (tool.href === "/tools/freedom-calculator") {
            events.push({
              event: "full_freedom_score_click",
              location: "tools-page",
            });
          }
          return (
            <article key={tool.href} className="py-6 sm:py-7">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-gold">
                {pillar}
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight text-navy">
                <TrackedLink
                  href={tool.href}
                  events={events}
                  className="hover:text-emerald"
                >
                  {tool.title}
                </TrackedLink>
              </h2>
              <p className="mt-2 max-w-2xl leading-relaxed text-slate">
                {tool.description}
              </p>
              <TrackedLink
                href={tool.href}
                events={events}
                className="mt-3 inline-block text-sm font-semibold text-emerald hover:text-navy"
                ariaLabel={`Open ${tool.title}`}
              >
                Open →
              </TrackedLink>
            </article>
          );
        })}
      </div>

      <Disclosure
        title="Privacy and important information"
        detail="How your inputs are handled"
        className="mt-10"
      >
        <p className="max-w-2xl text-sm leading-relaxed text-slate">
          Your inputs stay in your browser and are not sent to us. Some
          calculators record anonymous results, such as a score or broad
          range, for analytics. See our{" "}
          <Link
            href="/legal/privacy"
            className="font-medium text-emerald underline underline-offset-2 hover:text-navy"
          >
            Privacy Policy
          </Link>
          .
        </p>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
          Saving is optional, and you can delete saved inputs any time.
        </p>
        <div className="mt-6">
          <Disclaimer plain />
        </div>
      </Disclosure>
    </div>
  );
}
