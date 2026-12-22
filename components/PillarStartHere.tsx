import Reveal from "@/components/Reveal";
import TrackedLink, {
  type TrackedClickEvent,
} from "@/components/TrackedLink";
import type { Pillar, PillarSlug } from "@/content/site";
import {
  PILLARS,
  PILLAR_FAQS,
  PILLAR_START_HERE,
  TOOLS,
} from "@/content/site";
import type { ArticleMeta } from "@/lib/mdx";

/**
 * PillarStartHere — Journey Phase 3A (2026-12-15).
 *
 * Pillar hubs were directories with six competing exits (articles /
 * related tools / related pillars / FAQ / three steps / where to go
 * next). The hierarchy is now: one highlighted numbered "Start
 * here" path (3–4 steps, reading order, ending in the live tool
 * that acts on it) → "More in …" for every article not on the path
 * (rendered by the hub, so no article link is lost) → compact
 * other-topics pills → collapsible FAQ → the shared three-step
 * journey strip as the single closing exit. Related-tools and
 * NextSteps sections are retired on pillar hubs: their tools are
 * the final path step and/or journey-strip steps, so no tool link
 * disappears. Analytics events are the existing ones
 * (article_click / wealth_tool_click / full_freedom_score_click /
 * pillar_click) with location "pillar-start-here" for path steps;
 * no financial inputs, ever.
 */

/** Analytics tool slug per live tool href (wealth_tool_click). */
const TOOL_SLUGS: Record<string, string> = {
  "/tools/freedom-calculator": "freedom-calculator",
  "/tools/freedom-blueprint": "freedom-blueprint",
  "/tools/net-worth": "net-worth",
  "/tools/fire": "fire",
  "/tools/passive-income": "passive-income",
};

/** Article slugs on a pillar's path — the hub renders the rest. */
export function pillarPathArticleSlugs(slug: PillarSlug): Set<string> {
  return new Set(
    PILLAR_START_HERE[slug]
      .filter((step) => step.kind === "article")
      .map((step) => (step.kind === "article" ? step.slug : "")),
  );
}

