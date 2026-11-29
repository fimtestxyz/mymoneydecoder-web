"use client";

import { useMemo, useState } from "react";
import ArticleCard from "@/components/ArticleCard";
import { PILLARS, type PillarSlug } from "@/content/site";
import type { ArticleMeta } from "@/lib/mdx";

/**
 * Articles index with search and labelling (pillar + tag filters).
 * Client-side only — the list is small, so filtering runs in the browser
 * with no extra requests.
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
      const haystack = `${article.title} ${article.description} ${article.tags.join(" ")}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [articles, query, pillar, tag]);

  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
      active
        ? "border-emerald bg-emerald text-ivory"
        : "border-sage bg-white text-navy hover:border-emerald"
    }`;

  return (
    <div>
      <label htmlFor="article-search" className="sr-only">
        Search articles
      </label>
      <input
        id="article-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search articles…"
        className="w-full max-w-md rounded-lg border border-sage bg-white px-4 py-2 text-navy placeholder:text-slate/60 focus:border-emerald focus:outline-none"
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
              className="rounded-full px-3 py-1 text-sm font-semibold text-emerald hover:underline"
            >
              {tagsExpanded ? "Fewer topics" : "More topics"}
            </button>
          )}
        </div>
      )}

      <p className="mt-8 text-sm text-slate" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "article" : "articles"}
        {query || pillar !== "all" || tag !== "all" ? " matching your filters" : ""}
      </p>

      {filtered.length > 0 ? (
        <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-sage bg-white p-6 text-slate">
          No articles match. Try a different search, or clear the filters.
        </p>
      )}
    </div>
  );
}
