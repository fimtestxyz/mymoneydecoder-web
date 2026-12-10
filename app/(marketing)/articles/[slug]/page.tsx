import { notFound } from "next/navigation";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import BarChart from "@/components/BarChart";
import CashAllocationPlanner from "@/components/CashAllocationPlanner";
import CashRateComparison from "@/components/CashRateComparison";
import BuffettClosing from "@/components/BuffettClosing";
import Disclaimer from "@/components/Disclaimer";
import EditorialTransparency from "@/components/EditorialTransparency";
import ArticleHeroImage from "@/components/ArticleHeroImage";
import ArticleShareButton from "@/components/ArticleShareButton";
import ArticleAnalytics from "@/components/ArticleAnalytics";
import ArticleKeyTakeawaysVisual from "@/components/ArticleKeyTakeawaysVisual";
import ArticleCtas from "@/components/ArticleCtas";
import {
  ArticleDetail,
  ArticleScene,
  BlueprintPathwayCta,
  SgBars,
  SgCompare,
  SgLadder,
  ToolCta,
} from "@/components/article-standard/ArticleStandard";
import ArticleDiscussion from "@/components/ArticleDiscussion";
import ArticleFeedback from "@/components/ArticleFeedback";
import FreedomChecklistVisual from "@/components/FreedomChecklistVisual";
import SalaryVsIncomeVisual from "@/components/SalaryVsIncomeVisual";
import ShareButtons from "@/components/ShareButtons";
import SixPillarsVisual from "@/components/SixPillarsVisual";
import ArticleCard from "@/components/ArticleCard";
import ContinueReading from "@/components/ContinueReading";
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
import TableOfContents from "@/components/TableOfContents";
import {
  CpfLifeTimeline,
  FreedomGapVisual,
  HousingBalanceSheet,
  RetirementOpeningComparison,
  SingaporeBenchmarks,
  WealthFreedomConcepts,
} from "@/components/retirement-freedom-article/visuals";
import {
  BenchmarkScoreCta,
  FreedomBlueprintArticleCta,
  FreedomScoreArticleCta,
  HouseholdComparison,
  InflationExplorer,
  RetirementChecksAndActions,
} from "@/components/retirement-freedom-article/interactive";
import { PILLARS, SITE_URL } from "@/content/site";
import {
  getAllArticles,
  getArticleBySlug,
  related,
  relatedWithPriority,
} from "@/lib/mdx";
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
    month: "short",
    year: "numeric",
    timeZone: "Asia/Singapore",
  });
}

