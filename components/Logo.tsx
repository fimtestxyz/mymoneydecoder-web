import Image from "next/image";

/**
 * The original logo, embedded as image assets (public/logo-*.png).
 * The artwork is untouched — the PNGs are crops of the original file only,
 * with the white background made transparent where the logo sits on a
 * light surface. No redraw and no recolour, except logo-mark-light.png,
 * whose navy is ivory so the mark reads on navy backgrounds.
 */
export function Emblem({
  className = "h-9 w-auto",
  light = false,
  sizes = "58px",
}: {
  className?: string;
  /** Light (ivory) mark for navy backgrounds — public/logo-mark-light.png. */
  light?: boolean;
  /**
   * Rendered width of the mark, so the optimizer serves a
   * right-sized variant instead of the intrinsic 649px file.
   * Default matches the h-9 slot (36px tall, ~58px wide at the
   * 649x402 aspect); pass the real slot width for other heights.
   */
  sizes?: string;
}) {
  return (
    <Image
      src={light ? "/logo-mark-light.png" : "/logo-mark.png"}
      alt="MyMoneyDecoder emblem"
      width={649}
      height={402}
      sizes={sizes}
      className={className}
    />
  );
}

type LogoProps = {
  /** Compact mode shows the emblem only (mobile nav). */
  compact?: boolean;
  /** Size classes for the image; default h-12 (h-9 when compact). */
  className?: string;
  /**
   * Rendered width of the logo, so the optimizer serves a
   * right-sized variant instead of the intrinsic 1083px file.
   * Default matches the h-12 slot (48px tall, ~94px wide at the
   * 1083x555 aspect); pass the real slot width for other heights
   * (header h-11 ~86px, footer h-14 ~110px).
   *
   * No preload: the logo is small chrome, not the LCP element.
   * Preloading it site-wide put a 41KB image ahead of the hero
   * on the homepage and ahead of content everywhere else
   * (mobile audit 2026-12-15, Medium 8).
   */
  sizes?: string;
};

export default function Logo({ compact = false, className, sizes }: LogoProps) {
  if (compact) {
    return <Emblem className={className ?? "h-9 w-auto"} sizes={sizes} />;
  }
  return (
    <Image
      src="/logo-horizontal.png"
      alt="MyMoneyDecoder — Decode Money. Design Freedom."
      width={1083}
      height={555}
      sizes={sizes ?? "94px"}
      className={className ?? "h-12 w-auto"}
    />
  );
}
