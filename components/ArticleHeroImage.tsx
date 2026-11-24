import Image from "next/image";
import { Emblem } from "./Logo";
import type { ArticleMeta } from "@/lib/mdx";

/**
 * Article hero image. The frontmatter heroImage points at real photography
 * that is supplied later — while the file is absent, a branded placeholder
 * (navy/sage gradient + emblem) is rendered instead. Stock photography and
 * AI-generated images are never substituted.
 */
export default function ArticleHeroImage({
  article,
  sizes = "(max-width: 768px) 100vw, 768px",
  className = "",
}: {
  article: ArticleMeta;
  sizes?: string;
  className?: string;
}) {
  // Existence is precomputed on the server (lib/mdx.ts) — this component
  // also renders inside client components, so it must not import fs.
  const exists = article.heroImageExists ?? false;

  if (exists) {
    return (
      <div className={`relative aspect-[16/9] w-full overflow-hidden rounded-xl ${className}`}>
        <Image
          src={article.heroImage}
          alt={article.title}
          fill
          sizes={sizes}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex aspect-[16/9] w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl bg-navy ${className}`}
      role="img"
      aria-label={`Branded placeholder for the hero image of “${article.title}” — photography to be supplied`}
    >
      <div className="absolute inset-0 bg-linear-to-br from-navy via-navy to-emerald opacity-90" />
      <Emblem className="relative h-14 w-14" />
      <p className="relative px-6 text-center font-display text-sm font-semibold uppercase tracking-widest text-ivory/80">
        {article.pillar.replaceAll("-", " ")}
      </p>
    </div>
  );
}
