import type { Config } from "tailwindcss";
import { DESIGN_TOKENS, TOKENS } from "./lib/tokens";

/**
 * Tailwind theme — brand + design tokens for MyMoneyDecoder.
 * Colours/radius/shadow/spacing/tracking/containers come from
 * lib/tokens.ts (single source of truth).
 * Fonts are wired to next/font CSS variables set in app/layout.tsx.
 */
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./content/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: TOKENS.navy,
        emerald: TOKENS.emerald,
        "emerald-dark": TOKENS.emeraldDark,
        "emerald-deep": TOKENS.emeraldDeep,
        "emerald-light": TOKENS.emeraldLight,
        ivory: TOKENS.ivory,
        sage: TOKENS.sage,
        gold: TOKENS.gold,
        "gold-dark": TOKENS.goldDark,
        slate: TOKENS.slate,
        white: TOKENS.white,
        error: TOKENS.error,
        "error-tint": TOKENS.errorTint,
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: DESIGN_TOKENS.radius,
      boxShadow: DESIGN_TOKENS.shadow,
      spacing: DESIGN_TOKENS.spacing,
      letterSpacing: DESIGN_TOKENS.letterSpacing,
      maxWidth: DESIGN_TOKENS.maxWidth,
    },
  },
  plugins: [],
};

export default config;
