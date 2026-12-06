import Link from "next/link";
import Disclaimer from "@/components/Disclaimer";
import TrackedLink, {
  type TrackedClickEvent,
} from "@/components/TrackedLink";
import { PILLARS, TOOLS } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Tools & Calculators",
  description:
    "Five free tools to decode your money: your Freedom Score, FIRE planning, net worth, passive income and a Freedom Blueprint. Illustrative and educational — not financial advice.",
  path: "/tools",
});

/**
 * Tools index — the one tool list, shared with the homepage Tools
 * section (components/Tools.tsx renders the same TOOLS array).
 * Served by the Next.js app, so the current header, footer, legal
 * links and cookie banner apply (root layout).
 */
export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
        Tools &amp; Calculators
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
        Your wealth. Your numbers. Your freedom.
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate">
        Five tools are live today.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((tool) => {
          const pillar =
            PILLARS.find((p) => p.slug === tool.pillar)?.title ?? "";
          // Every tool card click fires wealth_tool_click; the
          // Freedom Calculator card also fires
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
            <article
              key={tool.href}
              className="flex flex-col rounded-xl border border-sage bg-ivory p-6"
            >
              <p className="font-display text-sm font-bold text-gold">
                Live · {pillar}
              </p>
              <h2 className="mt-3 font-display text-xl font-bold text-navy">
                <TrackedLink
                  href={tool.href}
                  events={events}
                  className="hover:text-emerald"
                >
                  {tool.title}
                </TrackedLink>
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate">
                {tool.description}
              </p>
              <TrackedLink
                href={tool.href}
                events={events}
                className="mt-4 text-sm font-semibold text-emerald hover:text-navy"
                ariaLabel={`Open ${tool.title}`}
              >
                Open →
              </TrackedLink>
            </article>
          );
        })}
      </div>

      <p className="mt-10 max-w-2xl text-sm leading-relaxed text-slate">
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

      <div className="mx-auto mt-10 max-w-3xl">
        <Disclaimer />
      </div>
    </div>
  );
}
