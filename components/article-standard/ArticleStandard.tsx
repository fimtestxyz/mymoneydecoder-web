"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  trackCtaClick,
  trackFreedomBlueprintClick,
  trackFreedomScoreCtaClick,
  trackWealthToolClick,
} from "@/lib/analytics";
import { TOKENS } from "@/lib/tokens";
import { buttonClasses } from "@/lib/button-classes";

/**
 * Shared article-standard components (2026-12-10): the reusable
 * visualisation / illustration / conversion kit behind the
 * humanised, benchmarked, under-five-minutes article standard
 * first shipped on the S$3 million retirement article.
 *
 * MDX note: next-mdx-remote only passes string props, so structured
 * data arrives as a compact JSON string in `data` (same convention
 * as components/BarChart.tsx). Keep labels short — every word in
 * the MDX body counts towards the displayed reading time.
 *
 * Visuals are pure SVG/CSS with text equivalents (aria-labels and
 * visible labels), mobile-first, brand tokens only, no imagery.
 */

const panelClass =
  "my-8 overflow-hidden rounded-panel border border-sage bg-white shadow-card";
const eyebrowClass =
  "text-xs font-bold uppercase tracking-eyebrow text-emerald-dark";
const titleClass =
  "mt-2 font-display text-2xl font-extrabold leading-tight text-navy";
const footnoteClass = "mt-4 text-sm leading-relaxed text-slate/85";

