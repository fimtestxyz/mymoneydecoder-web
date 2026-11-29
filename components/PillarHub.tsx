import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import ReadingProgress from "@/components/ReadingProgress";
import Reveal from "@/components/Reveal";
import type { Pillar, PillarSlug } from "@/content/site";
import { PILLAR_FAQS, PILLAR_INTROS, SITE_URL } from "@/content/site";
import { getArticlesByPillar } from "@/lib/mdx";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo";

export default function PillarHub({ pillar }: { pillar: Pillar }) {
  const intro = PILLAR_INTROS[pillar.slug as PillarSlug];
  const faqs = PILLAR_FAQS[pillar.slug as PillarSlug];
  const articles = getArticlesByPillar(pillar.slug as PillarSlug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageJsonLd(faqs)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              { name: pillar.title, url: `${SITE_URL}${pillar.href}` },
            ]),
          ),
        }}
      />

      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
          Pillar {pillar.number}
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
          {intro.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-slate">{intro.intro}</p>
      </header>

      {articles.length > 0 ? (
        <Reveal className="mt-12">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        </Reveal>
      ) : (
        <p className="mt-12 rounded-xl border border-sage bg-white p-6 text-slate">
          Articles in this pillar are on the way. In the meantime, browse the
          full list in{" "}
          <Link
            href="/articles"
            className="content-link font-medium"
          >
            Resources
          </Link>
          .
        </p>
      )}

      <section aria-labelledby="faq-heading" className="mt-16 max-w-3xl">
        <Reveal variant="wipe">
          <h2
            id="faq-heading"
            className="font-display text-2xl font-extrabold text-navy"
          >
            Frequently asked questions
          </h2>
        </Reveal>
        <Reveal delay={80}>
          <dl className="mt-6 space-y-6">
          {faqs.map((faq) => (
            <div key={faq.question}>
              <dt className="font-display text-lg font-bold text-navy">
                {faq.question}
              </dt>
              <dd className="mt-1 leading-relaxed text-slate">{faq.answer}</dd>
            </div>
          ))}
          </dl>
        </Reveal>
      </section>
    </div>
  );
}
