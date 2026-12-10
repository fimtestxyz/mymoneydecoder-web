import Link from "next/link";
import { PILLARS, SITE_URL } from "@/content/site";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Our Wealth Framework: Six Pillars",
  description:
    "Six pillars, one framework for wealth and freedom: Wealth Foundations, Wealth Building, FIRE & Freedom, Wealth Optimisation, Wealth Preservation, Life & Money.",
  path: "/pillars",
});

export default function PillarsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              { name: "Pillars", url: `${SITE_URL}/pillars` },
            ]),
          ),
        }}
      />

      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
          The Framework
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
          Six pillars. One framework for wealth and freedom.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-slate">
          Wealth is more than accumulating money. It&apos;s about designing
          the life you want — and every pillar is a step toward it.
        </p>
      </header>

      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {PILLARS.map((pillar) => (
          <article
            key={pillar.slug}
            className="flex flex-col rounded-xl border border-sage bg-white p-6"
          >
            <p className="font-display text-sm font-bold text-gold">
              Pillar {pillar.number}
            </p>
            <h2 className="mt-3 font-display text-xl font-bold text-navy">
              <Link href={pillar.href} className="hover:text-emerald">
                {pillar.title}
              </Link>
            </h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate">
              {pillar.description}
            </p>
            <Link
              href={pillar.href}
              className="mt-4 text-sm font-semibold text-emerald hover:text-navy"
              aria-label={`Read ${pillar.title}`}
            >
              Explore →
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
