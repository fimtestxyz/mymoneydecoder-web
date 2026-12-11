import Link from "next/link";
import { PILLARS, SITE_URL } from "@/content/site";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { interactiveCardClasses } from "@/components/Card";
import { PageHeader } from "@/components/PageHeader";

export const metadata = pageMetadata({
  title: "Our Wealth Framework: Six Pillars",
  description:
    "Six pillars, one framework for wealth and freedom: Wealth Foundations, Wealth Building, FIRE & Freedom, Wealth Optimisation, Wealth Preservation, Life & Money.",
  path: "/pillars",
});

export default function PillarsPage() {
  return (
    <div className="mx-auto max-w-container-standard px-4 py-section sm:px-6">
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

      <PageHeader
        variant="standard"
        className="max-w-container-reading"
        eyebrow="The Framework"
        title="Six pillars. One framework for wealth and freedom."
        lede="Wealth is more than accumulating money. It&apos;s about designing
          the life you want — and every pillar is a step toward it."
      />

      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {PILLARS.map((pillar) => (
          <article
            key={pillar.slug}
            className={`flex flex-col p-6 ${interactiveCardClasses}`}
          >
            <p className="font-display text-sm font-bold text-gold-dark">
              Pillar {pillar.number}
            </p>
            <h2 className="mt-3 font-display text-xl font-bold text-navy">
              <Link href={pillar.href} className="hover:text-emerald-dark">
                {pillar.title}
              </Link>
            </h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate">
              {pillar.description}
            </p>
            <Link
              href={pillar.href}
              className="mt-4 text-sm font-semibold text-emerald-dark hover:text-navy"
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
