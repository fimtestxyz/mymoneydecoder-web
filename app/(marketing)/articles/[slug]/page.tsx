import { isValidElement, type ReactNode } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import BarChart from "@/components/BarChart";
import CashAllocationPlanner from "@/components/CashAllocationPlanner";
import CashRateComparison from "@/components/CashRateComparison";
import RtsLifestyleCalculator from "@/components/RtsLifestyleCalculator";
import FirstMillionCalculator from "@/components/FirstMillionCalculator";
import WealthLadderCalculator from "@/components/WealthLadderCalculator";
import PassiveIncomeTargetCalculator from "@/components/PassiveIncomeTargetCalculator";
import WealthPreservationCalculator from "@/components/WealthPreservationCalculator";
import RetrenchmentRunwayCalculator from "@/components/RetrenchmentRunwayCalculator";
import ChildCostCalculator from "@/components/ChildCostCalculator";
import FrsGapCalculator from "@/components/FrsGapCalculator";
import PropertyLoanVsInvestCalculator from "@/components/PropertyLoanVsInvestCalculator";
import CpfLifeLivingCalculator from "@/components/CpfLifeLivingCalculator";
import PaychequeBuilder from "@/components/PaychequeBuilder";
import CpfLifeVisual from "@/components/CpfLifeVisuals";
import Disclaimer from "@/components/Disclaimer";
import EditorialTransparency from "@/components/EditorialTransparency";
import FaqSection from "@/components/FaqSection";
import ArticlePayoffPanel from "@/components/ArticlePayoffPanel";
import ArticleShareButton from "@/components/ArticleShareButton";
import ArticleStickyCta from "@/components/ArticleStickyCta";
import ArticleAnalytics from "@/components/ArticleAnalytics";
import ArticleKeyTakeawaysVisual from "@/components/ArticleKeyTakeawaysVisual";
import {
  ArticleDetail,
  BlueprintPathwayCta,
  SgBars,
  SgCompare,
  SgLadder,
  ToolCta,
} from "@/components/article-standard/ArticleStandard";
import ArticleDiscussion from "@/components/ArticleDiscussion";
import ArticleFeedback from "@/components/ArticleFeedback";
import SalaryVsIncomeVisual from "@/components/SalaryVsIncomeVisual";
import ShareButtons from "@/components/ShareButtons";
import ArticleCard from "@/components/ArticleCard";
import ContinueReading from "@/components/ContinueReading";
import ReadingProgress from "@/components/ReadingProgress";
import Reveal, { RevealGroup } from "@/components/Reveal";
import SrsCalculator from "@/components/SrsCalculator";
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
import { EDITORIAL_PROMISE_LINE, PILLARS, SITE_URL } from "@/content/site";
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

/**
 * Server-rendered heading ids, using the exact slug algorithm the
 * client TableOfContents uses, so in-article jump links and shared
 * #anchor URLs resolve in the served HTML instead of waiting for
 * the TOC's mount-time scan to assign ids. The TOC still dedupes
 * repeated headings on mount.
 */
function headingText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(headingText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return headingText(node.props.children);
  }
  return "";
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function MdxHeading({
  level,
  id,
  children,
  ...props
}: {
  level: 2 | 3;
  id?: string;
  children?: ReactNode;
} & React.HTMLAttributes<HTMLHeadingElement>) {
  const Tag = level === 2 ? "h2" : "h3";
  return (
    <Tag id={id ?? slugifyHeading(headingText(children))} {...props}>
      {children}
    </Tag>
  );
}

