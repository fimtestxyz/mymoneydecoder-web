import Link from "next/link";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import Disclaimer from "@/components/Disclaimer";
import Disclosure from "@/components/calculator/Disclosure";
import TrackedLink from "@/components/TrackedLink";
import {
  EDITORIAL_PROMISE_LINE,
  SIDE_TOOL_GROUPS,
  type SideTool,
} from "@/content/site";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/PageHeader";

export const metadata = pageMetadata({
  title: "Singapore Financial Freedom Calculators",
  description:
    "Free Singapore calculators, nothing to sell you: Freedom Number, Full Freedom Score, net worth, passive income and more. Educational, not financial advice.",
  path: "/tools",
});

/**
 * Tools index — grouped by journey step (Journey Phase 2, 2026-12-15).
 * The three steps come first, in order — See your number → Score
 * yourself → See your full plan — each with its main calculator and
 * any deeper standalone calculators that belong to that step. The
 * remaining calculators live inside articles and are labelled as
 * extras, not standalone tool pages. Only the five tool pages and
 * the homepage check are live standalone tools; nothing planned or
 * unfinished is listed as available. Every URL and wealth_tool_click
 * event from the previous layout is preserved, including the Step
 * 2/3 journey-strip events.
 */
const SIDE_TOOLS: Record<string, SideTool> = Object.fromEntries(
  SIDE_TOOL_GROUPS.flatMap((group) =>
    group.tools.map((tool) => [tool.tool, tool]),
  ),
);

const STEPS = [
  {
    step: "Step 1",
    title: "See your number",
    line: "Start here: the lump sum that could cover your spending, and how much of it you already have.",
    main: {
      title: "Basic Freedom Score",
      job: "Start with the quick check — four figures, about 2 minutes",
      href: "/#basic-freedom-check",
      tool: null,
      label: "On the homepage",
    },
    deeper: ["net-worth", "fire", "passive-income"],
  },
  {
    step: "Step 2",
    title: "Score yourself",
    line: "The check-up: one score from 0 to 100 — how close you are, what is strong, what is missing. Your Step 1 figures carry over.",
    main: {
      title: "Full Freedom Score",
      job: "Take the Full Freedom Score — about 2 minutes",
      href: "/tools/freedom-calculator",
      tool: "freedom-calculator",
      label: "Standalone calculator page",
    },
    deeper: [],
  },
  {
    step: "Step 3",
    title: "See your full plan",
    line: "The detailed plan, after your score: a date to aim for, what to do first, and what changes if life does.",
    main: {
      title: "Freedom Footprint",
      job: "See your full plan — eight short steps, about 5–8 minutes",
      href: "/tools/freedom-blueprint",
      tool: "freedom-blueprint",
      label:
        "Free questionnaire today · downloadable report coming later, not available yet",
    },
    deeper: [],
  },
] as const;

const EXTRAS = [
  "first-million-calculator",
  "cash-optimiser",
  "srs-calculator",
  "rts-lifestyle-calculator",
] as const;

function ToolRow({
  tool,
  label,
}: {
  tool: SideTool;
  label: string;
}) {
  return (
    <article className="py-5">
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
        {tool.title} · {tool.time} · {label}
      </p>
    </article>
  );
}

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-container-reading px-4 py-10 sm:px-6 sm:py-16">
      <BreadcrumbJsonLd trail={[{ name: "Calculators", path: "/tools" }]} />
      <PageHeader
        variant="tool"
        eyebrow="Calculators"
        title="Your freedom, in three steps"
        lede="See your number, score yourself, then see your full plan — in that order. Free, figures stay on your device, nothing to sell you."
      >
        <p className="mt-3 text-sm text-slate">
          {EDITORIAL_PROMISE_LINE}
        </p>
      </PageHeader>

      {STEPS.map((step) => (
        <section
          key={step.step}
          aria-labelledby={`tools-${step.step.replace(" ", "-").toLowerCase()}-heading`}
          className="mt-14"
        >
          <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
            {step.step}
          </p>
          <h2
            id={`tools-${step.step.replace(" ", "-").toLowerCase()}-heading`}
            className="mt-1 font-display text-2xl font-extrabold leading-tight text-navy sm:text-3xl"
          >
            {step.title}
          </h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-slate">
            {step.line}
          </p>
          <div className="mt-4 divide-y divide-sage/80 border-y border-sage/80">
            <article className="py-5">
              <h3 className="font-display text-xl font-extrabold leading-tight text-navy">
                <TrackedLink
                  href={step.main.href}
                  events={
                    step.main.tool
                      ? [
                          {
                            event: "wealth_tool_click" as const,
                            tool: step.main.tool,
                            location: "journey-strip",
                          },
                          ...(step.main.tool === "freedom-calculator"
                            ? [
                                {
                                  event: "full_freedom_score_click" as const,
                                  location: "journey-strip",
                                },
                              ]
                            : []),
                        ]
                      : []
                  }
                  className="inline-flex min-h-[44px] items-center hover:text-emerald-dark"
                >
                  {step.main.job}
                </TrackedLink>
              </h3>
              <p className="mt-1 text-sm text-slate">
                {step.main.title} · {step.main.label}
              </p>
            </article>
            {step.deeper.map((slug) => (
              <ToolRow
                key={slug}
                tool={SIDE_TOOLS[slug]}
                label="Standalone calculator page · go deeper on this step"
              />
            ))}
          </div>
        </section>
      ))}

      <section aria-labelledby="tools-extras-heading" className="mt-14">
        <p className="text-xs font-bold uppercase tracking-eyebrow text-gold-dark">
          Extras
        </p>
        <h2
          id="tools-extras-heading"
          className="mt-1 font-display text-2xl font-extrabold leading-tight text-navy sm:text-3xl"
        >
          Singapore decisions, inside the articles
        </h2>
        <p className="mt-2 max-w-2xl leading-relaxed text-slate">
          These calculators live inside articles, where the figures are
          explained and sourced — they are not standalone tool pages.
          Open one when its question is actually yours.
        </p>
        <div className="mt-4 divide-y divide-sage/80 border-y border-sage/80">
          {EXTRAS.map((slug) => (
            <ToolRow
              key={slug}
              tool={SIDE_TOOLS[slug]}
              label="Calculator inside the article"
            />
          ))}
        </div>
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
