/**
 * Shared button / CTA class system (design-system bundle, 2026-12-11).
 * Lives in lib/ (not the client Button component) so server components
 * can call buttonClasses() for TrackedCtaLink/TrackedLink/plain <a>
 * call sites without crossing the client boundary.
 *
 * Variants replace the four hand-written primary styles:
 *   primary   — emerald-dark pill, ivory text 5.48:1; hover DARKENS
 *               to emerald-deep (8.74:1). Old style was bg-emerald
 *               (4.22:1) lightening on hover to 3.32:1.
 *   gold      — gold pill, navy text 6.78:1, hover gold/85 (AA).
 *   navy      — navy pill, ivory text 14.57:1, hover emerald-dark.
 *   premium   — ivory rounded-premium on navy (home/FIRE/BrandIntro/
 *               mobile bar), hover gold with navy text.
 *   ivory     — ivory pill on navy (articles featured), hover gold.
 *   secondary — white pill, navy text, navy/20 border.
 *   secondaryDark / premiumOutline — outlined ivory for navy surfaces.
 *   outline   — emerald-dark outline + text (AA on light), tint hover.
 * Sizes: sm min-h-11 px-6 py-2.5 text-sm (44px phone tap target) · md px-6 py-3 · lg px-7 py-3.5 ·
 * xl min-h-52 px-8 py-3.5 · hero min-h-14 px-7 py-4 text-lg.
 */
export type ButtonVariant =
  | "primary"
  | "gold"
  | "navy"
  | "premium"
  | "ivory"
  | "secondary"
  | "secondaryDark"
  | "premiumOutline"
  | "outline";
export type ButtonSize = "sm" | "md" | "lg" | "xl" | "hero";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "rounded-full bg-emerald-dark font-bold text-ivory hover:bg-emerald-deep focus-visible:ring-emerald-dark",
  gold: "rounded-full bg-gold font-bold text-navy hover:bg-gold/85 focus-visible:ring-gold-dark",
  navy: "rounded-full bg-navy font-bold text-ivory hover:bg-emerald-dark focus-visible:ring-emerald-dark",
  premium:
    "rounded-premium bg-ivory font-semibold tracking-wide text-navy hover:bg-gold focus-visible:ring-gold focus-visible:ring-offset-navy",
  ivory:
    "rounded-full bg-ivory font-bold text-navy hover:bg-gold focus-visible:ring-gold focus-visible:ring-offset-navy",
  secondary:
    "rounded-full border border-navy/20 bg-white font-bold text-navy hover:border-emerald-dark hover:text-emerald-dark focus-visible:ring-emerald-dark",
  secondaryDark:
    "rounded-full border border-ivory/60 font-bold text-ivory hover:border-ivory hover:bg-ivory/10 focus-visible:ring-gold focus-visible:ring-offset-navy",
  premiumOutline:
    "rounded-premium border border-ivory/40 font-medium text-ivory hover:border-ivory hover:bg-ivory/10 focus-visible:ring-gold focus-visible:ring-offset-navy",
  outline:
    "rounded-full border border-emerald-dark font-bold text-emerald-dark hover:bg-emerald/10 focus-visible:ring-emerald-dark",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "min-h-11 px-6 py-2.5 text-sm",
  md: "px-6 py-3 text-base",
  lg: "px-7 py-3.5 text-base",
  xl: "min-h-[52px] px-8 py-3.5 text-base",
  hero: "min-h-14 px-7 py-4 text-lg",
};

export function buttonClasses({
  variant = "primary",
  size = "lg",
  fullWidth = false,
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}): string {
  return [
    "inline-flex items-center justify-center gap-2 font-display transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
    VARIANTS[variant],
    SIZES[size],
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}
