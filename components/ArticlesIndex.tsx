"use client";

import { useMemo, useRef, useState } from "react";
import ArticleCard from "@/components/ArticleCard";
import { PILLARS, type PillarSlug } from "@/content/site";
import type { ArticleMeta } from "@/lib/mdx";
import { buttonClasses } from "@/lib/button-classes";

/**
 * Articles library navigation (redesign 2026-12-25).
 *
 * One mental model, three ways in:
 *  1. Goal tiles — six topics with counts, tap to filter.
 *  2. Search — full width, popular searches as one-tap chips,
 *     multi-word queries match word by word.
 *  3. Sticky topic chips — stay in reach while scrolling.
 *
 * The old second taxonomy (pillar chips + a "Topics" tag sheet)
 * is gone: two overlapping filter systems read as one confusing
 * one. Sort (topic / newest / quick reads) replaces it.
 *
 * Client-side only — the list is small. All article links are in
 * the initial DOM (unfiltered grouped render), so nothing is
 * hidden behind JS-only filtering for crawlers. Filter state is
 * deliberately not written to the URL: a search term in the URL
 * would ride along into analytics pageviews.
 *
 * The sticky bar sits under the 72px site header and contains no
 * fixed-position descendants (PR #83/#84 lessons).
 */

const GOAL_LINES: Record<PillarSlug, string> = {
  "wealth-foundations": "Know your numbers and your safety net",
  "wealth-building": "Earn, save and invest to grow",
  "fire-and-freedom": "How much is enough to stop?",
  "wealth-optimisation": "Make cash, CPF and tax work harder",
  "wealth-preservation": "Protect what you have built",
  "life-and-money": "Family, time and what money is for",
};

const POPULAR_SEARCHES = [
  "CPF",
  "Passive income",
  "Freedom Number",
  "SRS",
  "Insurance",
  "Property loan",
];

type SortMode = "topic" | "newest" | "quick";

