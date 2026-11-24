/**
 * Site content — navigation, footer, pillars, journey steps and approved
 * copy strings. Content lives here (or in /content/articles), never inside
 * components.
 */
export const SITE_URL = "https://mymoneydecoder.com";
export const SITE_NAME = "MyMoneyDecoder";
export const TAGLINE = "Decode Money. Design Freedom.";
export const SITE_DESCRIPTION =
  "A wealth intelligence publication and educational resource for affluent professionals and high-net-worth individuals in Singapore — wealth building, financial independence and wealth preservation, explained with clarity.";

export type PillarSlug =
  | "wealth-intelligence"
  | "fire-and-freedom"
  | "wealth-optimisation"
  | "wealth-preservation";

export interface Pillar {
  slug: PillarSlug;
  number: string;
  title: string;
  description: string;
  href: string;
}

export const PILLARS: Pillar[] = [
  {
    slug: "wealth-intelligence",
    number: "01",
    title: "Wealth Building",
    description:
      "Grow and compound wealth through informed financial decisions.",
    href: "/wealth-intelligence",
  },
  {
    slug: "fire-and-freedom",
    number: "02",
    title: "Financial Independence",
    description:
      "Explore FIRE, Fat FIRE and the freedom to choose.",
    href: "/fire-and-freedom",
  },
  {
    slug: "wealth-optimisation",
    number: "03",
    title: "Wealth Optimisation",
    description:
      "Understand portfolios, asset allocation and wealth efficiency.",
    href: "/wealth-optimisation",
  },
  {
    slug: "wealth-preservation",
    number: "04",
    title: "Wealth Preservation",
    description:
      "Think about protecting wealth and planning for generations.",
    href: "/wealth-preservation",
  },
];

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Wealth Intelligence", href: "/wealth-intelligence" },
  { label: "FIRE & Freedom", href: "/fire-and-freedom" },
  { label: "My Story", href: "/my-story" },
  { label: "Resources", href: "/articles" },
] as const;

export const FOOTER_COLUMNS = [
  {
    heading: "Publication",
    links: [
      { label: "About", href: "/my-story" },
      { label: "About Yumi", href: "/my-story" },
      { label: "Wealth Intelligence", href: "/wealth-intelligence" },
      { label: "Contact", href: "/my-story" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy Policy", href: "/legal/privacy" },
      { label: "Terms of Use", href: "/legal/terms" },
      { label: "Financial Disclaimer", href: "/legal/disclaimer" },
      { label: "Editorial Policy", href: "/legal/editorial-policy" },
    ],
  },
] as const;

export const JOURNEY_STEPS = [
  {
    step: "01",
    title: "Know your numbers",
    description: "Income, spending, assets and liabilities — the starting point of every plan.",
  },
  {
    step: "02",
    title: "Understand your position",
    description: "See where you stand today, without judgement and without guesswork.",
  },
  {
    step: "03",
    title: "Define desired lifestyle",
    description: "Describe the life you want, in concrete terms, before choosing numbers.",
  },
  {
    step: "04",
    title: "Calculate FI target",
    description: "Translate that lifestyle into a wealth target you can reason about.",
  },
  {
    step: "05",
    title: "Build and optimise",
    description: "Grow wealth steadily and review how efficiently it is working.",
  },
  {
    step: "06",
    title: "Protect your future",
    description: "Think about risk, succession and the generations after you.",
  },
] as const;

export const FOUNDER_LINE =
  "Yumi shares her personal journey and educational perspectives; this is not financial advice.";

export const PILLAR_INTROS: Record<PillarSlug, { title: string; intro: string }> = {
  "wealth-intelligence": {
    title: "Wealth Intelligence",
    intro:
      "Clear, sourced explanations of how wealth is built in Singapore — savings, compounding, and the systems behind the numbers. Educational reading, not advice.",
  },
  "fire-and-freedom": {
    title: "FIRE & Freedom",
    intro:
      "Financial independence, explored as a lifestyle choice — Lean FIRE, Fat FIRE, and everything in between. What the numbers mean, and what freedom costs.",
  },
  "wealth-optimisation": {
    title: "Wealth Optimisation",
    intro:
      "Portfolios, asset allocation and wealth efficiency, explained from first principles. How different approaches work, and what to watch for.",
  },
  "wealth-preservation": {
    title: "Wealth Preservation",
    intro:
      "Protecting what has been built — risk, succession and planning for generations. The quiet half of wealth, given the attention it deserves.",
  },
};

/**
 * Real FAQ content shown on each pillar hub page (and mirrored in the
 * FAQPage JSON-LD). Factual and generic — nothing invented.
 */
export const PILLAR_FAQS: Record<
  PillarSlug,
  { question: string; answer: string }[]
> = {
  "wealth-intelligence": [
    {
      question: "What is wealth intelligence?",
      answer:
        "Wealth intelligence is the practice of understanding how money works — savings, compounding, and the systems behind them — so decisions are made with clarity rather than guesswork.",
    },
    {
      question: "Is MyMoneyDecoder financial advice?",
      answer:
        "No. MyMoneyDecoder is a wealth intelligence publication and educational resource. Content is general educational information, not advice tailored to any individual reader.",
    },
    {
      question: "Where do the figures in articles come from?",
      answer:
        "Figures are checked against their cited sources at the time of writing — for example the CPF Board, IRAS and MAS — and the source is linked in the article so readers can verify it.",
    },
  ],
  "fire-and-freedom": [
    {
      question: "What is FIRE?",
      answer:
        "FIRE stands for Financial Independence, Retire Early — the idea of building enough wealth that work becomes a choice rather than a necessity.",
    },
    {
      question: "What is the difference between Lean FIRE and Fat FIRE?",
      answer:
        "Both aim for financial independence. Lean FIRE targets a frugal lifestyle with a smaller wealth target, while Fat FIRE targets a higher-spending lifestyle with a larger target and more buffer.",
    },
    {
      question: "Does FIRE mean stopping work entirely?",
      answer:
        "Not necessarily. For many people, financial independence means the freedom to choose work, not the absence of it.",
    },
  ],
  "wealth-optimisation": [
    {
      question: "What does diversification mean?",
      answer:
        "Diversification means spreading wealth across different asset classes and geographies so that no single holding dominates the outcome.",
    },
    {
      question: "What is asset allocation?",
      answer:
        "Asset allocation is the mix of asset classes — such as equities, bonds and cash — inside a portfolio, and how that mix changes over time.",
    },
    {
      question: "Why does rebalancing matter?",
      answer:
        "As markets move, a portfolio drifts from its intended mix. Rebalancing is the process of reviewing that mix and restoring it, on a schedule the investor chooses.",
    },
  ],
  "wealth-preservation": [
    {
      question: "What is wealth preservation?",
      answer:
        "Wealth preservation is the work of protecting what has been built — managing risk, planning for succession, and thinking about the generations after you.",
    },
    {
      question: "What is succession planning?",
      answer:
        "Succession planning is deciding, in advance, how wealth passes to the next generation — through wills, trusts and clear records — so the transfer reflects the owner's wishes.",
    },
    {
      question: "Is preservation only for the very wealthy?",
      answer:
        "No. Anyone with assets, dependants or a business has something worth protecting, whatever the size.",
    },
  ],
};
