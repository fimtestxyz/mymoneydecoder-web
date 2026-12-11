import type { ReactNode } from "react";

/**
 * Shared page-header / hero pattern (design-system bundle, 2026-12-11).
 * Collapses the five hero treatments to three variants:
 *   marketing — navy surface, gold eyebrow (AA on navy), ivory H1
 *               (home/FIRE keep bespoke heroes; this is for new use)
 *   standard  — ivory, left-aligned, emerald-dark eyebrow
 *               (pillars, articles index, static/legal, about)
 *   tool      — ivory, centred, gold-dark eyebrow (tools/methodology;
 *               gold-dark replaces gold-on-ivory 2.15:1)
 * One H1 scale (4xl -> 5xl; tool pages that used 6xl keep it via
 * `large`), one eyebrow style (text-xs bold uppercase tracking-eyebrow).
 * Eyebrow colour rule: gold on navy, emerald-dark on ivory for
 * marketing/standard, gold-dark on ivory for tools.
 */
export function Eyebrow({
  tone = "emerald",
  className = "",
  children,
}: {
  tone?: "emerald" | "gold" | "goldDark" | "ivory";
  className?: string;
  children: ReactNode;
}) {
  const colour =
    tone === "gold"
      ? "text-gold"
      : tone === "goldDark"
        ? "text-gold-dark"
        : tone === "ivory"
          ? "text-ivory"
          : "text-emerald-dark";
  return (
    <p
      className={`text-xs font-bold uppercase tracking-eyebrow ${colour} ${className}`.trim()}
    >
      {children}
    </p>
  );
}

export function PageHeader({
  variant = "standard",
  eyebrow,
  title,
  lede,
  large = false,
  className = "",
  beforeTitle,
  children,
}: {
  variant?: "marketing" | "standard" | "tool";
  eyebrow?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  /** Tool heroes that used sm:text-6xl keep that scale. */
  large?: boolean;
  className?: string;
  /** Slot between eyebrow and H1 (e.g. journey step line). */
  beforeTitle?: ReactNode;
  children?: ReactNode;
}) {
  const centred = variant === "tool";
  const dark = variant === "marketing";
  return (
    <header className={`${centred ? "text-center" : ""} ${className}`.trim()}>
      {eyebrow ? (
        <Eyebrow tone={dark ? "gold" : centred ? "goldDark" : "emerald"}>
          {eyebrow}
        </Eyebrow>
      ) : null}
      {beforeTitle}
      <h1
        className={`mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight ${
          dark ? "text-ivory" : "text-navy"
        } ${large ? "sm:text-6xl" : "sm:text-5xl"}`}
      >
        {title}
      </h1>
      {lede ? (
        <p
          className={`mt-4 text-lg leading-relaxed ${
            dark ? "text-ivory/80" : "text-slate"
          } ${centred ? "mx-auto max-w-2xl" : "max-w-container-reading"}`}
        >
          {lede}
        </p>
      ) : null}
      {children}
    </header>
  );
}

export default PageHeader;
