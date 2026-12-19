/**
 * Site content — navigation, footer, pillars, journey steps and approved
 * copy strings. Content lives here (or in /content/articles), never inside
 * components.
 */
export const SITE_URL = "https://mymoneydecoder.com";
export const SITE_NAME = "MyMoneyDecoder";
export const TAGLINE = "Decode Money. Design Freedom.";
export const SITE_DESCRIPTION =
  "The maths of enough, in Singapore — independent freedom planning for households past the basics, with no product commissions or affiliate links.";

/**
 * Editorial differentiation (2026-12-13) — the four claims that
 * separate this publication from product-led finance content.
 * Every claim is provable on the site today: the editorial policy
 * states no payment for coverage, no sponsored articles and no
 * affiliate or referral links; articles work in CPF/HDB/SRS/T-bill
 * and median-pay terms; paper-vs-spendable separation is the
 * first-million thesis; "Last verified" renders only where a
 * genuine check happened (lib/mdx.ts). One source of truth, reused
 * on the homepage strip, About, article bylines and pillar hubs —
 * change it here, never per surface.
 */
export const EDITORIAL_PROMISE = [
  {
    title: "No product commissions or affiliate links",
    line: "No sponsored articles. No payment for coverage.",
  },
  {
    title: "Singapore maths",
    line: "CPF, HDB, SRS, T-bills and median pay — not imported rules of thumb.",
  },
  {
    title: "Paper vs spendable",
    line: "We separate your home and CPF from money you can actually spend.",
  },
  {
    title: "Honest dates",
    line: "Figures link to sources. “Last verified” appears only when we really checked.",
  },
] as const;

/** One-line form of the promise, for bylines and pillar hubs. */
export const EDITORIAL_PROMISE_LINE =
  "Singapore maths, plain words, no product commissions or affiliate links, figures sourced, examples labelled.";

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
    description: "Build a strong foundation.",
    href: "/wealth-foundations",
  },
  {
    slug: "wealth-building",
    number: "02",
    title: "Wealth Building",
    description: "Grow and compound.",
    href: "/wealth-building",
  },
  {
    slug: "fire-and-freedom",
    number: "03",
    title: "FIRE & Freedom",
    description: "Know your number. Design financial independence.",
    href: "/fire-and-freedom",
  },
  {
    slug: "wealth-optimisation",
    number: "04",
    title: "Wealth Optimisation",
    description: "Make wealth work smarter.",
    href: "/wealth-optimisation",
  },
  {
    slug: "wealth-preservation",
    number: "05",
    title: "Wealth Preservation",
    description: "Protect what you’ve built.",
    href: "/wealth-preservation",
  },
  {
    slug: "life-and-money",
    number: "06",
    title: "Life & Money",
    description: "Align money with life.",
    href: "/life-and-money",
  },
];

/**
 * Main navigation (Website Enhancement spec §2.1) — five labels, each
 * to an existing route, verified: Discover Your Freedom → the Full
 * Freedom Score calculator; Wealth Insights → the articles index; Wealth
 * Tools → the tools index; FIRE & Freedom → the FIRE & Freedom
 * pillar hub; About MyMoneyDecoder → /about. No dropdowns: the five flat links keep
 * the nav (and the mobile menu) clean. The six pillars and every
 * calculator stay out of the main nav as separate links; the logo
 * is the home link. The pillar descriptions above are the spec's
 * short forms (§2.2/§3.4) — canonical for this enhancement.
 */
export const NAV_LINKS = [
  { label: "Score yourself", href: "/tools/freedom-calculator" },
  { label: "Articles", href: "/articles" },
  { label: "Calculators", href: "/tools" },
  { label: "Make work optional", href: "/fire-and-freedom" },
  { label: "About MyMoneyDecoder", href: "/about" },
] as const;

/**
 * Distinct navigation CTA (Website Enhancement spec §2.1): "Start
 * Your Basic Freedom Score". The href is the homepage anchor — the
 * nav renders it as "#basic-freedom-check" on the homepage itself
 * (smooth scroll, no redirect) and "/#basic-freedom-check" from
 * other pages (see components/Nav.tsx).
 */
export const NAV_CTA = {
  label: "See my Freedom Number",
  href: "/#basic-freedom-check",
} as const;

export interface Tool {
  title: string;
  description: string;
  href: string;
  /** Primary pillar for the tool (brief v1.0 §3/§5). */
  pillar: PillarSlug;
}

