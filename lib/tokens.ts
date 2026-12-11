/**
 * Brand + design tokens — the single source of truth for MyMoneyDecoder.
 *
 * Hex values live ONLY here (app/globals.css :root mirrors them for raw
 * CSS/SVG because Tailwind v4 @config emits no CSS variables; keep the
 * two in sync). tailwind.config.ts reads them, and the dynamic OG image
 * route imports them. Components must use Tailwind token classes
 * (bg-navy, text-emerald-dark, ...) and never hard-code hex values.
 *
 * Contrast (WCAG 2.x relative luminance, computed 2026-12-11):
 * brand emerald/gold are decorative fills / large display on navy.
 * Small text on light surfaces uses the *-dark text variants, which
 * clear AA (4.5:1) on ivory, white and sage:
 *   emerald-dark #14724D — ivory 5.48, white 5.93, sage 4.74
 *   gold-dark    #785F2F — ivory 5.58, white 6.04, sage 4.83
 *   emerald-light #1DA470 — navy 4.95 (small emerald text on navy)
 * Gold itself stays for text on navy (6.78:1) and decorative fills.
 */
export const TOKENS = {
  /** Midnight Navy — primary */
  navy: "#10233E",
  /** Emerald Green — growth / freedom (fill / large display) */
  emerald: "#18865B",
  /** Emerald dark — emerald TEXT on light; primary-button hover fill */
  emeraldDark: "#14724D",
  /** Emerald deep — primary-button hover fill (ivory text 8.74:1) */
  emeraldDeep: "#0E5037",
  /** Emerald light — emerald TEXT on navy */
  emeraldLight: "#1DA470",
  /** Warm Ivory — main background */
  ivory: "#F7F6F1",
  /** Soft Sage — secondary background */
  sage: "#DCE9E1",
  /** Champagne Gold — premium accent (fill; text on navy only) */
  gold: "#C5A66A",
  /** Gold dark (bronze) — gold TEXT on light surfaces */
  goldDark: "#785F2F",
  /** Slate — body text */
  slate: "#334155",
  /** White — card surface (previously un-tokenised) */
  white: "#FFFFFF",
  /** Error — form errors (was Tailwind red-700; 5.98:1 on ivory) */
  error: "#B91C1C",
  /** Error tint — error panel background (was red-50) */
  errorTint: "#FEF2F2",
} as const;

export type TokenName = keyof typeof TOKENS;

/** Non-colour design tokens, consumed by tailwind.config.ts. */
export const DESIGN_TOKENS = {
  radius: {
    /** Cards (article/pillar/tool) — was 2xl/3xl/xl/[28px] drift */
    card: "1rem",
    /** Large panels / hero media */
    panel: "1.5rem",
    /** Premium (ivory on navy) button shape */
    premium: "0.125rem",
  },
  shadow: {
    card: "0 1px 2px 0 rgb(16 35 62 / 0.05)",
    "card-hover":
      "0 10px 15px -3px rgb(16 35 62 / 0.1), 0 4px 6px -4px rgb(16 35 62 / 0.1)",
    premium: "0 12px 36px rgb(16 35 62 / 0.45)",
  },
  /** Section vertical rhythm (py-section / sm:py-section-lg) */
  spacing: { section: "3.5rem", "section-lg": "5rem" },
  /** One eyebrow tracking value (was 0.12-0.3em, five values) */
  letterSpacing: { eyebrow: "0.2em" },
  /** Container widths: reading / standard / wide */
  maxWidth: {
    "container-reading": "48rem",
    "container-standard": "72rem",
    "container-wide": "80rem",
  },
} as const;
