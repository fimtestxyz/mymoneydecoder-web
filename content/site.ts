/**
 * Site content — navigation, footer, pillars, journey steps and approved
 * copy strings. Content lives here (or in /content/articles), never inside
 * components.
 */
export const SITE_URL = "https://mymoneydecoder.com";
export const SITE_NAME = "MyMoneyDecoder";
export const TAGLINE = "Decode Money. Design Freedom.";
export const SITE_DESCRIPTION =
  "Wealth intelligence for affluent professionals and high-net-worth individuals in Singapore — wealth building, financial independence and wealth preservation.";

export type PillarSlug =
  | "wealth-foundations"
  | "wealth-building"
  | "fire-and-freedom"
  | "wealth-optimisation"
  | "wealth-preservation"
  | "life-and-money";

export interface Pillar {
  slug: PillarSlug;
  number: string;
  title: string;
  description: string;
  href: string;
}

export const PILLARS: Pillar[] = [
  {
    slug: "wealth-foundations",
    number: "01",
    title: "Wealth Foundations",
    description:
      "The starting point: cash flow, emergency funds, CPF and the numbers every plan stands on.",
    href: "/wealth-foundations",
  },
  {
    slug: "wealth-building",
    number: "02",
    title: "Wealth Building",
    description:
      "How wealth grows: earning, saving, investing and compounding — the engine, explained from first principles.",
    href: "/wealth-building",
  },
  {
    slug: "fire-and-freedom",
    number: "03",
    title: "FIRE & Freedom",
    description:
      "Explore FIRE, Fat FIRE and the freedom to choose.",
    href: "/fire-and-freedom",
  },
  {
    slug: "wealth-optimisation",
    number: "04",
    title: "Wealth Optimisation",
    description:
      "Understand portfolios, asset allocation and wealth efficiency.",
    href: "/wealth-optimisation",
  },
  {
    slug: "wealth-preservation",
    number: "05",
    title: "Wealth Preservation",
    description:
      "Think about protecting wealth and planning for generations.",
    href: "/wealth-preservation",
  },
  {
    slug: "life-and-money",
    number: "06",
    title: "Life & Money",
    description:
      "Wealth in service of a life: lifestyle design, legacy and what money is for.",
    href: "/life-and-money",
  },
];

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Wealth Pillars", href: "/pillars" },
  { label: "Tools & Calculators", href: "/tools" },
  { label: "Insights", href: "/articles" },
  { label: "About", href: "/about" },
] as const;

/**
 * Value proposition — the three outcomes on the homepage (§2):
 * UNDERSTAND / OPTIMISE / DESIGN. One-line descriptions drafted from
 * the site's approved copy (hero subheadline, Audience section);
 * the V2 spec's verbatim one-liners were not in the handoff, so Anna
 * should confirm or replace these.
 */
export interface ValueProposition {
  title: string;
  description: string;
}

export const VALUE_PROPOSITIONS: ValueProposition[] = [
  {
    title: "UNDERSTAND",
    description:
      "Know where you stand today — your numbers, your Freedom Score and your Freedom Number.",
  },
  {
    title: "OPTIMISE",
    description:
      "Make smarter wealth decisions with the numbers in front of you, not guesswork.",
  },
  {
    title: "DESIGN",
    description:
      "Design the life your money is meant to support — and the plan that gets you there.",
  },
];

export interface Tool {
  title: string;
  description: string;
  href: string;
  /** Homepage grouping objective: what this tool helps the visitor do. */
  objective: "Know where you stand" | "Plan your path to freedom" | "Turn insight into a plan";
}

/**
 * Live calculators, shown on the homepage Tools section and the /tools
 * page. Each links to its page on this site (app/tools/*) — the five
 * Next.js tools live today, in display order. Descriptions are the
 * approved one-line summaries for each tool. The `objective` groups
 * the five by what they help the visitor do on the homepage.
 */
export const TOOLS: Tool[] = [
  {
    title: "Freedom Calculator",
    description: "Your Freedom Score, Number and Age.",
    href: "/tools/freedom-calculator",
    objective: "Know where you stand",
  },
  {
    title: "FIRE & Freedom Planner",
    description: "Compare six paths to financial independence.",
    href: "/tools/fire",
    objective: "Plan your path to freedom",
  },
  {
    title: "Net Worth Decoder",
    description: "See your total, investable and liquid wealth.",
    href: "/tools/net-worth",
    objective: "Know where you stand",
  },
  {
    title: "Passive Income Calculator",
    description: "See if your investments can cover your income needs.",
    href: "/tools/passive-income",
    objective: "Plan your path to freedom",
  },
  {
    title: "Freedom Blueprint",
    description:
      "An 8-step questionnaire that turns your Freedom Score into a plan, with a full review of your inputs and assumptions. Free, illustrative and educational. Not financial advice.",
    href: "/tools/freedom-blueprint",
    objective: "Turn insight into a plan",
  },
];

/** Homepage display order of the tool-objective groups. */
export const TOOL_OBJECTIVES = [
  "Know where you stand",
  "Plan your path to freedom",
  "Turn insight into a plan",
] as const;