/**
 * The tools roadmap, simplified (2026-12-13). One main path —
 * See your number → Score yourself → See your full plan, owned by
 * FreedomJourneyStrip — then side calculators grouped by the job
 * they do, one question each. Before this, /tools showed the
 * three steps and then repeated Steps 2–3 in a five-tool list led
 * by a side calculator, and the four article calculators were
 * invisible from the index. No live URL or analytics event
 * changed; overlapping tools are demoted to
 * side quests with their difference stated, not merged away.
 */
export const TOOLS: Tool[] = [
  {
    title: "Freedom Score",
    description: "Step 2 — score yourself: one score from 0 to 100 across five checks, plus your Freedom Number and Freedom Age. About 2 minutes. A score, not yet a plan.",
    href: "/tools/freedom-calculator",
    pillar: "fire-and-freedom",
  },
  {
    title: "Your Freedom plan",
    description:
      "Step 3 — see your full plan: turns your score into a dated plan with what to do first. About 5–8 minutes, 8 short steps. Free, illustrative and educational. Not financial advice.",
    href: "/tools/freedom-blueprint",
    pillar: "life-and-money",
  },
  {
    title: "Net Worth Decoder",
    description: "What you own, what you owe — and how much of it you can actually spend.",
    href: "/tools/net-worth",
    pillar: "wealth-foundations",
  },
  {
    title: "Freedom Number planner",
    description: "FIRE maths, deeper: your Freedom Number, and the year you might reach it.",
    href: "/tools/fire",
    pillar: "fire-and-freedom",
  },
  {
    title: "Passive Income Calculator",
    description: "Could your investments pay your monthly spending?",
    href: "/tools/passive-income",
    pillar: "wealth-optimisation",
  },
];

export interface SideTool {
  /** Proper name, kept for recognition and search. */
  title: string;
  /** The one question it answers, in plain words. */
  job: string;
  href: string;
  /** Analytics tool slug for wealth_tool_click. */
  tool: string;
  time: string;
  /** Set when the calculator lives inside an article. */
  inArticle?: boolean;
}

export interface SideToolGroup {
  heading: string;
  line: string;
  tools: SideTool[];
}

/**
 * Side calculators — optional, one question each, grouped by job.
 * The main three steps are deliberately absent: they are the
 * roadmap above, not items in a list. Article calculators link to
 * their anchor inside the article, where the figures are explained.
 */
export const SIDE_TOOL_GROUPS: SideToolGroup[] = [
  {
    heading: "Know where you stand",
    line: "Paper wealth versus money you can spend.",
    tools: [
      {
        title: "Net Worth Decoder",
        job: "What am I worth — and how much can I actually spend?",
        href: "/tools/net-worth",
        tool: "net-worth",
        time: "About 3 minutes",
      },
    ],
  },
  {
    heading: "When work becomes optional",
    line: "Deeper versions of the Step 1 maths, for one question at a time.",
    tools: [
      {
        title: "Freedom Number planner (FIRE)",
        job: "When could work become a choice?",
        href: "/tools/fire",
        tool: "fire",
        time: "About 3 minutes",
      },
      {
        title: "Income without working calculator",
        job: "Could my investments pay my month?",
        href: "/tools/passive-income",
        tool: "passive-income",
        time: "About 2 minutes",
      },
    ],
  },
  {
    heading: "Singapore decisions",
    line: "Calculators inside the articles, where the figures are explained and sourced.",
    tools: [
      {
        title: "First S$1 million calculator",
        job: "On median pay, when does the spendable million arrive?",
        href: "/articles/how-singaporeans-make-first-million#first-million-calculator",
        tool: "first-million-calculator",
        time: "About 1 minute",
        inArticle: true,
      },
      {
        title: "S$500k cash planner",
        job: "Where should spare cash sit, and what does idle cash cost?",
        href: "/articles/how-to-optimise-500k-cash-singapore#cash-optimiser",
        tool: "cash-optimiser",
        time: "About 2 minutes",
        inArticle: true,
      },
      {
        title: "SRS tax calculator",
        job: "How much tax could an SRS top-up save me?",
        href: "/articles/srs-singapore-2026#srs-calculator-heading",
        tool: "srs-calculator",
        time: "About 3 minutes",
        inArticle: true,
      },
      {
        title: "Living in Johor Bahru calculator",
        job: "What would the RTS Link do to my monthly spending?",
        href: "/articles/rts-link-what-it-means-for-your-money#rts-lifestyle-calculator",
        tool: "rts-lifestyle-calculator",
        time: "About 2 minutes",
        inArticle: true,
      },
    ],
  },
];

