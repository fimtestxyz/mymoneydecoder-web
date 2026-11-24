import type { Config } from "tailwindcss";
import { TOKENS } from "./lib/tokens";

/**
 * Tailwind theme — brand tokens for MyMoneyDecoder.
 * Colours come from lib/tokens.ts (single source of truth).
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
        ivory: TOKENS.ivory,
        sage: TOKENS.sage,
        gold: TOKENS.gold,
        slate: TOKENS.slate,
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
