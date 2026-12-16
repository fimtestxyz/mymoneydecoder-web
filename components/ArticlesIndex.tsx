"use client";

import { useMemo, useState } from "react";
import ArticleCard from "@/components/ArticleCard";
import { PILLARS, type PillarSlug } from "@/content/site";
import type { ArticleMeta } from "@/lib/mdx";
import { buttonClasses } from "@/lib/button-classes";

/**
 * Articles library: sticky search + topic chips, then articles
 * grouped by pillar (numbered sections) so readers can scan by
 * topic. Searching or filtering switches to one flat grid.
 * Client-side only — the list is small. All article links are in
 * the initial DOM (unfiltered render), so nothing is hidden
 * behind JS-only filtering for crawlers.
 *
 * The chip bar is sticky under the 72px site header. It contains
 * no fixed-position descendants (PR #83 lesson: backdrop-blur +
 * fixed children traps overlays), and the old mobile filter
 * sheet / floating pill are gone, so no fixed layer can cover
 * the consent banner or footer (PR #84 family).
 */
export default function ArticlesIndex({ articles }: { articles: ArticleMeta[] }) {
  const [query, setQuery] = useState("");
  const [pillar, setPillar] = useState<PillarSlug | "all">("all");
  const [tag, setTag] = useState<string>("all");
  const [tagsExpanded, setTagsExpanded] = useState(false);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    articles.forEach((article) => article.tags.forEach((t) => tags.add(t)));
    return [...tags].sort();
  }, [articles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((article) => {
      if (pillar !== "all" && article.pillar !== pillar) return false;
      if (tag !== "all" && !article.tags.includes(tag)) return false;
      if (!q) return true;
      const haystack =
        `${article.title} ${article.description} ${article.cardTitle} ${article.cardDescription} ${article.thumbnailHook} ${article.pillar.replaceAll("-", " ")} ${article.tags.join(" ")}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [articles, query, pillar, tag]);

  const activeCount =
    (query.trim() ? 1 : 0) + (pillar !== "all" ? 1 : 0) + (tag !== "all" ? 1 : 0);
  const isFiltering = activeCount > 0;

  const resetFilters = () => {
    setQuery("");
    setPillar("all");
    setTag("all");
  };

  const chip = (active: boolean) =>
    `inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2 ${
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
      {/* Sticky navigation: search + topic chips, always in reach. */}
      <div className="sticky top-[72px] z-30 -mx-4 border-b border-sage/70 bg-ivory/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-2">
          <label htmlFor="article-search" className="sr-only">
            Search articles
          </label>
          <input
            id="article-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search…"
            className="min-h-11 w-36 shrink-0 rounded-full border border-sage bg-white px-4 py-2 text-base text-navy placeholder:text-slate/75 focus:border-emerald-dark focus:outline-none focus:ring-2 focus:ring-emerald/30 sm:w-56"
          />
          <div
            className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label="Filter by topic"
          >
            <button
              type="button"
              onClick={() => setPillar("all")}
              className={chip(pillar === "all")}
              aria-pressed={pillar === "all"}
            >
              All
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
              </button>
            ))}
            <button
              type="button"
              onClick={() => setTagsExpanded((expanded) => !expanded)}
              aria-expanded={tagsExpanded}
              className={chip(tagsExpanded || tag !== "all")}
            >
              Topics {tagsExpanded ? "▴" : "▾"}
            </button>
          </div>
        </div>

        {tagsExpanded && allTags.length > 0 && (
          <div
            className="mt-2 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter by label"
          >
            <button
              type="button"
              onClick={() => setTag("all")}
              className={chip(tag === "all")}
              aria-pressed={tag === "all"}
            >
              All labels
            </button>
            {allTags.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTag(tag === t ? "all" : t)}
                className={chip(tag === t)}
                aria-pressed={tag === t}
              >
                {t}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
        <p className="text-sm font-semibold text-slate" aria-live="polite">
          {filtered.length} of {articles.length} articles
          {isFiltering ? " match" : ""}
        </p>
        {isFiltering && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-11 items-center text-sm font-bold text-emerald-dark underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
          >
            Clear
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-panel border border-sage bg-white p-6 text-center shadow-card sm:p-10">
          <p className="font-display text-xl font-bold text-navy">
            Nothing matches that.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className={buttonClasses({ variant: "navy", size: "md", className: "mt-5 min-h-11" })}
          >
            Show all {articles.length} articles
          </button>
        </div>
      ) : isFiltering ? (
        <div className="mt-4">{grid(filtered)}</div>
      ) : (
        PILLARS.map((p, index) => {
          const list = articles.filter((a) => a.pillar === p.slug);
          if (list.length === 0) return null;
          return (
            <section
              key={p.slug}
              aria-labelledby={`pillar-${p.slug}`}
              className="mt-10 scroll-mt-36 first:mt-4"
            >
              <div className="flex items-baseline gap-3">
                <span
                  aria-hidden="true"
                  className="font-display text-sm font-extrabold text-gold-dark"
                >
                  {String(index + 1).padStart(2, "0")}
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
              </div>
              <div className="mt-4">{grid(list)}</div>
            </section>
          );
        })
      )}
    </div>
  );
}
