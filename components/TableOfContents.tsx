"use client";

import { useEffect, useState } from "react";

export type TocEntry = { id: string; text: string };

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Collects the article body's H2s (inside .mdx-content only, so the
 * "Key takeaways" box and the "Keep reading" heading are excluded),
 * assigns each a stable id, and returns the list. MDX does not add
 * ids itself, so this runs once on mount in the browser.
 */
function useHeadings(): TocEntry[] {
  const [entries, setEntries] = useState<TocEntry[]>([]);

  useEffect(() => {
    const headings = Array.from(
      document.querySelectorAll(".mdx-content h2"),
    ) as HTMLElement[];
    const seen = new Set<string>();
    const collected: TocEntry[] = [];
    for (const heading of headings) {
      const text = (heading.textContent ?? "").trim();
      if (!text) continue;
      let id = heading.id || slugify(text);
      let n = 2;
      while (seen.has(id)) id = `${slugify(text)}-${n++}`;
      seen.add(id);
      heading.id = id;
      collected.push({ id, text });
    }
    setEntries(collected);
  }, []);

  return entries;
}

function TocList({ entries }: { entries: TocEntry[] }) {
  if (entries.length === 0) return null;
  return (
    <ol className="mt-3 space-y-2 text-sm leading-snug">
      {entries.map((entry, index) => (
        <li key={entry.id} className="flex gap-2.5">
          <span className="font-display font-bold text-gold">
            {String(index + 1).padStart(2, "0")}
          </span>
          <a
            href={`#${entry.id}`}
            className="text-slate hover:text-emerald"
          >
            {entry.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/**
 * Table of contents, two render modes from one heading scan:
 *
 * - "sidebar": desktop only (hidden below lg). Sticky in the page
 *   aside next to the article; always expanded.
 * - "inline": mobile only (hidden at lg and up). A <details>
 *   disclosure above the article body, closed by default.
 *
 * Both instances run the same scan; assigning an id twice is a
 * no-op, so rendering both is safe.
 */
export default function TableOfContents({
  variant,
}: {
  variant: "sidebar" | "inline";
}) {
  const entries = useHeadings();

  if (entries.length === 0) return null;

  if (variant === "sidebar") {
    return (
      <nav
        aria-label="In this article"
        className="hidden lg:block"
      >
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald">
          In this article
        </p>
        <TocList entries={entries} />
      </nav>
    );
  }

  return (
    <details className="group mt-8 rounded-xl border border-sage bg-white px-5 py-4 lg:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between font-display text-base font-bold text-navy">
        In this article
        <span
          aria-hidden="true"
          className="text-emerald transition-transform group-open:rotate-180"
        >
          ↓
        </span>
      </summary>
      <TocList entries={entries} />
    </details>
  );
}
