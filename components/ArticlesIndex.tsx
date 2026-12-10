"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ArticleCard from "@/components/ArticleCard";
import { PILLARS, type PillarSlug } from "@/content/site";
import type { ArticleMeta } from "@/lib/mdx";

/**
 * Articles index with search and labelling (pillar + tag filters).
 * Client-side only — the list is small, so filtering runs in the browser
 * with no extra requests.
 *
 * On mobile the search + filters live behind one styled button that opens
 * a slide-up sheet (bottom sheet) with a Reset button; on md+ the
 * controls stay inline as before.
 */
export default function ArticlesIndex({ articles }: { articles: ArticleMeta[] }) {
  const [query, setQuery] = useState("");
  const [pillar, setPillar] = useState<PillarSlug | "all">("all");
  const [tag, setTag] = useState<string>("all");
  const [tagsExpanded, setTagsExpanded] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    articles.forEach((article) => article.tags.forEach((t) => tags.add(t)));
    return [...tags].sort();
  }, [articles]);

  // Too many label chips crowd the index — show the first few, with a
  // "More topics" / "Fewer topics" toggle for the rest. "All labels" is
  // always visible and is not counted in the six.
  const COLLAPSED_TAG_COUNT = 6;
  const visibleTags = tagsExpanded
    ? allTags
    : allTags.slice(0, COLLAPSED_TAG_COUNT);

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

  const resetFilters = () => {
    setQuery("");
    setPillar("all");
    setTag("all");
  };

  const closeSheet = () => setSheetOpen(false);

  // Lock body scroll while the sheet is open; focus the search input.
  useEffect(() => {
    if (!sheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    searchRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      triggerRef.current?.focus();
    };
  }, [sheetOpen]);

  // Escape closes the sheet.
  useEffect(() => {
    if (!sheetOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeSheet();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [sheetOpen]);

  const chip = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2 ${
      active
        ? "border-emerald bg-emerald text-ivory"
        : "border-sage bg-white text-navy hover:border-emerald"
    }`;

  const filterControls = (searchId: string) => (
    <>
      <label htmlFor={searchId} className="sr-only">
        Search articles
      </label>
      <input
        id={searchId}
        ref={searchId === "article-search-sheet" ? searchRef : undefined}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by question or topic…"
        className="min-h-11 w-full rounded-xl border border-sage bg-white px-4 py-2.5 text-base text-navy placeholder:text-slate/70 focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/30"
      />

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by pillar">
        <button type="button" onClick={() => setPillar("all")} className={chip(pillar === "all")} aria-pressed={pillar === "all"}>
          All pillars
        </button>
        {PILLARS.map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => setPillar(p.slug)}
            className={chip(pillar === p.slug)}
            aria-pressed={pillar === p.slug}
          >
            {p.title}
          </button>
        ))}
      </div>

      {allTags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter by label">
          <button type="button" onClick={() => setTag("all")} className={chip(tag === "all")} aria-pressed={tag === "all"}>
            All labels
          </button>
          {visibleTags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTag(t)}
              className={chip(tag === t)}
              aria-pressed={tag === t}
            >
              {t}
            </button>
          ))}
          {allTags.length > COLLAPSED_TAG_COUNT && (
            <button
              type="button"
              onClick={() => setTagsExpanded((expanded) => !expanded)}
              aria-expanded={tagsExpanded}
              className="inline-flex min-h-11 items-center rounded-full px-3 py-2 text-sm font-semibold text-emerald hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
            >
              {tagsExpanded ? "Fewer topics" : "More topics"}
            </button>
          )}
        </div>
      )}
    </>
  );

  return (
    // Bottom padding on mobile so the floating button never covers the
    // last article card.
    <div className="pb-24 md:pb-0">
      {/* Desktop: inline controls, unchanged. */}
      <div className="hidden rounded-3xl border border-sage bg-white p-5 shadow-sm md:block">
        {filterControls("article-search")}
      </div>

      {/* Mobile: floating button that opens the slide-up sheet. It stays
          pinned to the bottom of the viewport while scrolling, and hides
          while the sheet is open (the sheet's backdrop covers it). */}
      <div
        className={`pointer-events-none fixed inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 justify-center md:hidden ${
          sheetOpen ? "hidden" : "flex"
        }`}
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setSheetOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={sheetOpen}
          className="pointer-events-auto flex items-center gap-2.5 rounded-full bg-navy px-5 py-3 font-semibold text-ivory shadow-xl transition-colors hover:bg-emerald active:bg-emerald"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <path d="M4 5h16" />
            <path d="M7 12h10" />
            <path d="M10 19h4" />
          </svg>
          Search &amp; filter
          {activeCount > 0 && (
            <span className="rounded-full bg-emerald px-2 py-0.5 text-[13px] font-bold text-ivory">
              {activeCount} active
            </span>
          )}
        </button>
      </div>

      {/* Mobile slide-up sheet. */}
      {sheetOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Search and filter articles">
          <button
            type="button"
            aria-label="Close search and filter"
            onClick={closeSheet}
            className="sheet-backdrop absolute inset-0 bg-navy/50"
          />
          <div className="sheet-up absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-ivory px-5 pb-6 pt-3 shadow-2xl">
            <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-sage" />
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-navy">Search &amp; filter</h2>
              <button
                type="button"
                onClick={closeSheet}
                aria-label="Close"
                className="flex h-11 w-11 items-center justify-center rounded-full text-2xl leading-none text-slate hover:bg-sage/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald"
              >
                ×
              </button>
            </div>

            <div className="mt-4">{filterControls("article-search-sheet")}</div>

            <div className="mt-6 flex gap-3 border-t border-sage pt-4">
              <button
                type="button"
                onClick={resetFilters}
                disabled={activeCount === 0}
                className="flex-1 rounded-xl border border-sage bg-white px-4 py-3 font-medium text-navy transition-colors hover:border-emerald disabled:cursor-not-allowed disabled:opacity-40"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={closeSheet}
                className="flex-1 rounded-xl bg-emerald px-4 py-3 font-bold text-ivory transition-colors hover:bg-navy"
              >
                Show {filtered.length} {filtered.length === 1 ? "article" : "articles"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1">
        <p className="text-sm font-semibold text-slate" aria-live="polite">
          Showing {filtered.length} of {articles.length}{" "}
          {articles.length === 1 ? "article" : "articles"}
          {activeCount > 0 ? " matching your filters" : ""}
        </p>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-11 items-center text-sm font-bold text-emerald underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
          >
            Clear search &amp; filters
          </button>
        )}
      </div>

      {filtered.length > 0 ? (
        <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-3xl border border-sage bg-white p-6 text-center shadow-sm sm:p-10">
          <p className="font-display text-xl font-bold text-navy">
            No articles match that combination.
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate">
            Try a shorter search, or clear everything and browse the full
            library.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex min-h-11 items-center rounded-full bg-navy px-6 py-3 font-bold text-ivory transition-colors hover:bg-emerald focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
          >
            Clear search &amp; filters
          </button>
        </div>
      )}
    </div>
  );
}
