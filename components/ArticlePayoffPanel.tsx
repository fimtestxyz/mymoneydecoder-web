import type { ArticleMeta } from "@/lib/mdx";

/**
 * ArticlePayoffPanel — first-viewport tension -> payoff panel on
 * every article (retention standard). Copy and 1-2 anchors come
 * from `payoff` frontmatter; premium navy/ivory/gold/emerald.
 * The thumbnail graphic carries the same hook on cards/OG, so it
 * is not repeated as a hero image above this panel.
 */
export default function ArticlePayoffPanel({
  article,
}: {
  article: ArticleMeta;
}) {
  const { headline, detail, ctas } = article.payoff;
  return (
    <div className="mt-8 rounded-3xl bg-navy p-6 text-ivory sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
        The payoff, in one line
      </p>
      <p className="mt-3 font-display text-2xl font-extrabold leading-snug sm:text-3xl">
        {headline}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-ivory/80">{detail}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        {ctas.map((cta, index) => (
          <a
            key={cta.href + cta.label}
            href={cta.href}
            className={
              index === 0
                ? "inline-flex min-h-11 items-center rounded-full bg-emerald px-5 py-2.5 font-display text-sm font-bold text-ivory transition-colors hover:bg-emerald/85"
                : "inline-flex min-h-11 items-center rounded-full border border-ivory/40 px-5 py-2.5 font-display text-sm font-bold text-ivory transition-colors hover:border-gold hover:text-gold"
            }
          >
            {cta.label}
          </a>
        ))}
      </div>
    </div>
  );
}
