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
import { PageHeader } from "@/components/PageHeader";

export const metadata = pageMetadata({
  title: "Singapore Wealth Tools & Calculators",
  description:
    "Free Singapore calculators for households past the basics: predict your Freedom Number and Freedom Age, plan FIRE, decode net worth and passive income. Educational — not financial advice.",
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
    <div className="mx-auto max-w-container-reading px-4 py-10 sm:px-6 sm:py-16">
      <BreadcrumbJsonLd trail={[{ name: "Tools & Calculators", path: "/tools" }]} />
      <PageHeader
        variant="tool"
        eyebrow="Tools &amp; Calculators"
        title="Your wealth. Your numbers. Your freedom."
        lede="Start with your Freedom Score — about 2 minutes. Five free tools, built for Singapore households past the basics."
      >
        <p className="mt-3 text-sm text-slate">
          Free · Private · Educational, not advice
        </p>
      </PageHeader>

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
              <p className="text-xs font-bold uppercase tracking-eyebrow text-gold-dark">
                {pillar}
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight text-navy">
                <TrackedLink
                  href={tool.href}
                  events={events}
                  className="hover:text-emerald-dark"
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
                className="mt-3 inline-block text-sm font-semibold text-emerald-dark hover:text-navy"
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
