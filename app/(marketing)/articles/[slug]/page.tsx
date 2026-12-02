import { notFound } from "next/navigation";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import BarChart from "@/components/BarChart";
import BuffettClosing from "@/components/BuffettClosing";
import Disclaimer from "@/components/Disclaimer";
import ArticleHeroImage from "@/components/ArticleHeroImage";
import ArticleShareButton from "@/components/ArticleShareButton";
import ArticleAnalytics from "@/components/ArticleAnalytics";
import ShareButtons from "@/components/ShareButtons";
import ArticleCard from "@/components/ArticleCard";
import Newsletter from "@/components/Newsletter";
import ReadingProgress from "@/components/ReadingProgress";
import Reveal, { RevealGroup } from "@/components/Reveal";
import SrsCalculator from "@/components/SrsCalculator";
import SrsCallout from "@/components/SrsCallout";
import SrsClosing from "@/components/SrsClosing";
import SrsDecisionFlow from "@/components/SrsDecisionFlow";
import SrsDecisionTree from "@/components/SrsDecisionTree";
import SrsFramework from "@/components/SrsFramework";
import SrsJourneyInfographic from "@/components/SrsJourneyInfographic";
import SrsPersonas from "@/components/SrsPersonas";
import SrsTradeoff from "@/components/SrsTradeoff";
import { PILLARS, SITE_URL } from "@/content/site";
import { getAllArticles, getArticleBySlug, related } from "@/lib/mdx";
import {
  articleJsonLd,
  articleMetadata,
  breadcrumbJsonLd,
  faqPageJsonLd,
} from "@/lib/seo";

export async function generateStaticParams() {
  return getAllArticles().map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return {};
  return articleMetadata(article);
}

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00+08:00`).toLocaleDateString("en-SG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Singapore",
  });
}

const mdxComponents = {
  BarChart,
  BuffettClosing,
  SrsCalculator,
  SrsCallout,
  SrsClosing,
  SrsDecisionFlow,
  SrsDecisionTree,
  SrsFramework,
  SrsJourneyInfographic,
  SrsPersonas,
  SrsTradeoff,
  a: ({ href, children }: { href?: string; children?: React.ReactNode }) => {
    const isExternal = href?.startsWith("http");
    return (
      <a
        href={href}
        {...(isExternal
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
      >
        {children}
      </a>
    );
  },
  table: ({ children }: { children?: React.ReactNode }) => (
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
};

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const relatedArticles = related(slug, 2);
  const pillarTitle =
    PILLARS.find((p) => p.slug === article.pillar)?.title ??
    article.pillar.replaceAll("-", " ");

  return (
    <>
    <ReadingProgress />
    <ArticleAnalytics slug={article.slug} title={article.title} />
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd(article)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              { name: pillarTitle, url: `${SITE_URL}/${article.pillar}` },
              {
                name: article.title,
                url: `${SITE_URL}/articles/${article.slug}`,
              },
            ]),
          ),
        }}
      />
      {article.faqs && article.faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqPageJsonLd(article.faqs)),
          }}
        />
      )}

      <header>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
          <Link
            href={`/${article.pillar}`}
            className="hover:text-navy"
          >
            {article.pillar.replaceAll("-", " ")}
          </Link>
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
          {article.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-slate">
          {article.description}
        </p>
        <p className="mt-5 text-sm text-slate/70">
          By Yumi · Published{" "}
          <time dateTime={article.publishedAt}>
            {formatDate(article.publishedAt)}
          </time>
          {" · Updated "}
          <time dateTime={article.updatedAt}>
            {formatDate(article.updatedAt)}
          </time>
          {article.lastReviewed && (
            <>
              {" · Last reviewed "}
              <time dateTime={article.lastReviewed}>
                {formatDate(article.lastReviewed)}
              </time>
            </>
          )}
          {" · "}
          {article.readingTimeMinutes} min read
        </p>
      </header>

      {/* Share buttons (top) — from the page template, so every
          article gets LinkedIn / WhatsApp / Copy Link automatically;
          no per-article configuration. */}
      <div className="mt-6">
        <ShareButtons
          title={article.title}
          url={`${SITE_URL}/articles/${article.slug}`}
          articleSlug={article.slug}
          location="article-top"
        />
      </div>

      <div className="mt-8">
        <ArticleHeroImage article={article} />
      </div>

      {/* Article body — each top-level block fades and rises once as it
          enters the viewport (40ms stagger when several enter together);
          h2 titles wipe in left to right instead. Same reveal system as
          the rest of the site; MDX itself is untouched. */}
      {/* Key takeaways — only on longer articles that carry them in
          frontmatter; the bullets summarise the article's own content. */}
      {article.takeaways && article.takeaways.length > 0 && (
        <section
          aria-labelledby="key-takeaways"
          className="mt-10 rounded-2xl border border-sage bg-ivory px-6 py-6 sm:px-8"
        >
          <h2
            id="key-takeaways"
            className="font-display text-xl font-extrabold text-navy"
          >
            Key takeaways
          </h2>
          <ul className="mt-4 list-disc space-y-2.5 pl-5 leading-relaxed text-slate">
            {article.takeaways.map((takeaway) => (
              <li key={takeaway}>{takeaway}</li>
            ))}
          </ul>
        </section>
      )}

      <RevealGroup className="mdx-content mt-10">
        <MDXRemote
          source={article.content}
          options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
          components={mdxComponents}
        />
      </RevealGroup>

      <Disclaimer />

      {/* Share buttons (bottom) — same component as the top, after the
          article body and before the newsletter. */}
      <div className="mt-10">
        <ShareButtons
          title={article.title}
          url={`${SITE_URL}/articles/${article.slug}`}
          articleSlug={article.slug}
          location="article-bottom"
        />
      </div>

      {relatedArticles.length > 0 && (
        <section aria-labelledby="keep-reading" className="mt-14">
          <Reveal variant="wipe">
            <h2
              id="keep-reading"
              className="font-display text-2xl font-extrabold text-navy"
            >
              Keep reading
            </h2>
          </Reveal>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {relatedArticles.map((relatedArticle) => (
              <ArticleCard key={relatedArticle.slug} article={relatedArticle} />
            ))}
          </div>
        </section>
      )}
    </article>
    <ArticleShareButton
      title={article.title}
      url={`${SITE_URL}/articles/${article.slug}`}
      articleSlug={article.slug}
    />
    <Newsletter source="article" />
    </>
  );
}
