import Image from "next/image";
import { Emblem } from "./Logo";
import type { ArticleMeta } from "@/lib/mdx";

/**
 * Article hero image. The frontmatter heroImage points at real photography
 * that is supplied later — while the file is absent, a branded placeholder
 * (navy/sage gradient + emblem) is rendered instead. Stock photography and
 * AI-generated images are never substituted.
 *
 * `altOverride` / `imageClassName` are display-only: the homepage featured
 * cards show spec copy (title/description/alt overrides) and a subtle
 * hover zoom, without touching the article's frontmatter.
 */
export default function ArticleHeroImage({
  article,
  sizes = "(max-width: 768px) 100vw, 768px",
  className = "",
  altOverride,
  imageClassName = "",
  inCard = false,
}: {
  article: ArticleMeta;
  sizes?: string;
  className?: string;
  altOverride?: string;
  imageClassName?: string;
  /** Inside a card: flush thumbnail, card clips the radius. */
  inCard?: boolean;
}) {
  // Existence is precomputed on the server (lib/mdx.ts) — this component
  // also renders inside client components, so it must not import fs.
  const exists = article.heroImageExists ?? false;
  const alt = altOverride ?? article.title;

  if (exists) {
    return (
      <div className={`relative aspect-[16/9] w-full overflow-hidden ${inCard ? "" : "rounded-panel shadow-card ring-1 ring-navy/10"} ${className}`}>
        <Image
          src={article.heroImage}
          alt={alt}
          fill
          sizes={sizes}
          className={`object-cover ${imageClassName}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex aspect-[16/9] w-full flex-col items-center justify-center gap-3 overflow-hidden bg-navy ${inCard ? "" : "rounded-panel shadow-card ring-1 ring-navy/10"} ${className}`}
      role="img"
      aria-label={`Branded placeholder for the hero image of “${alt}” — photography to be supplied`}
    >
      <div className="absolute inset-0 bg-linear-to-br from-navy via-navy to-emerald opacity-90" />
      <Emblem className="relative h-14 w-14" sizes="56px" />
      <p className="relative px-6 text-center font-display text-sm font-semibold uppercase tracking-widest text-ivory/80">
        {article.pillar.replaceAll("-", " ")}
      </p>
    </div>
  );
}
