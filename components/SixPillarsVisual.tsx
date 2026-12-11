import Link from "next/link";
import { PILLARS } from "@/content/site";

/**
 * Visual 3 — "Six MyMoneyDecoder Pillars".
 * A compact version of the homepage pillars grid, using the same
 * pillar data and descriptions (content/site.ts), for use inside an
 * article. Numbers stand in for iconography — the site's pillar
 * cards use the gold numerals as their visual mark.
 */
export default function SixPillarsVisual() {
  return (
    <figure
      aria-label="The six MyMoneyDecoder pillars"
      className="my-8 overflow-hidden rounded-card border border-sage bg-white"
    >
      <figcaption className="border-b border-sage bg-ivory px-6 py-4 font-display text-lg font-extrabold text-navy">
        Six pillars. One framework for wealth and freedom.
      </figcaption>
      <div className="grid gap-4 p-6 sm:grid-cols-2">
        {PILLARS.map((pillar) => (
          <div
            key={pillar.slug}
            className="rounded-xl border border-sage bg-ivory p-5"
          >
            <p className="font-display text-xl font-extrabold text-gold-dark">
              {pillar.number}
            </p>
            <p className="mt-2 font-display font-bold leading-snug text-navy">
              <Link
                href={pillar.href}
                className="hover:text-emerald-dark"
              >
                {pillar.title}
              </Link>
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate">
              {pillar.description}
            </p>
          </div>
        ))}
      </div>
    </figure>
  );
}
