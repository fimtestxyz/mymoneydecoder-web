import type { ArticleTakeawayVisual } from "@/lib/mdx";

/**
 * Visual key takeaways — the standard summary at the top of every
 * published article: a short headline, exactly four compact tiles
 * (scannable value + brief label) and a navy footer takeaway.
 * Server-rendered so the text is crawlable and no JavaScript ships
 * for it. Data comes from `takeawayVisual` frontmatter (validated
 * in lib/mdx.ts).
 */
export default function ArticleKeyTakeawaysVisual({
  visual,
}: {
  visual: ArticleTakeawayVisual;
}) {
  const highlight = visual.footerHighlight;
  const highlightIndex = highlight ? visual.footer.indexOf(highlight) : -1;

  return (
    <section
      className="mt-10 overflow-hidden rounded-panel border border-sage bg-white shadow-card"
      aria-labelledby="key-takeaways"
    >
      <div className="flex flex-wrap items-end justify-between gap-2 bg-ivory px-5 py-5 sm:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
            Key takeaways
          </p>
          <h2
            id="key-takeaways"
            className="mt-1 font-display text-2xl font-extrabold leading-tight text-navy"
          >
            {visual.title}
          </h2>
        </div>
        {visual.accent && (
          <p className="font-display text-sm font-bold text-emerald-dark">
            {visual.accent}
          </p>
        )}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4">
        {visual.items.map((item, index) => (
          <section
            key={`${item.value}-${index}`}
            className={`min-w-0 px-3 py-5 sm:px-6 ${
              index % 2 === 1 ? "bg-sage/35" : "bg-white"
            } ${index >= 2 ? "border-t border-sage lg:border-t-0" : ""}`}
            aria-label={`${item.value}: ${item.label}`}
          >
            <p className="font-display text-base font-extrabold leading-tight text-navy tabular-nums min-[400px]:text-lg sm:text-xl">
              {item.value}
            </p>
            <p className="mt-2 text-sm leading-snug text-slate">
              {item.label}
            </p>
          </section>
        ))}
      </div>
      <p className="bg-navy px-5 py-4 text-center font-display font-bold leading-relaxed text-ivory sm:px-8">
        {highlight && highlightIndex >= 0 ? (
          <>
            {visual.footer.slice(0, highlightIndex)}
            <span className="text-gold">{highlight}</span>
            {visual.footer.slice(highlightIndex + highlight.length)}
          </>
        ) : (
          visual.footer
        )}
      </p>
    </section>
  );
}