function parseData<T>(data: string): T | null {
  try {
    return JSON.parse(data) as T;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Illustration scenes                                                 */
/* ------------------------------------------------------------------ */

export type ArticleSceneName =
  | "skyline"
  | "kopi"
  | "family"
  | "shield"
  | "portfolio"
  | "cash"
  | "legacy"
  | "work"
  | "travel"
  | "cpf"
  | "home"
  | "time";

const SCENE_LABELS: Record<ArticleSceneName, string> = {
  skyline: "Illustration of Singapore HDB blocks, a condominium, trees and an MRT train.",
  kopi: "Illustration of a kopi cup and kaya toast in front of Singapore homes.",
  family: "Illustration of a Singapore family home with trees and a heart.",
  shield: "Illustration of a protective shield in front of Singapore homes.",
  portfolio: "Illustration of a diversified portfolio pie beside Singapore homes.",
  cash: "Illustration of stacked cash and coins beside Singapore homes.",
  legacy: "Illustration of a growing tree in front of Singapore homes.",
  work: "Illustration of a briefcase and morning sun over Singapore homes.",
  travel: "Illustration of a plane over Singapore homes and an MRT train.",
  cpf: "Illustration of retirement savings steps rising beside Singapore homes.",
  home: "Illustration of a paid-up Singapore home with trees.",
  time: "Illustration of a clock over Singapore homes at sunrise.",
};

function SceneMotif({ scene }: { scene: ArticleSceneName }) {
  const navy = "var(--color-navy)";
  const emerald = "var(--color-emerald)";
  const gold = "var(--color-gold)";
  const ivory = "var(--color-ivory)";
  switch (scene) {
    case "kopi":
      return (
        <g>
          <path d="M452 84h72l-8 58a14 14 0 0 1-14 12h-28a14 14 0 0 1-14-12z" fill={TOKENS.white} stroke={navy} strokeWidth="3" />
          <path d="M524 96h14a16 16 0 0 1 0 32h-16" fill="none" stroke={navy} strokeWidth="3" />
          <path d="M458 96h60" stroke={gold} strokeWidth="8" strokeLinecap="round" />
          <path d="M474 66c0-10 10-10 10-20M498 66c0-10 10-10 10-20" fill="none" stroke={emerald} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case "family":
      return (
        <g>
          <path d="M488 146c-34-22-52-38-52-58a26 26 0 0 1 52-10 26 26 0 0 1 52 10c0 20-18 36-52 58z" fill={gold} stroke={navy} strokeWidth="3" />
        </g>
      );
    case "shield":
      return (
        <g>
          <path d="M488 52l52 18v44c0 34-22 54-52 66-30-12-52-32-52-66V70z" fill={emerald} stroke={navy} strokeWidth="3" />
          <path d="m462 112 18 18 36-40" fill="none" stroke={ivory} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case "portfolio":
      return (
        <g>
          <circle cx="488" cy="112" r="58" fill={TOKENS.white} stroke={navy} strokeWidth="3" />
          <path d="M488 112V54a58 58 0 0 1 50 29z" fill={emerald} />
          <path d="M488 112l50 29a58 58 0 0 1-72 24z" fill={gold} />
          <path d="M488 112l-22 53a58 58 0 0 1-24-82z" fill={navy} opacity="0.85" />
        </g>
      );
    case "cash":
      return (
        <g>
          {[0, 1, 2].map((row) => (
            <rect key={row} x={428 + row * 10} y={132 - row * 26} width="118" height="24" rx="6" fill={row === 1 ? gold : emerald} stroke={navy} strokeWidth="2.5" />
          ))}
          <circle cx="487" cy="120" r="17" fill={ivory} stroke={navy} strokeWidth="2.5" />
          <text style={{ letterSpacing: "normal" }} x="487" y="127" textAnchor="middle" fontSize="17" fontWeight="800" fill={navy}>$</text>
        </g>
      );
    case "legacy":
      return (
        <g>
          <path d="M488 168v-62m0 22c-26 0-40-16-40-38m40 38c26 0 40-16 40-38" fill="none" stroke={emerald} strokeWidth="8" strokeLinecap="round" />
          <circle cx="448" cy="82" r="27" fill={emerald} opacity="0.8" />
          <circle cx="528" cy="82" r="27" fill={emerald} opacity="0.6" />
          <circle cx="488" cy="62" r="30" fill={emerald} opacity="0.9" />
          <circle cx="470" cy="72" r="6" fill={gold} />
          <circle cx="506" cy="56" r="6" fill={gold} />
        </g>
      );
    case "work":
      return (
        <g>
          <rect x="426" y="92" width="124" height="76" rx="12" fill={navy} />
          <path d="M462 92V76a26 26 0 0 1 52 0v16" fill="none" stroke={navy} strokeWidth="8" />
          <rect x="426" y="122" width="124" height="10" fill={gold} />
          <rect x="474" y="116" width="28" height="22" rx="5" fill={ivory} stroke={navy} strokeWidth="2.5" />
        </g>
      );
    case "travel":
      return (
        <g>
          <path d="M420 128c44-34 92-52 142-54l-18 20c-38 6-74 20-106 42z" fill={TOKENS.white} stroke={navy} strokeWidth="3" />
          <path d="M492 92l-22-34 26 4 24 30zM452 122l-30 16 30 2 22-12z" fill={emerald} stroke={navy} strokeWidth="2.5" />
          <path d="M408 152h70M430 166h52" stroke={gold} strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case "cpf":
      return (
        <g>
          {[0, 1, 2, 3].map((step) => (
            <rect key={step} x={416 + step * 36} y={150 - step * 30} width="34" height={18 + step * 30} rx="5" fill={step === 3 ? gold : emerald} opacity={0.55 + step * 0.15} />
          ))}
          <path d="m420 138 108-88" stroke={navy} strokeWidth="5" strokeLinecap="round" />
          <path d="m508 48 22 0-4 22" fill="none" stroke={navy} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case "home":
      return (
        <g>
          <path d="M420 108 488 56l68 52" fill="none" stroke={navy} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="440" y="104" width="96" height="64" rx="6" fill={TOKENS.white} stroke={navy} strokeWidth="3" />
          <rect x="474" y="128" width="28" height="40" rx="4" fill={emerald} />
          <circle cx="496" cy="149" r="3.5" fill={gold} />
        </g>
      );
    case "time":
      return (
        <g>
          <circle cx="488" cy="112" r="58" fill={TOKENS.white} stroke={navy} strokeWidth="4" />
          <path d="M488 112V76M488 112l26 16" stroke={navy} strokeWidth="7" strokeLinecap="round" />
          <circle cx="488" cy="112" r="7" fill={gold} stroke={navy} strokeWidth="2.5" />
          {[0, 90, 180, 270].map((deg) => (
            <circle key={deg} cx={488 + 46 * Math.sin((deg * Math.PI) / 180)} cy={112 - 46 * Math.cos((deg * Math.PI) / 180)} r="4" fill={emerald} />
          ))}
        </g>
      );
    default:
      return (
        <g>
          <rect x="424" y="104" width="150" height="38" rx="18" fill={TOKENS.white} stroke={navy} strokeWidth="2.5" />
          <path d="M424 124h150" stroke={emerald} strokeWidth="7" />
          {[444, 484, 524].map((x) => (
            <rect key={x} x={x} y="112" width="28" height="14" rx="4" fill="var(--color-sage)" />
          ))}
          <text style={{ letterSpacing: "normal" }} x="499" y="166" textAnchor="middle" fontSize="13" fontWeight="700" fill={navy}>MRT</text>
        </g>
      );
  }
}

export function SceneArt({ scene = "skyline" }: { scene?: string }) {
  const name = (scene in SCENE_LABELS ? scene : "skyline") as ArticleSceneName;
  return (
    <svg
      viewBox="0 0 640 190"
      className="h-auto w-full"
      role="img"
      aria-label={SCENE_LABELS[name]}
    >
      <rect width="640" height="190" rx="24" fill="var(--color-sage)" opacity="0.45" />
      <circle cx="596" cy="38" r="22" fill="var(--color-gold)" />
      {[28, 92, 156].map((x, building) => (
        <g key={x}>
          <rect x={x} y={52 + building * 8} width="52" height={104 - building * 8} rx="5" fill={building === 1 ? TOKENS.white : "var(--color-ivory)"} stroke="var(--color-navy)" strokeWidth="2" />
          {[0, 1, 2, 3].map((row) =>
            [0, 1].map((col) => (
              <rect key={`${row}-${col}`} x={x + 10 + col * 22} y={66 + building * 8 + row * 20} width="12" height="10" rx="2" fill={row === building ? "var(--color-gold)" : "var(--color-sage)"} />
            )),
          )}
        </g>
      ))}
      <rect x="250" y="34" width="78" height="122" rx="8" fill="var(--color-navy)" />
      {[0, 1, 2, 3, 4].map((row) =>
        [0, 1, 2].map((col) => (
          <rect key={`${row}-${col}`} x={264 + col * 20} y={50 + row * 20} width="12" height="11" rx="2" fill={row === 2 && col === 1 ? "var(--color-gold)" : "var(--color-ivory)"} opacity="0.92" />
        )),
      )}
      <path d="M356 156v-58m0 0c-24 0-34-14-34-30m34 30c24 0 34-14 34-30" stroke="var(--color-emerald)" strokeWidth="7" strokeLinecap="round" fill="none" />
      <circle cx="322" cy="58" r="24" fill="var(--color-emerald)" opacity="0.82" />
      <circle cx="390" cy="58" r="24" fill="var(--color-emerald)" opacity="0.65" />
      <SceneMotif scene={name} />
      <path d="M18 172h604" stroke="var(--color-navy)" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
      <text style={{ letterSpacing: "normal" }} x="54" y="187" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--color-navy)">HDB</text>
      <text style={{ letterSpacing: "normal" }} x="289" y="187" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--color-navy)">Condo</text>
    </svg>
  );
}

function BasketChips({ items, label }: { items: string[]; label: string }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-6 rounded-card bg-ivory px-4 py-4">
      <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
        {label}
      </p>
      <ul
        className="mt-3 flex flex-wrap gap-2"
        style={{ listStyle: "none", paddingLeft: 0 }}
      >
        {items.map((item) => (
          <li
            key={item}
            className="rounded-full border border-sage bg-white px-3 py-1.5 text-sm font-semibold text-navy"
            style={{ marginBottom: 0 }}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Benchmark / comparison visuals                                      */
/* ------------------------------------------------------------------ */

type BarItem = { label: string; value: number; display: string };

/**
 * Horizontal benchmark bars. `data` JSON:
 * {"items":[{"label":"...","value":123,"display":"S$123"}],"basket":["Home"]}
 */
export function SgBars({
  eyebrow,
  title,
  scene,
  data,
  footnote,
  basketLabel = "In the picture",
}: {
  eyebrow: string;
  title: string;
  scene?: string;
  data: string;
  footnote?: string;
  basketLabel?: string;
}) {
  const parsed = parseData<{ items: BarItem[]; basket?: string[] }>(data);
  if (!parsed || !Array.isArray(parsed.items) || parsed.items.length === 0) {
    return null;
  }
  const max = Math.max(...parsed.items.map((item) => item.value), 0);
  return (
    <figure className={panelClass} aria-label={title}>
      <div className="px-5 py-6 sm:px-8">
        <p className={eyebrowClass}>{eyebrow}</p>
        <p className={titleClass}>{title}</p>
        {scene && (
          <div className="mt-5">
            <SceneArt scene={scene} />
          </div>
        )}
        <div className="mt-6 space-y-3.5">
          {parsed.items.map((item, index) => (
            <div
              key={item.label}
              className="grid grid-cols-[7.5rem_1fr_auto] items-center gap-2 text-sm sm:grid-cols-[12rem_1fr_auto] sm:gap-3"
            >
              <span className="font-semibold leading-snug text-slate">
                {item.label}
              </span>
              <span
                className="h-3 overflow-hidden rounded-full bg-sage/60"
                role="img"
                aria-label={`${item.label}: ${item.display}`}
              >
                <span
                  className={`block h-full rounded-full ${index === parsed.items.length - 1 ? "bg-gold" : "bg-emerald"}`}
                  style={{
                    width: `${max > 0 ? Math.max(3, (item.value / max) * 100) : 0}%`,
                  }}
                />
              </span>
              <span className="font-display font-extrabold text-navy">
                {item.display}
              </span>
            </div>
          ))}
        </div>
        {Array.isArray(parsed.basket) && (
          <BasketChips items={parsed.basket} label={basketLabel} />
        )}
        {footnote && <p className={footnoteClass}>{footnote}</p>}
      </div>
    </figure>
  );
}

type LadderItem = { label: string; value: string; note?: string };

/**
 * Vertical ladder / timeline. `data` JSON:
 * {"items":[{"label":"Age 55","value":"...","note":"..."}]}
 */
export function SgLadder({
  eyebrow,
  title,
  scene,
  data,
  footnote,
}: {
  eyebrow: string;
  title: string;
  scene?: string;
  data: string;
  footnote?: string;
}) {
  const parsed = parseData<{ items: LadderItem[] }>(data);
  if (!parsed || !Array.isArray(parsed.items) || parsed.items.length === 0) {
    return null;
  }
  return (
    <figure className={panelClass} aria-label={title}>
      <div className="px-5 py-6 sm:px-8">
        <p className={eyebrowClass}>{eyebrow}</p>
        <p className={titleClass}>{title}</p>
        {scene && (
          <div className="mt-5">
            <SceneArt scene={scene} />
          </div>
        )}
        <ol
          className="mt-6 space-y-0"
          style={{ listStyle: "none", paddingLeft: 0 }}
        >
          {parsed.items.map((item, index) => (
            <li
              key={item.label}
              className="relative flex gap-4 pb-6 last:pb-0"
              style={{ marginBottom: 0 }}
            >
              {index < parsed.items.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute left-[15px] top-9 h-[calc(100%-2rem)] w-0.5 bg-sage"
                />
              )}
              <span
                aria-hidden="true"
                className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-display text-sm font-extrabold ${index === parsed.items.length - 1 ? "bg-gold text-navy" : "bg-emerald-dark text-ivory"}`}
              >
                {index + 1}
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="text-xs font-bold uppercase tracking-eyebrow text-slate/80">
                  {item.label}
                </p>
                <p className="mt-0.5 font-display text-xl font-extrabold leading-snug text-navy">
                  {item.value}
                </p>
                {item.note && (
                  <p className="mt-1 leading-relaxed text-slate">{item.note}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
        {footnote && <p className={footnoteClass}>{footnote}</p>}
      </div>
    </figure>
  );
}

type CompareColumn = { label: string; value: string; points?: string[] };

/**
 * Side-by-side comparison cards. `data` JSON:
 * {"cols":[{"label":"Lean","value":"S$...","points":["..."]}]}
 */
export function SgCompare({
  eyebrow,
  title,
  scene,
  data,
  footnote,
}: {
  eyebrow: string;
  title: string;
  scene?: string;
  data: string;
  footnote?: string;
}) {
  const parsed = parseData<{ cols: CompareColumn[] }>(data);
  if (!parsed || !Array.isArray(parsed.cols) || parsed.cols.length === 0) {
    return null;
  }
  return (
    <figure className={panelClass} aria-label={title}>
      <div className="px-5 py-6 sm:px-8">
        <p className={eyebrowClass}>{eyebrow}</p>
        <p className={titleClass}>{title}</p>
        {scene && (
          <div className="mt-5">
            <SceneArt scene={scene} />
          </div>
        )}
        <div
          className={`mt-6 grid gap-3 ${parsed.cols.length >= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}
        >
          {parsed.cols.map((col, index) => (
            <section
              key={col.label}
              aria-label={col.label}
              className={`rounded-card px-4 py-4 ${index === parsed.cols.length - 1 ? "bg-navy text-ivory" : "bg-ivory"}`}
            >
              <p
                className={`text-xs font-bold uppercase tracking-eyebrow ${index === parsed.cols.length - 1 ? "text-gold-dark" : "text-emerald-dark"}`}
              >
                {col.label}
              </p>
              <p
                className={`mt-1.5 font-display text-xl font-extrabold leading-snug ${index === parsed.cols.length - 1 ? "text-ivory" : "text-navy"}`}
              >
                {col.value}
              </p>
              {Array.isArray(col.points) && col.points.length > 0 && (
                <ul
                  className="mt-2.5 space-y-1.5 text-sm leading-relaxed"
                  style={{ listStyle: "none", paddingLeft: 0 }}
                >
                  {col.points.map((point) => (
                    <li
                      key={point}
                      className={
                        index === parsed.cols.length - 1
                          ? "text-ivory/85"
                          : "text-slate"
                      }
                      style={{ marginBottom: 0 }}
                    >
                      {point}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
        {footnote && <p className={footnoteClass}>{footnote}</p>}
      </div>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Conversion funnel                                                   */
/* ------------------------------------------------------------------ */

function trackToolClick({
  slug,
  articleTitle,
  href,
  label,
  placement,
}: {
  slug: string;
  articleTitle: string;
  href: string;
  label: string;
  placement: string;
}) {
  if (href.startsWith("/tools/freedom-calculator")) {
    trackFreedomScoreCtaClick({
      article_slug: slug,
      article_title: articleTitle,
      section: placement,
    });
    return;
  }
  if (href.startsWith("/tools/freedom-blueprint")) {
    trackFreedomBlueprintClick({
      article_slug: slug,
      article_title: articleTitle,
      cta_placement: placement,
    });
    return;
  }
  const tool = href.replace("/tools/", "").split(/[/#?]/)[0] || href;
  trackWealthToolClick({ tool, location: placement });
  trackCtaClick({
    cta_id: `article-tool-${tool}`,
    cta_label: label,
    destination: href,
    location: placement,
  });
}

/** Early/mid-article soft CTA to the relevant free tool. */
export function ToolCta({
  slug,
  articleTitle,
  heading,
  body,
  href,
  label,
  placement = "article-tool-cta",
}: {
  slug: string;
  articleTitle: string;
  heading: string;
  body: string;
  href: string;
  label: string;
  placement?: string;
}) {
  return (
    <aside
      className="my-8 rounded-panel border border-sage bg-ivory px-5 py-6 text-center sm:px-8"
      aria-label={heading}
    >
      <p className="font-display text-2xl font-extrabold leading-tight text-navy">
        {heading}
      </p>
      <p className="mx-auto mt-2 max-w-xl leading-relaxed text-slate">
        {body}
      </p>
      <Link
        href={href}
        onClick={() =>
          trackToolClick({ slug, articleTitle, href, label, placement })
        }
        className={buttonClasses({ variant: "primary", size: "md", fullWidth: true, className: "mt-5 min-h-12 sm:mx-auto sm:w-auto sm:min-w-72" })}
        style={{ color: TOKENS.ivory, backgroundImage: "none" }}
      >
        {label}
      </Link>
      <p className="mt-3 text-sm text-slate/80">
        Free · No sign-up · Your figures stay on your device ·
        Educational, not advice
      </p>
    </aside>
  );
}

/**
 * End-of-article monetisation pathway: free tool now, deeper
 * personalised Freedom Blueprint later. Replaces the generic
 * template CTA on articles that embed it.
 */
export function BlueprintPathwayCta({
  slug,
  articleTitle,
  heading = "Want the fuller picture behind your number?",
  toolLabel = "Full Freedom Score",
  toolHref = "/tools/freedom-calculator",
  toolNote = "A free first read on where you stand.",
}: {
  slug: string;
  articleTitle: string;
  heading?: string;
  toolLabel?: string;
  toolHref?: string;
  toolNote?: string;
}) {
  // Conversion hierarchy (2026-12-13): the free first tool is the
  // primary action; Step 3 is the secondary link. Previously the
  // gold button skipped straight to the Blueprint while the score
  // was a text link — the funnel asked for the biggest commitment
  // first. Custom toolHref articles keep their own tool as primary.
  const isScore = toolHref.startsWith("/tools/freedom-calculator");
  return (
    <aside
      className="my-10 overflow-hidden rounded-panel bg-navy px-5 py-8 text-ivory sm:px-8"
      aria-label={heading}
    >
      <p className="text-xs font-bold uppercase tracking-eyebrow text-gold">
        {isScore ? "Step 2 first · Step 3 when you want the action plan" : "Free tool first · Action plan later"}
      </p>
      <p className="mt-3 font-display text-3xl font-extrabold leading-tight">
        {heading}
      </p>
      <p className="mt-3 max-w-2xl leading-relaxed text-ivory/85">
        {isScore
          ? "Score where you stand first — about 2 minutes, no sign-up, your figures stay on your device. Then, if you want the detail, Step 3 turns that score into an illustrative educational action plan."
          : "Start with the free tool — no sign-up, your figures stay on your device. Then, if you want the detail, Step 3 turns the picture into an illustrative educational action plan."}
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-card bg-ivory/10 px-4 py-4">
          <p className="font-display font-extrabold">{isScore ? "Step 2" : "Start here"} · {toolLabel}</p>
          <p className="mt-1 text-sm leading-relaxed text-ivory/80">
            {toolNote}
          </p>
          <Link
            href={toolHref}
            onClick={() =>
              trackToolClick({
                slug,
                articleTitle,
                href: toolHref,
                label: toolLabel,
                placement: "article-end-tool",
              })
            }
            className="mt-3 inline-flex min-h-11 items-center font-display font-extrabold text-gold underline-offset-4 hover:underline"
            style={{ backgroundImage: "none" }}
          >
            {isScore ? "Start Step 2 →" : "Start free →"}
          </Link>
        </div>
        <Link
          href="/tools/freedom-blueprint"
          onClick={() =>
            trackFreedomBlueprintClick({
              article_slug: slug,
              article_title: articleTitle,
              cta_placement: "article-end-blueprint",
            })
          }
          className="block rounded-card bg-ivory/10 px-4 py-4 transition hover:bg-ivory/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          style={{ backgroundImage: "none" }}
        >
          <p className="font-display font-extrabold">Step 3 · Freedom Blueprint</p>
          <p className="mt-1 text-sm leading-relaxed text-ivory/80">
            About 5–8 minutes, eight short steps: your score becomes
            an illustrative educational action plan with a date on it. Free to use.
          </p>
          <span className="mt-3 inline-flex min-h-11 items-center font-display font-extrabold text-gold underline-offset-4 hover:underline">
            Open the Freedom Blueprint →
          </span>
        </Link>
      </div>
      <Link
        href={toolHref}
        onClick={() =>
          trackToolClick({
            slug,
            articleTitle,
            href: toolHref,
            label: toolLabel,
            placement: "article-end-tool-primary",
          })
        }
        className={buttonClasses({ variant: "gold", size: "hero", fullWidth: true, className: "mt-6 transition-transform hover:-translate-y-0.5 sm:w-auto sm:min-w-80" })}
        style={{ backgroundImage: "none" }}
      >
        {isScore ? "Score yourself — about 2 minutes" : `Start free: ${toolLabel}`}
      </Link>
      <p className="mt-3 text-sm text-ivory/80">
        {isScore ? "Already scored?" : "Want the action plan?"}{" "}
        <Link
          href="/tools/freedom-blueprint"
          onClick={() =>
            trackFreedomBlueprintClick({
              article_slug: slug,
              article_title: articleTitle,
              cta_placement: "article-end-blueprint",
            })
          }
          className="inline-flex min-h-[44px] items-center font-semibold text-gold underline-offset-4 hover:underline"
          style={{ backgroundImage: "none" }}
        >
          See your action plan (Step 3) →
        </Link>
      </p>
      <p className="mt-4 text-sm leading-relaxed text-ivory/70">
        Educational planning only — not personalised financial advice.
      </p>
    </aside>
  );
}

/** Collapsed secondary detail inside an article (methodology, caveats). */
export function ArticleDetail({
  title,
  detail,
  children,
}: {
  title: string;
  detail?: string;
  children: ReactNode;
}) {
  return (
    <details className="my-6 border-t border-sage/80">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-3 outline-none focus-visible:ring-4 focus-visible:ring-gold/40 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block font-display text-lg font-extrabold leading-snug text-navy">
            {title}
          </span>
          {detail && (
            <span className="mt-0.5 block text-sm leading-snug text-slate">
              {detail}
            </span>
          )}
        </span>
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage/50 font-display text-lg font-extrabold text-navy"
        >
          +
        </span>
      </summary>
      <div className="pb-7 pt-1">{children}</div>
    </details>
  );
}