export const FOOTER_COLUMNS = [
  {
    heading: "Publication",
    links: [
      { label: "Calculators", href: "/tools" },
      { label: "Articles", href: "/articles" },
      { label: "About", href: "/about" },
      { label: "Six topics", href: "/pillars" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    heading: "Topics",
    links: [
      { label: "Wealth Foundations", href: "/wealth-foundations" },
      { label: "Wealth Building", href: "/wealth-building" },
      { label: "FIRE & Freedom", href: "/fire-and-freedom" },
      { label: "Wealth Optimisation", href: "/wealth-optimisation" },
      { label: "Wealth Preservation", href: "/wealth-preservation" },
      { label: "Life & Money", href: "/life-and-money" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy Policy", href: "/legal/privacy" },
      { label: "Terms of Use", href: "/legal/terms" },
      { label: "Financial Disclaimer", href: "/legal/disclaimer" },
      { label: "Editorial Policy", href: "/legal/editorial-policy" },
      { label: "How the score works", href: "/freedom-score-methodology" },
    ],
  },
] as const;

/** Contact email for the site — shown on /contact as a mailto link. */
export const CONTACT_EMAIL = "mymoneydecoder@gmail.com";

export const PILLAR_INTROS: Record<PillarSlug, { title: string; intro: string }> = {
  "wealth-foundations": {
    title: "Wealth Foundations",
    intro:
      "Know your numbers, hold a cash buffer, treat CPF as the base layer, and protect against events that undo plans — the unglamorous work everything else stands on.",
  },
  "wealth-building": {
    title: "Wealth Building",
    intro:
      "How wealth is built in Singapore — earning, saving, investing and compounding, explained with sourced maths. Educational reading, not advice.",
  },
  "fire-and-freedom": {
    title: "FIRE & Freedom",
    intro:
      "Financial independence as a lifestyle choice — Lean FIRE, Fat FIRE and everything between. What the numbers mean, and what freedom costs.",
  },
  "wealth-optimisation": {
    title: "Wealth Optimisation",
    intro:
      "Portfolios, asset allocation and wealth efficiency from first principles — how approaches work, and what to watch for.",
  },
  "wealth-preservation": {
    title: "Wealth Preservation",
    intro:
      "Protecting what you have built — risk, succession and planning for the next generation. The quiet half of wealth.",
  },
  "life-and-money": {
    title: "Life & Money",
    intro:
      "Wealth in service of a life — lifestyle design, legacy, and the question under every number: what is the money for?",
  },
};

/**
 * "Start here" path per pillar (Journey Phase 3A, 2026-12-15): the
 * recommended reading order, foundations first, ending in the one
 * live tool that acts on it. Article steps reference existing
 * pillar articles by slug (titles/descriptions come from
 * frontmatter, never duplicated here); tool steps reference live
 * TOOLS hrefs only. Every pillar article not on the path still
 * renders below it under "More in …", so no article link is lost.
 */
export type PillarStartStep =
  | { kind: "article"; slug: string; why: string }
  | { kind: "tool"; href: string; why: string };

export const PILLAR_START_HERE: Record<PillarSlug, PillarStartStep[]> = {
  "wealth-foundations": [
    { kind: "article", slug: "wealth-foundations-five-numbers", why: "Start with the five numbers every plan stands on." },
    { kind: "article", slug: "emergency-fund-size-singapore", why: "Size your cash buffer to essential spending." },
    { kind: "tool", href: "/tools/net-worth", why: "See what you own, owe — and can actually spend." },
    { kind: "tool", href: "/tools/freedom-calculator", why: "Score the whole picture across five checks." },
  ],
  "wealth-building": [
    { kind: "article", slug: "how-much-wealth-retire-singapore", why: "Benchmark the month before chasing a headline." },
    { kind: "article", slug: "how-singaporeans-make-first-million", why: "Paper vs spendable — and how the first million is built." },
    { kind: "article", slug: "rich-richer-richest-singapore-2027", why: "Then S$3m and S$5m: compounding, then the portfolio as engine." },
    { kind: "tool", href: "/tools/fire", why: "Put a date on your number." },
  ],
  "fire-and-freedom": [
    { kind: "article", slug: "problem-with-chasing-a-number-financial-freedom", why: "Question the 25× rule before you trust it." },
    { kind: "article", slug: "fat-fire-vs-lean-fire", why: "Choose the month you are actually building towards." },
    { kind: "article", slug: "is-one-million-enough-early-retirement-singapore", why: "Test whether S$1m bridges to CPF LIFE." },
    { kind: "tool", href: "/tools/fire", why: "Run your own number and year." },
  ],
  "wealth-optimisation": [
    { kind: "article", slug: "multi-asset-portfolio-construction", why: "Give each asset a role before picking products." },
    { kind: "article", slug: "how-to-optimise-500k-cash-singapore", why: "Stop idle cash quietly losing ground." },
    { kind: "article", slug: "srs-singapore-2026", why: "Weigh the tax saving against locked-up liquidity." },
    { kind: "tool", href: "/tools/passive-income", why: "Check the income your portfolio could pay." },
  ],
  "wealth-preservation": [
    { kind: "article", slug: "wealth-questions-high-earners-dont-ask-early-enough", why: "Who decides, who receives, which country's rules?" },
    { kind: "tool", href: "/tools/net-worth", why: "List what there is to protect — spendable vs paper." },
    { kind: "tool", href: "/tools/freedom-calculator", why: "Find the gaps across five checks." },
  ],
  "life-and-money": [
    { kind: "article", slug: "lifestyle-and-legacy-planning", why: "Price the life first, then plan the legacy." },
    { kind: "article", slug: "continue-working-after-financial-independence", why: "Work after FI as a choice, not a habit." },
    { kind: "article", slug: "financially-independent-without-a-salary", why: "The practical side: banks, mortgages, no payslip." },
    { kind: "tool", href: "/tools/freedom-blueprint", why: "Turn the life you priced into a dated plan." },
  ],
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
        "Knowing income, spending, assets and liabilities; a cash buffer; CPF as base layer; protection against events that undo plans.",
    },
    {
      question: "How large should an emergency fund be?",
      answer:
        "Three to six months of essential spending in cash, held separately from investments. Income stability and dependants move the right size.",
    },
    {
      question: "Why does CPF matter for foundations?",
      answer:
        "CPF LIFE payouts from 65 form the base layer for most Singaporeans — so balances and the Full Retirement Sum are part of knowing where you stand.",
    },
  ],
  "wealth-building": [
    {
      question: "How does compounding actually work?",
      answer:
        "Growth on growth: returns themselves earn returns in later years. Small at first, large over decades — time in the market beats timing it. Article figures are illustrative, on stated assumptions.",
    },
    {
      question: "Where should I start building wealth?",
      answer:
        "Foundations first — know your numbers, hold a cash buffer, understand CPF. Then invest regularly in a diversified portfolio you can hold through cycles; the mix depends on goals and risk tolerance.",
    },
    {
      question: "Where do the figures in articles come from?",
      answer:
        "Checked against cited sources at writing — CPF Board, IRAS, MAS — and linked in the article so you can verify them.",
    },
  ],
  "fire-and-freedom": [
    {
      question: "What is FIRE?",
      answer:
        "Financial Independence, Retire Early — building enough wealth that work becomes a choice, not a necessity.",
    },
    {
      question: "What is the difference between Lean FIRE and Fat FIRE?",
      answer:
        "Lean FIRE: about S$60,000 a year (S$5,000 a month, roughly S$1.5 million at 25×). Fat FIRE: about S$240,000 a year (roughly S$6 million). Comfortable sits between at S$120,000. Illustrative, not targets.",
    },
    {
      question: "Does FIRE mean stopping work entirely?",
      answer:
        "Not necessarily — for many, independence means choosing work, not ending it.",
    },
  ],
  "wealth-optimisation": [
    {
      question: "What does diversification mean?",
      answer:
        "Spreading wealth across asset classes and geographies so no single holding dominates the outcome.",
    },
    {
      question: "What is asset allocation?",
      answer:
        "The mix of equities, bonds, cash and other asset classes in a portfolio — and how it changes over time.",
    },
    {
      question: "Why does rebalancing matter?",
      answer:
        "Markets move a portfolio from its intended mix; rebalancing reviews and restores it, on a schedule you choose.",
    },
  ],
  "wealth-preservation": [
    {
      question: "What is wealth preservation?",
      answer:
        "Protecting what you have built — managing risk, planning succession, thinking about generations after you.",
    },
    {
      question: "What is succession planning?",
      answer:
        "Deciding in advance how wealth passes on — wills, trusts, clear records — so the transfer reflects your wishes.",
    },
    {
      question: "Is preservation only for the very wealthy?",
      answer:
        "No — anyone with assets, dependants or a business has something worth protecting.",
    },
  ],
  "life-and-money": [
    {
      question: "What is lifestyle planning?",
      answer:
        "Designing the life wealth supports — where to live, how to spend time, what work means — before choosing numbers to fund it.",
    },
    {
      question: "What is legacy planning?",
      answer:
        "Deciding what wealth should do after you — family, causes, next generation — and setting up structures while you can.",
    },
    {
      question: "Is legacy planning only about money?",
      answer:
        "No — values, stories and guidance are part of what the next generation inherits.",
    },
  ],
};
