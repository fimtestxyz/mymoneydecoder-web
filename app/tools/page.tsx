import Link from "next/link";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import BlueprintResumeBanner from "@/components/BlueprintResumeBanner";
import Disclaimer from "@/components/Disclaimer";
import PrivacyPill from "@/components/PrivacyPill";
import Disclosure from "@/components/calculator/Disclosure";
import TrackedLink from "@/components/TrackedLink";
import { SIDE_TOOL_GROUPS, type SideTool } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Singapore Financial Freedom Calculators",
  description:
    "Free Singapore calculators, no product commissions, affiliate links or sponsored content: Basic Freedom Check, Full Freedom Score, Freedom Blueprint, net worth and passive income. Educational, not financial advice.",
  path: "/tools",
});

/**
 * Tools index — visual-first redesign (owner: "Too wordy", 2026-12-15).
 * Three journey steps as visual columns with a connecting stepper;
 * every tool is an icon card: name, one short line, time chip, arrow.
 * All 10 entries, honest labels, URLs and analytics events preserved
 * from the Phase 2 layout. Only live tools are presented as live;
 * the Blueprint and its downloadable report (sensitivity analysis
 * and methodology included) are live and free.
 */
const SIDE_TOOLS: Record<string, SideTool> = Object.fromEntries(
  SIDE_TOOL_GROUPS.flatMap((group) =>
    group.tools.map((tool) => [tool.tool, tool]),
  ),
);

type Card = {
  title: string;
  line: string;
  href: string;
  tool: string | null;
  time: string;
  tag?: string;
  icon: string;
};

const STEPS: {
  n: number;
  title: string;
  main: Card;
  deeper: Card[];
}[] = [
  {
    n: 1,
    title: "See your number",
    main: {
      title: "Basic Freedom Check",
      line: "Four figures. Your Freedom Number.",
      href: "/#basic-check",
      tool: null,
      time: "2 min",
      tag: "Homepage",
      icon: "target",
    },
    deeper: [
      {
        title: "Net Worth Decoder",
        line: "Paper wealth vs spendable money.",
        href: "/tools/net-worth",
        tool: "net-worth",
        time: "3 min",
        icon: "scale",
      },
      {
        title: "Freedom Number planner (FIRE)",
        line: "When could work become optional?",
        href: "/tools/fire",
        tool: "fire",
        time: "3 min",
        icon: "calendar",
      },
      {
        title: "Passive Income Calculator",
        line: "Could investments pay your month?",
        href: "/tools/passive-income",
        tool: "passive-income",
        time: "2 min",
        icon: "coins",
      },
    ],
  },
  {
    n: 2,
    title: "Score yourself",
    main: {
      title: "Full Freedom Score",
      line: "One score. Strengths and gaps.",
      href: "/tools/freedom-calculator",
      tool: "freedom-calculator",
      time: "2 min",
      icon: "gauge",
    },
    deeper: [],
  },
  {
    n: 3,
    title: "See your action plan",
    main: {
      title: "Freedom Blueprint",
      line: "Your dated, illustrative educational action plan — freedom age, biggest lever, three actions.",
      href: "/tools/freedom-blueprint",
      tool: "freedom-blueprint",
      time: "5–8 min",
      tag: "Free",
      icon: "map",
    },
    deeper: [],
  },
];

const EXTRAS: Card[] = [
  {
    title: "First S$1 million",
    line: "When does the million arrive?",
    href: SIDE_TOOLS["first-million-calculator"].href,
    tool: "first-million-calculator",
    time: "1 min",
    tag: "In article",
    icon: "flag",
  },
  {
    title: "S$500k cash planner",
    line: "Where should spare cash sit?",
    href: SIDE_TOOLS["cash-optimiser"].href,
    tool: "cash-optimiser",
    time: "2 min",
    tag: "In article",
    icon: "cash",
  },
  {
    title: "SRS tax calculator",
    line: "Tax saved by topping up?",
    href: SIDE_TOOLS["srs-calculator"].href,
    tool: "srs-calculator",
    time: "3 min",
    tag: "In article",
    icon: "receipt",
  },
  {
    title: "Living in Johor Bahru",
    line: "RTS Link: spending impact?",
    href: SIDE_TOOLS["rts-lifestyle-calculator"].href,
    tool: "rts-lifestyle-calculator",
    time: "2 min",
    tag: "In article",
    icon: "train",
  },
];