export const FOOTER_COLUMNS = [
  {
    heading: "Publication",
    links: [
      { label: "Tools & Calculators", href: "/tools" },
      { label: "About", href: "/about" },
      { label: "About Yumi", href: "/my-story" },
      { label: "Wealth Building", href: "/wealth-building" },
      { label: "Contact", href: "/contact" },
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

export interface FreedomStage {
  stage: string;
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}

/**
 * The Freedom Journey — the five-stage spine of the site. Each stage
 * leads to the tool or pillar page where that stage happens.
 */
export const FREEDOM_JOURNEY: FreedomStage[] = [
  {
    stage: "01",
    title: "Calculate",
    description:
      "Get your Freedom Score, Freedom Number and Freedom Age — in minutes, from your own numbers.",
    href: "/tools/freedom-calculator",
    linkLabel: "Calculate your score →",
  },
  {
    stage: "02",
    title: "Understand",
    description:
      "See your net worth and where you stand today, without judgement and without guesswork.",
    href: "/tools/net-worth",
    linkLabel: "Decode your net worth →",
  },
  {
    stage: "03",
    title: "Optimise",
    description:
      "Make your money work harder, and close the gap to financial freedom.",
    href: "/tools/fire",
    linkLabel: "Plan your FIRE number →",
  },
  {
    stage: "04",
    title: "Protect",
    description:
      "Protect what you have built — risk, succession and the generations after you.",
    href: "/wealth-preservation",
    linkLabel: "Explore preservation →",
  },
  {
    stage: "05",
    title: "Design",
    description:
      "Design the life your wealth is for — what is the money for?",
    href: "/life-and-money",
    linkLabel: "Design your life →",
  },
] as const;

export interface RoadmapTool {
  title: string;
}

/**
 * The roadmap — tools still to come, shown as a single line under
 * the live tools on the homepage. Titles only, and never a live
 * pillar name: Wealth Foundations, Wealth Building, FIRE & Freedom,
 * Wealth Optimisation, Wealth Preservation, Life & Money are all
 * live pillars and must not appear here.
 */
export const ROADMAP_TOOLS: RoadmapTool[] = [
  { title: "Portfolio Intelligence" },
  { title: "Insurance & Protection" },
  { title: "Banking & Product Comparisons" },
];

export const FOUNDER_LINE =
  "Yumi shares her personal journey and educational perspectives; this is not financial advice.";

/** Founder's personal Instagram — the "Follow the founder" link used
    on /my-story, /contact and the footer. Distinct from the publication
    account (@mymoneydecoder) in content/socials.json. */
export const FOUNDER_INSTAGRAM_URL =
  "https://www.instagram.com/yumi.moneydecoder";
export const FOUNDER_INSTAGRAM_HANDLE = "@yumi.moneydecoder";

/** Contact email for the site — shown on /contact as a mailto link. */
export const CONTACT_EMAIL = "mymoneydecoder@gmail.com";

export const PILLAR_INTROS: Record<PillarSlug, { title: string; intro: string }> = {
  "wealth-foundations": {
    title: "Wealth Foundations",
    intro:
      "Before portfolios and planning, the foundations: knowing the numbers, a cash buffer, CPF as the base layer, and protection against the events that undo plans. The unglamorous work that makes everything else possible.",
  },
  "wealth-building": {
    title: "Wealth Building",
    intro:
      "How wealth is actually built in Singapore — earning, saving, investing and compounding. Clear, sourced explanations of the systems behind the numbers. Educational reading, not advice.",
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
  "life-and-money": {
    title: "Life & Money",
    intro:
      "Wealth in service of a life — lifestyle design, legacy planning and the question underneath every number: what is the money for? Educational reading, not advice.",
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
  "wealth-foundations": [
    {
      question: "What are wealth foundations?",
      answer:
        "The basics every plan stands on: knowing income, spending, assets and liabilities; a cash buffer for emergencies; CPF as a base layer; and protection against events that undo plans.",
    },
    {
      question: "How large should an emergency fund be?",
      answer:
        "A common framing is three to six months of essential spending in cash, held separately from investments. The right size depends on income stability and dependants.",
    },
    {
      question: "Why does CPF matter for foundations?",
      answer:
        "CPF is the base layer of retirement income for most Singaporeans — CPF LIFE payouts from 65 — so understanding balances and the Full Retirement Sum is part of knowing where you stand.",
    },
  ],
  "wealth-building": [
    {
      question: "How does compounding actually work?",
      answer:
        "Compounding is growth on growth: returns earned in one year themselves earn returns in later years. The effect is small at first and large over decades, which is why time in the market matters more than timing it. Figures in our articles are illustrative, based on stated assumptions.",
    },
    {
      question: "Where should I start building wealth?",
      answer:
        "Start with the foundations: know your numbers, hold a cash buffer, and understand CPF as the base layer. Then invest regularly into a diversified portfolio you can hold through market cycles — the right mix depends on your goals and risk tolerance.",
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
  "life-and-money": [
    {
      question: "What is lifestyle planning?",
      answer:
        "Designing the life wealth is meant to support — where to live, how to spend time, what work means — before choosing the numbers that fund it.",
    },
    {
      question: "What is legacy planning?",
      answer:
        "Deciding, in advance, what wealth should do after you — for family, for causes, for the next generation — and putting the structures in place while you can.",
    },
    {
      question: "Is legacy planning only about money?",
      answer:
        "No. It also covers values, stories and guidance — what the next generation inherits beyond the balance sheet.",
    },
  ],
};