const mdxComponents = {
  ArticleCtas,
  ContinueReading,
  ArticleDetail,
  ArticleScene,
  BlueprintPathwayCta,
  SgBars,
  SgCompare,
  SgLadder,
  ToolCta,
  BenchmarkScoreCta,
  CpfLifeTimeline,
  FreedomBlueprintArticleCta,
  FreedomGapVisual,
  FreedomScoreArticleCta,
  HouseholdComparison,
  HousingBalanceSheet,
  InflationExplorer,
  RetirementChecksAndActions,
  RetirementOpeningComparison,
  SingaporeBenchmarks,
  WealthFreedomConcepts,
  BarChart,
  CashAllocationPlanner,
  CashRateComparison,
  BuffettClosing,
  FreedomChecklistVisual,
  SalaryVsIncomeVisual,
  SixPillarsVisual,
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

  // Related articles: an explicit frontmatter priority list shows
  // three (named articles first, only ones that exist); otherwise
  // the standard same-pillar-first two.
  const relatedArticles =
    article.relatedSlugs && article.relatedSlugs.length > 0
      ? relatedWithPriority(slug, article.relatedSlugs, 3)
      : related(slug, 2);
  const pillarTitle =
    PILLARS.find((p) => p.slug === article.pillar)?.title ??
    article.pillar.replaceAll("-", " ");

  return (
    <>
    <ReadingProgress />
    <ArticleAnalytics
      key={article.slug}
      slug={article.slug}
      title={article.title}
      category={article.pillar}
    />
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <div className="lg:flex lg:gap-12">
        {/* Desktop table of contents — sticky in the left aside.
            Mobile gets the collapsible inline version inside the
            article instead (see below). */}
        <aside className="hidden shrink-0 lg:block lg:w-60 lg:pt-14">
          <div className="sticky top-24">
            <TableOfContents variant="sidebar" />
          </div>
        </aside>
    <article className="mx-auto w-full max-w-3xl py-14">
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
            {pillarTitle}
          </Link>
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
          {article.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-slate">
          {article.description}
        </p>
        {/* Article metadata — displayed author is the editorial team
            by default; a per-article `bylineAuthor` in frontmatter
            overrides it for that article only (deliberate exception,
            set at the user's direction). "Updated" appears only when
            the article has a real substantive update (updatedAt
            differs from publishedAt); "Last verified" appears
            whenever `lastReviewed` is set in frontmatter (spec
            format "DD MMM YYYY"). A `correctionNote` in frontmatter,
            when present, is shown as its own line under the byline. */}
        <p className="mt-5 text-sm text-slate/70">
          {article.bylineAuthor ? (
            <>By {article.bylineAuthor} ·</>
          ) : (
            <>By MyMoneyDecoder Editorial · Editorial oversight: Founder ·</>
          )}{" "}
          Published{" "}
          <time dateTime={article.publishedAt}>
            {formatDate(article.publishedAt)}
          </time>
          {article.updatedAt !== article.publishedAt && (
            <>
              {" · Updated "}
              <time dateTime={article.updatedAt}>
                {formatDate(article.updatedAt)}
              </time>
            </>
          )}
          {article.lastReviewed && (
            <>
              {" · Last verified "}
              <time dateTime={article.lastReviewed}>
                {formatDate(article.lastReviewed)}
              </time>
            </>
          )}
          {" · "}
          {article.readingTimeMinutes} min read
        </p>
        {article.correctionNote && (
          <p className="mt-2 text-sm text-slate/70">
            {article.correctionNote}
          </p>
        )}
      </header>

      {/* Share buttons (top) — from the page template, so every
          article gets LinkedIn / WhatsApp / Copy Link automatically;
          no per-article configuration. */}
      <div className="mt-6">
        <ShareButtons
          title={article.title}
          url={`${SITE_URL}/articles/${article.slug}`}
          articleSlug={article.slug}
          articleCategory={article.pillar}
          location="article-top"
        />
      </div>

      {article.slug === "how-to-optimise-500k-cash-singapore" && (
        <div className="mt-8 rounded-3xl bg-navy p-6 text-ivory sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
            The payoff, in one line
          </p>
          <p className="mt-3 font-display text-2xl font-extrabold leading-snug sm:text-3xl">
            Idle at 0.05%, S$500,000 earns about S$250 a year. An
            illustrative optimised split estimates S$10,720 a year.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ivory/80">
            Illustrative, not guaranteed. Rates checked 10 Dec 2026,
            compared by access and conditions — not headline alone.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href="#rate-comparison"
              className="inline-flex min-h-11 items-center rounded-full bg-emerald px-5 py-2.5 font-display text-sm font-bold text-ivory transition-colors hover:bg-emerald/85"
            >
              Compare the rates ↓
            </a>
            <a
              href="#cash-optimiser"
              className="inline-flex min-h-11 items-center rounded-full border border-ivory/40 px-5 py-2.5 font-display text-sm font-bold text-ivory transition-colors hover:border-gold hover:text-gold"
            >
              Try the optimiser ↓
            </a>
          </div>
        </div>
      )}

      {/* The S$500k article's payoff panel above carries the hook;
          its thumbnail graphic is for cards/OG, so the hero image
          is not repeated here. */}
      {article.slug !== "how-to-optimise-500k-cash-singapore" && (
        <div className="mt-8">
          <ArticleHeroImage article={article} />
        </div>
      )}

      {/* Mobile table of contents — collapsible, above the body.
          Desktop uses the sticky sidebar aside instead. */}
      <TableOfContents variant="inline" />

      {/* Article body — each top-level block fades and rises once as it
          enters the viewport (40ms stagger when several enter together);
          h2 titles wipe in left to right instead. Same reveal system as
          the rest of the site; MDX itself is untouched. */}
      {/* Visual key takeaways — the standard summary on every
          article, from `takeawayVisual` frontmatter. */}
      <ArticleKeyTakeawaysVisual visual={article.takeawayVisual} />

      <RevealGroup className="mdx-content mt-10">
        <MDXRemote
          source={article.content}
          options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
          components={mdxComponents}
        />
      </RevealGroup>

      {/* Sources — only when the article carries frontmatter `sources`;
          the links are the article's own, collected from its body. */}
      {article.sources && article.sources.length > 0 && (
        <details className="mt-14 border-t border-sage pt-2">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
            <h2
              id="sources"
              className="font-display text-2xl font-extrabold text-navy"
            >
              Sources &amp; methodology
            </h2>
            <span aria-hidden="true" className="text-xl font-bold text-emerald">+</span>
          </summary>
          <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed text-slate">
            {article.sources.map((source) => (
              <li key={source.href}>
                <a
                  href={source.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-emerald hover:text-navy"
                >
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}

      {/* Tool CTA — rendered automatically by the template on every
          article, so authors no longer embed <ArticleCtas /> in MDX. */}
      {!article.content.includes("BlueprintPathwayCta") &&
        article.slug !== "do-you-really-need-3-million-to-retire-singapore" && (
          <ArticleCtas
            slug={article.slug}
            title={article.title}
            category={article.pillar}
          />
        )}

      {/* Disclaimer — collapsed by default (article standard); the
          short educational cue stays visible in the summary. */}
      <details className="mt-12 border-t border-sage pt-2">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
          <span className="font-display text-lg font-extrabold text-navy">
            Important disclaimer
            <span className="mt-0.5 block font-sans text-sm font-normal leading-snug text-slate">
              Educational only — not financial advice
            </span>
          </span>
          <span aria-hidden="true" className="text-xl font-bold text-emerald">+</span>
        </summary>
        <div className="pb-4">
          <Disclaimer plain />
        </div>
      </details>

      {/* Share buttons (bottom) — same component as the top, after the
          article body and before the newsletter. */}
      <div className="mt-10">
        <ShareButtons
          title={article.title}
          url={`${SITE_URL}/articles/${article.slug}`}
          articleSlug={article.slug}
          articleCategory={article.pillar}
          location="article-bottom"
        />
      </div>

      {/* Reader feedback and discussion — only on articles that opt
          in via frontmatter (feedback / discussion). */}
      {article.feedback && (
        <ArticleFeedback
          slug={article.slug}
          title={article.title}
          category={article.pillar}
        />
      )}

      {article.discussion && (
        <ArticleDiscussion slug={article.slug} title={article.title} />
      )}

      {/* Editorial transparency — directly before related articles. */}
      <EditorialTransparency />

      {relatedArticles.length > 0 && (
        <section aria-labelledby="keep-reading" className="mt-14">
          <Reveal variant="wipe">
            <h2
              id="keep-reading"
              className="font-display text-2xl font-extrabold text-navy"
            >
              Keep reading
            </h2>
            <p className="mt-2 text-slate">
              The next questions this money usually asks.
            </p>
          </Reveal>
          <div
            className={`mt-6 grid gap-6 sm:grid-cols-2 ${
              relatedArticles.length > 2 ? "lg:grid-cols-3" : ""
            }`}
          >
            {relatedArticles.map((relatedArticle) => (
              <ArticleCard
                key={relatedArticle.slug}
                article={relatedArticle}
                relatedFrom={{ slug: article.slug, title: article.title }}
              />
            ))}
          </div>
        </section>
      )}

      {/* Newsletter lives once, in the footer (FooterNewsletter). */}
    </article>
      </div>
    </div>
    <ArticleShareButton
      title={article.title}
      url={`${SITE_URL}/articles/${article.slug}`}
      articleSlug={article.slug}
      articleCategory={article.pillar}
    />
    </>
  );
}