const ICON_PATHS: Record<string, string> = {
  target:
    "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0-3a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  scale:
    "M12 3v3m0 0-6 1.5L3.5 13a3.5 3.5 0 0 0 5 0L6 7.5M12 6l6 1.5 2.5 5.5a3.5 3.5 0 0 1-5 0L18 7.5M12 6v12m-4 3h8",
  calendar:
    "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm-1 5h16M8 3v4m8-4v4m-8 7 2.5 2.5L15 12",
  coins:
    "M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm6 6a6 6 0 1 0 0-12m-6 0v.01M9 6v6m-1.5-4.5c.8-.8 2.2-.8 3 0",
  gauge: "M4 15a8 8 0 1 1 16 0M12 15l4-5m-8 9h8",
  map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14",
  flag: "M5 21V4m0 1h11l-2.5 3.5L16 12H5",
  cash: "M3 7a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7Zm9 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  receipt: "M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21V3Zm3 5h6m-6 4h6m-6 4h4",
  train:
    "M6 4h12a2 2 0 0 1 2 2v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2Zm-2 8h16M8 21l2-4m6 4-2-4M8.5 14.5h.01M15.5 14.5h.01",
};

function Icon({ name, className }: { name: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

function ToolCard({
  card,
  location,
  featured = false,
}: {
  card: Card;
  location: "tools-page" | "journey-strip";
  featured?: boolean;
}) {
  const events = card.tool
    ? [
        {
          event: "wealth_tool_click" as const,
          tool: card.tool,
          location,
        },
        ...(card.tool === "freedom-calculator"
          ? [
              {
                event: "full_freedom_score_click" as const,
                location: "journey-strip" as const,
              },
            ]
          : []),
      ]
    : [];
  return (
    <TrackedLink
      href={card.href}
      events={events}
      aria-label={`${card.title} — ${card.line} (${card.time})`}
      className={`group flex min-h-[44px] items-center gap-4 rounded-3xl border p-5 transition hover:-translate-y-0.5 ${
        featured
          ? "border-navy bg-navy text-white shadow-card"
          : "border-sage/80 bg-white text-navy hover:border-gold"
      }`}
    >
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
          featured ? "bg-white/10 text-gold" : "bg-sage/40 text-emerald-dark"
        }`}
      >
        <Icon name={card.icon} className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-lg font-extrabold leading-tight">
          {card.title}
        </span>
        <span
          className={`mt-0.5 block text-sm leading-snug ${
            featured ? "text-white/80" : "text-slate"
          }`}
        >
          {card.line}
        </span>
        <span className="mt-2 flex flex-wrap gap-1.5">
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-bold ${
              featured
                ? "bg-gold text-navy"
                : "bg-sage/50 text-emerald-dark"
            }`}
          >
            {card.time}
          </span>
          {card.tag ? (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                featured
                  ? "bg-white/15 text-white"
                  : "bg-ivory text-slate"
              }`}
            >
              {card.tag}
            </span>
          ) : null}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`shrink-0 text-xl font-bold transition group-hover:translate-x-1 ${
          featured ? "text-gold" : "text-emerald-dark"
        }`}
      >
        →
      </span>
    </TrackedLink>
  );
}

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-container-standard px-4 py-10 sm:px-6 sm:py-14">
      <BreadcrumbJsonLd trail={[{ name: "Calculators", path: "/tools" }]} />
      <div className="mb-8">
        <BlueprintResumeBanner location="tools" />
      </div>

      <header className="text-center">
        <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
          Calculators
        </p>
        <h1 className="mt-2 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
          Your freedom, in three steps
        </h1>
        <p className="mt-3 text-base text-slate">
          Free. No product commissions, affiliate links or
          sponsored content.
        </p>
        <div className="mt-4 flex justify-center">
          <PrivacyPill />
        </div>

        <nav aria-label="Journey steps" className="mx-auto mt-8 max-w-xl">
          <ol className="relative flex items-start justify-between">
            <span
              aria-hidden="true"
              className="absolute left-[16%] right-[16%] top-5 h-0.5 bg-sage"
            />
            {STEPS.map((step) => (
              <li key={step.n} className="relative z-10 w-1/3">
                <a
                  href={`#tools-step-${step.n}`}
                  className="group flex flex-col items-center gap-2"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy font-display text-base font-extrabold text-gold ring-4 ring-ivory transition group-hover:bg-emerald-dark">
                    {step.n}
                  </span>
                  <span className="px-1 text-sm font-bold leading-tight text-navy">
                    {step.title}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </header>

      <div className="mt-12 grid gap-10 lg:grid-cols-3 lg:gap-6">
        {STEPS.map((step) => (
          <section
            key={step.n}
            id={`tools-step-${step.n}`}
            aria-labelledby={`tools-step-${step.n}-heading`}
            className="scroll-mt-24"
          >
            <h2
              id={`tools-step-${step.n}-heading`}
              className="flex items-center gap-3 font-display text-2xl font-extrabold leading-tight text-navy"
            >
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold font-display text-base font-extrabold text-navy"
              >
                {step.n}
              </span>
              {step.title}
            </h2>
            <div className="mt-4 grid gap-3">
              <ToolCard card={step.main} location="journey-strip" featured />
              {step.deeper.map((card) => (
                <ToolCard key={card.tool} card={card} location="tools-page" />
              ))}
            </div>
          </section>
        ))}
      </div>

      <p className="mt-8 text-sm leading-relaxed text-slate">
        Want the fuller report? See the{" "}
        <TrackedLink
          href="/blueprint-report"
          events={[{ event: "cta_click", cta_id: "blueprint-report-sales", cta_label: "Freedom Blueprint Report sample and introductory S$29 price", destination: "/blueprint-report", location: "tools-page" }]}
          className="font-medium text-navy underline underline-offset-2 hover:text-emerald-dark"
        >
          Freedom Blueprint Report sample and introductory S$29 price
        </TrackedLink>{" "}
        — scenario pack, annual refresh and formatted PDF pack.
        Checkout is not live yet; the free Blueprint above stays free.
      </p>

      <section aria-labelledby="tools-extras-heading" className="mt-14">
        <h2
          id="tools-extras-heading"
          className="font-display text-2xl font-extrabold leading-tight text-navy"
        >
          Inside the articles
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {EXTRAS.map((card) => (
            <ToolCard key={card.tool} card={card} location="tools-page" />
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
          score band or a broad range, never exact figures. A few
          events record a category you selected, such as a funding or
          lifestyle option, rather than a figure. Accepting
          analytics cookies ties that record to a cookie identifier; if you
          decline, Google may still receive limited cookieless signals, and
          Vercel Analytics records page views either way. See our{" "}
          <Link
            href="/legal/privacy"
            className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
          >
            Privacy Policy
          </Link>
          .
        </p>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate">
          The homepage Basic Freedom Check keeps entries only in its
          tab, unless you carry them forward to Step 2 or 3. Your Full
          Freedom Score and Freedom Blueprint each save a draft
          automatically on this device, with no expiry, until you
          delete it in that tool or clear your browser storage.
        </p>
        <div className="mt-6">
          <Disclaimer plain />
        </div>
      </Disclosure>
    </div>
  );
}
