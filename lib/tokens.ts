/**
 * Brand tokens — the single source of truth for MyMoneyDecoder colours.
 *
 * Hex values live ONLY here. tailwind.config.ts reads them, and the dynamic
 * OG image route imports them. Components must use Tailwind token classes
 * (bg-navy, text-emerald, ...) and never hard-code hex values.
 */
export const TOKENS = {
  /** Midnight Navy — primary */
  navy: "#10233E",
  /** Emerald Green — growth / freedom */
  emerald: "#18865B",
  /** Warm Ivory — main background */
  ivory: "#F7F6F1",
  /** Soft Sage — secondary background */
  sage: "#DCE9E1",
  /** Champagne Gold — premium accent, used sparingly */
  gold: "#C5A66A",
  /** Slate — body text */
  slate: "#334155",
} as const;

export type TokenName = keyof typeof TOKENS;
