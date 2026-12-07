import Image from "next/image";

/**
 * Yumi's original logo, embedded as image assets (public/logo-*.png).
 * The artwork is untouched — the PNGs are crops of the original file only,
 * with the white background made transparent where the logo sits on a
 * light surface. No redraw and no recolour, except logo-mark-light.png,
 * whose navy is ivory so the mark reads on navy backgrounds.
 */
export function Emblem({
  className = "h-9 w-auto",
  light = false,
}: {
  className?: string;
  /** Light (ivory) mark for navy backgrounds — public/logo-mark-light.png. */
  light?: boolean;
}) {
  return (
    <Image
      src={light ? "/logo-mark-light.png" : "/logo-mark.png"}
      alt="MyMoneyDecoder emblem"
      width={649}
      height={402}
      className={className}
    />
  );
}

type LogoProps = {
  /** Compact mode shows the emblem only (mobile nav). */
  compact?: boolean;
  /** Size classes for the image; default h-12 (h-9 when compact). */
  className?: string;
};

export default function Logo({ compact = false, className }: LogoProps) {
  if (compact) {
    return <Emblem className={className ?? "h-9 w-auto"} />;
  }
  return (
    <Image
      src="/logo-horizontal.png"
      alt="MyMoneyDecoder — Decode Money. Design Freedom."
      width={1083}
      height={555}
      preload
      className={className ?? "h-12 w-auto"}
    />
  );
}