const mdxComponents = {
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <MdxHeading level={2} {...props} />
  ),
  h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <MdxHeading level={3} {...props} />
  ),
  ContinueReading,
  ArticleDetail,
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
  RtsLifestyleCalculator,
  FirstMillionCalculator,
  WealthLadderCalculator,
  PassiveIncomeTargetCalculator,
  WealthPreservationCalculator,
  RetrenchmentRunwayCalculator,
  ChildCostCalculator,
  FrsGapCalculator,
  PropertyLoanVsInvestCalculator,
  CpfLifeLivingCalculator,
  PaychequeBuilder,
  CpfLifeVisual,
  SalaryVsIncomeVisual,
  SrsCalculator,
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
  // the standard same-pillar-first three.
  const relatedArticles =
    article.relatedSlugs && article.relatedSlugs.length > 0
      ? relatedWithPriority(slug, article.relatedSlugs, 3)
      : related(slug, 3);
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
    <div className="mx-auto max-w-container-standard px-4 sm:px-6">
      <div className="lg:flex lg:gap-12">
        {/* Desktop table of contents — sticky in the left aside.
            Mobile gets the collapsible inline version inside the
            article instead (see below). */}
        <aside className="hidden shrink-0 lg:block lg:w-60 lg:pt-14">
          <div className="sticky top-24">
            <TableOfContents variant="sidebar" />
          </div>
        </aside>
    <article className="mx-auto w-full max-w-container-reading py-section">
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
        <p className="text-xs font-bold uppercase tracking-eyebrow text-emerald-dark">
          <Link
            href={`/${article.pillar}`}
            className="hover:text-navy"
          >
            {pillarTitle}
          </Link>
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-5xl">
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
            only when frontmatter sets BOTH `verified: true` and
            `lastReviewed` — i.e. the figures/links were actually
            re-checked on that date (standing rule in lib/mdx.ts;
            format-only edits never refresh it). Every other
            article shows "Updated" only, with no verification
            claim. A `correctionNote` in frontmatter,
            when present, is shown as its own line under the byline. */}
        <p className="mt-5 text-sm text-slate/80">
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
          {article.verified === true && article.lastReviewed && (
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
        {/* Editorial differentiation, standard on every article
            (2026-12-13): the trust line sits with the byline, where
            readers decide whether to believe the figures. */}
        <p className="mt-2 text-sm leading-relaxed text-slate/80">
          {EDITORIAL_PROMISE_LINE}
        </p>
        {article.correctionNote && (
          <p className="mt-2 text-sm text-slate/80">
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

      {/* First-viewport payoff panel (retention standard, every
          article). The thumbnail graphic carries the hook on
          cards/OG and is not repeated as a hero here. */}
      <ArticlePayoffPanel article={article} />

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

      {/* Visible FAQ — the same frontmatter Q&A the FAQPage JSON-LD
          above describes. Collapsible (answers stay in the DOM),
          matching the site's progressive-disclosure standard. */}
      {article.faqs && article.faqs.length > 0 && (
        <FaqSection faqs={article.faqs} collapsible />
      )}

      {/* Sources — visible clickable bibliography on every article.
          Frontmatter `sources` is required and validated in lib/mdx.ts;
          entries cover figures repeated in tiles and FAQs as well as
          the body. */}
      <section aria-labelledby="sources" className="mt-14 border-t border-sage pt-6">
        <h2
          id="sources"
          className="font-display text-2xl font-extrabold text-navy"
        >
          Sources &amp; methodology
        </h2>
        <p className="mt-2 leading-relaxed text-slate">
          Primary sources for the figures in this article — including
          figures repeated in the summary tiles and FAQs — accessed
          December 2026. Figures are as dated in the article; check the
          source for updates before acting.
        </p>
        <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-slate">
          {article.sources.map((source) => (
            <li key={source.href}>
              <a
                href={source.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-emerald-dark hover:text-navy"
              >
                {source.label}
              </a>{" "}
              <span className="text-sm text-slate">
                ({source.href.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]})
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Disclaimer — collapsed by default (article standard); the
          regulatory-status cue stays visible in the summary so the
          collapsed state never hides it. */}
      <details className="mt-12 border-t border-sage pt-2">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
          <span className="font-display text-lg font-extrabold text-navy">
            Important disclaimer
            <span className="mt-0.5 block font-sans text-sm font-normal leading-snug text-slate">
              Educational only — MyMoneyDecoder is not licensed by MAS and
              does not provide financial advice
            </span>
          </span>
          <span aria-hidden="true" className="text-xl font-bold text-emerald-dark">+</span>
        </summary>
        <div className="pb-4">
          <Disclaimer plain />
        </div>
      </details>

      {/* Editorial transparency — collapsed, directly after the
          Important disclaimer (retention standard). */}
      <EditorialTransparency />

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
            className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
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
    {/* Sticky mini-CTA (Journey Phase 4) — article pages only, so it
        never renders on the homepage or overlaps its bottom bar.
        Keyed by slug so article-to-article navigation resets its
        scroll state; session dismissal persists across articles. */}
    <ArticleStickyCta
      key={article.slug}
      articleSlug={article.slug}
      articleCategory={article.pillar}
    />
    </>
  );
}