export default function ArticlesIndex({ articles }: { articles: ArticleMeta[] }) {
  const [query, setQuery] = useState("");
  const [pillar, setPillar] = useState<PillarSlug | "all">("all");
  const [sort, setSort] = useState<SortMode>("topic");
  const resultsRef = useRef<HTMLDivElement>(null);

  const countFor = (slug: PillarSlug) =>
    articles.filter((a) => a.pillar === slug).length;

  const filtered = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const list = articles.filter((article) => {
      if (pillar !== "all" && article.pillar !== pillar) return false;
      if (words.length === 0) return true;
      const haystack =
        `${article.title} ${article.description} ${article.cardTitle} ${article.cardDescription} ${article.thumbnailHook} ${article.pillar.replaceAll("-", " ")} ${article.tags.join(" ")}`.toLowerCase();
      return words.every((word) => haystack.includes(word));
    });
    if (sort === "newest") {
      return [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    }
    if (sort === "quick") {
      return [...list].sort(
        (a, b) => a.readingTimeMinutes - b.readingTimeMinutes,
      );
    }
    return list;
  }, [articles, query, pillar, sort]);

  const isFiltering = query.trim() !== "" || pillar !== "all";
  const showGrouped = !isFiltering && sort === "topic";

  const resetFilters = () => {
    setQuery("");
    setPillar("all");
    setSort("topic");
  };

  const scrollToResults = () => {
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const pickPillar = (slug: PillarSlug | "all") => {
    setPillar(slug);
    scrollToResults();
  };

  const chip = (active: boolean) =>
    `inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2 ${
      active
        ? "border-navy bg-navy text-ivory"
        : "border-sage bg-white text-navy hover:border-emerald-dark"
    }`;

  const grid = (list: ArticleMeta[]) => (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((article) => (
        <ArticleCard key={article.slug} article={article} variant="compact" />
      ))}
    </div>
  );

  return (
    <div>
      {/* 1 — Goal tiles: pick a topic by what you want to do. */}
      <div
        className="grid grid-cols-2 gap-3 lg:grid-cols-3"
        role="group"
        aria-label="Browse articles by topic"
      >
        {PILLARS.map((p) => {
          const active = pillar === p.slug;
          return (
            <button
              key={p.slug}
              type="button"
              onClick={() => pickPillar(active ? "all" : p.slug)}
              aria-pressed={active}
              className={`rounded-panel border p-4 text-left shadow-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2 ${
                active
                  ? "border-navy bg-navy text-ivory"
                  : "border-sage bg-white text-navy hover:border-emerald-dark"
              }`}
            >
              <span
                className={`text-xs font-extrabold ${active ? "text-gold" : "text-gold-dark"}`}
              >
                {p.number} · {countFor(p.slug)} articles
              </span>
              <span className="mt-1 block font-display text-base font-extrabold leading-tight sm:text-lg">
                {p.title}
              </span>
              <span
                className={`mt-1 block text-[13px] leading-snug ${active ? "text-ivory/85" : "text-slate"}`}
              >
                {GOAL_LINES[p.slug]}
              </span>
            </button>
          );
        })}
      </div>

      {/* 2 + 3 — Sticky search and topic chips, always in reach. */}
      <div className="sticky top-[72px] z-30 -mx-4 mt-6 border-b border-sage/70 bg-ivory/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
        <div className="relative">
          <label htmlFor="article-search" className="sr-only">
            Search articles
          </label>
          <input
            id="article-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search CPF, passive income, SRS…"
            className="min-h-11 w-full rounded-full border border-sage bg-white px-4 py-2 pr-12 text-base text-navy placeholder:text-slate/75 focus:border-emerald-dark focus:outline-none focus:ring-2 focus:ring-emerald/30"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full text-lg font-bold text-slate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald"
            >
              ×
            </button>
          )}
        </div>

        <div
          className="mt-2 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Filter by topic"
        >
          <button
            type="button"
            onClick={() => setPillar("all")}
            className={chip(pillar === "all")}
            aria-pressed={pillar === "all"}
          >
            All {articles.length}
          </button>
          {PILLARS.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setPillar(pillar === p.slug ? "all" : p.slug)}
              className={chip(pillar === p.slug)}
              aria-pressed={pillar === p.slug}
            >
              {p.title}
              <span className="text-xs font-bold opacity-70">
                {countFor(p.slug)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Popular searches + sort + result count. */}
      <div ref={resultsRef} className="scroll-mt-44">
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-slate">Popular:</span>
          {POPULAR_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(query === term ? "" : term)}
              aria-pressed={query === term}
              className={chip(query === term)}
            >
              {term}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="text-sm font-semibold text-slate" aria-live="polite">
            Showing {filtered.length} of {articles.length} articles
          </p>
          <label className="ml-auto flex items-center gap-2 text-sm font-semibold text-slate">
            Sort
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortMode)}
              className="min-h-11 rounded-full border border-sage bg-white px-3 py-2 text-base font-semibold text-navy focus:border-emerald-dark focus:outline-none focus:ring-2 focus:ring-emerald/30"
            >
              <option value="topic">By topic</option>
              <option value="newest">Newest first</option>
              <option value="quick">Quick reads first</option>
            </select>
          </label>
        </div>

        {isFiltering && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {pillar !== "all" && (
              <button
                type="button"
                onClick={() => setPillar("all")}
                className={chip(true)}
                aria-label={`Remove topic filter ${PILLARS.find((p) => p.slug === pillar)?.title}`}
              >
                {PILLARS.find((p) => p.slug === pillar)?.title} ×
              </button>
            )}
            {query.trim() && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className={chip(true)}
                aria-label={`Remove search ${query.trim()}`}
              >
                “{query.trim()}” ×
              </button>
            )}
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-11 items-center text-sm font-bold text-emerald-dark underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-panel border border-sage bg-white p-6 text-center shadow-card sm:p-10">
          <p className="font-display text-xl font-bold text-navy">
            No articles match that.
          </p>
          <p className="mt-2 text-sm text-slate">
            Try a shorter search, or start with a popular topic.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {POPULAR_SEARCHES.slice(0, 3).map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setPillar("all");
                  setQuery(term);
                }}
                className={chip(false)}
              >
                {term}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className={buttonClasses({ variant: "navy", size: "md", className: "mt-5 min-h-11" })}
          >
            Show all {articles.length} articles
          </button>
        </div>
      ) : showGrouped ? (
        PILLARS.map((p) => {
          const list = articles.filter((a) => a.pillar === p.slug);
          if (list.length === 0) return null;
          return (
            <section
              key={p.slug}
              aria-labelledby={`pillar-${p.slug}`}
              className="mt-10 scroll-mt-44 first:mt-6"
            >
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span
                  aria-hidden="true"
                  className="font-display text-sm font-extrabold text-gold-dark"
                >
                  {p.number}
                </span>
                <h3
                  id={`pillar-${p.slug}`}
                  className="font-display text-xl font-extrabold text-navy sm:text-2xl"
                >
                  {p.title}
                </h3>
                <span className="text-[13px] font-semibold text-slate">
                  {list.length} {list.length === 1 ? "article" : "articles"}
                </span>
                <a
                  href={p.href}
                  className="ml-auto inline-flex min-h-11 items-center text-sm font-bold text-emerald-dark underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
                >
                  Topic page →
                </a>
              </div>
              <p className="mt-1 text-sm text-slate">{p.description}</p>
              <div className="mt-4">{grid(list)}</div>
            </section>
          );
        })
      ) : (
        <div className="mt-4">{grid(filtered)}</div>
      )}
    </div>
  );
}