export default function PillarStartHere({
  pillar,
  articles,
}: {
  pillar: Pillar;
  articles: ArticleMeta[];
}) {
  const steps = PILLAR_START_HERE[pillar.slug as PillarSlug];
  const resolved = steps.flatMap((step, index) => {
    if (step.kind === "article") {
      const article = articles.find((a) => a.slug === step.slug);
      // A missing slug must never hide the article: it simply stays
      // in the hub's "More in …" grid instead of the path.
      if (!article) return [];
      return [
        {
          key: step.slug,
          number: index + 1,
          kindLabel: "Read",
          href: `/articles/${article.slug}`,
          title: article.cardTitle ?? article.title,
          why: step.why,
          meta: `${article.readingTimeMinutes} min read`,
          events: [
            {
              event: "article_click",
              article_slug: article.slug,
              article_title: article.title,
              location: "pillar-start-here",
            },
          ] as TrackedClickEvent[],
        },
      ];
    }
    const tool = TOOLS.find((t) => t.href === step.href);
    if (!tool) return [];
    const toolSlug = TOOL_SLUGS[step.href];
    return [
      {
        key: step.href,
        number: index + 1,
        kindLabel: "Use the tool",
        href: step.href,
        title: tool.title,
        why: step.why,
        meta: "Tool →",
        events: [
          ...(toolSlug
            ? [
                {
                  event: "wealth_tool_click",
                  tool: toolSlug,
                  location: "pillar-start-here",
                } as TrackedClickEvent,
              ]
            : []),
          ...(step.href === "/tools/freedom-calculator"
            ? [
                {
                  event: "full_freedom_score_click",
                  location: "pillar-start-here",
                } as TrackedClickEvent,
              ]
            : []),
        ],
      },
    ];
  });

  return (
    <section aria-labelledby="start-here-heading" className="mt-12">
      <Reveal>
        <div className="rounded-card bg-navy p-6 text-ivory shadow-card sm:p-8">
          <p className="text-[13px] font-bold uppercase tracking-eyebrow text-gold">
            Start here
          </p>
          <h2
            id="start-here-heading"
            className="mt-2 font-display text-2xl font-extrabold text-ivory"
          >
            Read in this order, then act.
          </h2>
          <ol
            className={`mt-8 grid gap-6 sm:grid-cols-2 ${
              resolved.length === 3 ? "lg:grid-cols-3" : resolved.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"
            }`}
          >
            {resolved.map((step, index) => (
              <li key={step.key} className="border-t-2 border-gold/40 pt-5">
                <TrackedLink
                  href={step.href}
                  events={step.events}
                  className="group block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
                >
                  <span className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold font-display text-base font-extrabold text-gold"
                    >
                      {index + 1}
                    </span>
                    <span className="text-[13px] font-bold uppercase tracking-eyebrow text-gold">
                      {step.kindLabel}
                    </span>
                  </span>
                  <span className="mt-3 block font-display text-lg font-bold leading-snug text-ivory transition-colors group-hover:text-gold">
                    {step.title}
                  </span>
                  <span className="mt-2 block text-sm leading-relaxed text-ivory/75">
                    {step.why}
                  </span>
                  <span className="mt-3 block text-[13px] font-semibold text-ivory/60">
                    {step.meta}
                  </span>
                </TrackedLink>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>
    </section>
  );
}

/**
 * The other five pillars as one compact pill row — wayfinding, not
 * a second directory. Same pillar_click event and location as the
 * retired related-pillars cards.
 */
export function OtherPillars({ pillar }: { pillar: Pillar }) {
  const others = PILLARS.filter((other) => other.slug !== pillar.slug);
  return (
    <section aria-labelledby="other-topics-heading" className="mt-16">
      <Reveal variant="wipe">
        <h2
          id="other-topics-heading"
          className="font-display text-2xl font-extrabold text-navy"
        >
          Other topics
        </h2>
      </Reveal>
      <Reveal delay={80}>
        <ul className="mt-5 flex flex-wrap gap-2">
          {others.map((other) => (
            <li key={other.slug}>
              <TrackedLink
                href={other.href}
                events={[
                  {
                    event: "pillar_click",
                    pillar: other.slug,
                    location: "pillar-hub-related-pillars",
                  },
                ]}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-sage bg-white px-4 py-2 text-sm font-semibold text-navy transition-colors hover:border-emerald-dark hover:text-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
              >
                <span className="font-display text-emerald-dark">
                  {other.number}
                </span>
                {other.title}
              </TrackedLink>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

/**
 * Pillar FAQ as collapsible rows — answers stay in the DOM (and in
 * the FAQPage JSON-LD the hub emits) without competing with the
 * path above them.
 */
export function PillarFaqs({ pillar }: { pillar: Pillar }) {
  const faqs = PILLAR_FAQS[pillar.slug as PillarSlug];
  return (
    <section
      aria-labelledby="faq-heading"
      className="mt-16 max-w-container-reading"
    >
      <Reveal variant="wipe">
        <h2
          id="faq-heading"
          className="font-display text-2xl font-extrabold text-navy"
        >
          Frequently asked questions
        </h2>
      </Reveal>
      <Reveal delay={80}>
        <div className="mt-4">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group border-t border-sage py-4 last:border-b"
            >
              <summary className="cursor-pointer list-none font-display text-lg font-bold text-navy marker:hidden hover:text-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2 [&::-webkit-details-marker]:hidden">
                {faq.question}
                <span
                  aria-hidden="true"
                  className="float-right font-display text-emerald-dark group-open:hidden"
                >
                  +
                </span>
                <span
                  aria-hidden="true"
                  className="float-right hidden font-display text-emerald-dark group-open:inline"
                >
                  −
                </span>
              </summary>
              <p className="mt-2 leading-relaxed text-slate">{faq.answer}</p>
            </details>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
