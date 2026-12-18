/**
 * Cash rate comparison snapshot for the S$500,000 cash article.
 *
 * Rates checked 10 Dec 2026 (T-bill/SC updated 17 Dec, GXS 1.20%
 * promo to 31 Jan 2027 added 18 Dec) against official provider / MAS / SDIC
 * pages where possible. HL Bank's 6-month rate (2.35%) was confirmed
 * via rate trackers reading HL Bank's own page on 10 Dec 2026 — the
 * official page's rate table is not exposed in text — so it is
 * labelled as a secondary-source figure wherever it appears.
 *
 * Products are grouped like-for-like by access and term. Groups are
 * NOT ranked against each other: an instant-access conditional rate,
 * a locked fixed deposit and a projected fund yield are different
 * promises, and the headline number alone does not compare them.
 * The digital-banks group also holds the big-bank fresh-funds
 * promos: like the digital banks they ask for no salary or spend,
 * and their rates are temporary.
 *
 * This is a dated educational snapshot, not a recommendation. Rates,
 * caps and conditions change without notice — always check the
 * provider's current terms before moving money.
 */

export const CASH_RATES_CHECKED_LABEL = "Checked 10 Dec 2026 · updated 17–18 Dec";
export const CASH_RATES_ARTICLE_URL =
  "https://mymoneydecoder.com/articles/how-to-optimise-500k-cash-singapore";

export interface CashRateRow {
  /** Provider + product, short enough for the share card. */
  name: string;
  /** Headline rate as displayed, e.g. "2.75% EIR". */
  rate: string;
  /** Cap / minimum / key conditions, one short line. */
  detail: string;
  /** Provider page for this rate (frontmatter source of the S$500k
      cash article) — rendered as a link in CashRateComparison. */
  href: string;
}

export interface CashRateGroup {
  id: string;
  title: string;
  /** Access + protection line for the group. */
  note: string;
  rows: CashRateRow[];
}

export const CASH_RATE_GROUPS: CashRateGroup[] = [
  {
    id: "instant-access",
    title: "Big-bank savings — conditional bonus rates",
    note: "Reachable any day. SDIC-insured to S$100,000 per bank. Bonus rates need monthly homework.",
    rows: [
      {
        name: "OCBC 360",
        rate: "2.75% EIR",
        detail: "First S$100k · Salary + Save + Spend. 5.25% needs Insure + Invest too.",
        href: "https://www.ocbc.com/personal-banking/deposits/360-savings-account",
      },
      {
        name: "DBS Multiplier",
        rate: "2.10%",
        detail: "First S$100k · income + 2 categories, lowest tier. Up to 4.10% at S$30k+ transactions.",
        href: "https://www.dbs.com.sg/personal/landing/dbs-multiplier/",
      },
      {
        name: "UOB One",
        rate: "1.90% EIR",
        detail: "On S$150k · salary + S$500 card spend. 3.40% is only the top S$25k slice.",
        href: "https://www.uob.com.sg/assets/web-resources/personal/pdf/save/everyday-accounts/revision-of-interest-rates-for-uob-one-account.pdf",
      },
      {
        name: "Standard Chartered Bonus$aver",
        rate: "1.85% EIR",
        detail:
          "First S$100k · Salary S$3k + S$1k spend. 5.85% needs Invest + Insure too (6 mo); 7.35% incl. sign-up bonus to 1 Feb 2027.",
        href: "https://www.sc.com/sg/save/current-accounts/saveandinvest/",
      },
      {
        name: "Standard Chartered Wealth $aver",
        rate: "0.40%",
        detail:
          "Priority Banking · S$200k–<S$1.5m AUM, first S$2m · no salary/spend. Up to 3.80% new-to-deposits (existing 3.30%) with Wealth Booster + rolling top-up promo (3–6 mo).",
        href: "https://www.sc.com/sg/wealth$aver/",
      },
      {
        name: "HSBC Everyday Global",
        rate: "1.76% EIR",
        detail:
          "First S$100k · Salary S$5k + S$1k transactions. 6.01% needs Invest + Insure + home loan. Dec promo to 2.10% to 31 Mar 2027.",
        href: "https://www.hsbc.com.sg/accounts/products/everyday-global/",
      },
      {
        name: "Citi Interest Booster (Citi Plus)",
        rate: "1.70%",
        detail:
          "First S$50k · 1.50% base + S$500 card spend. Up to 4.0% needs Invest + Insure + home loan. Min TRB S$15k. No salary mission.",
        href: "https://www.citibank.com.sg/personal-banking/deposits/savings-account/pdf/citi-interest-booster-terms-and-conditions.pdf",
      },
      {
        name: "Bank of China SmartSaver",
        rate: "1.20% EIR",
        detail:
          "First S$100k · Salary S$3k + S$750 card spend. 4.60% needs wealth product (6 mo). Min avg balance S$1,500 for bonus.",
        href: "https://www.boc.cn/sg/pbservice/pb1/202212/t20221230_22348761.html",
      },
      {
        name: "Maybank SaveUp",
        rate: "1.00% bonus",
        detail:
          "First S$50k · Salary + S$500 card spend (2 of 9 products) · bonus 1.00%, ≈S$623/yr incl. base (≈1.25% all-in). 3+ products: 3.08% bonus EIR on S$75k ≈ S$2,514/yr incl. base (≈3.35% all-in). Base tiers 0.19–0.31%.",
        href: "https://sslsecure.maybank.com.sg/scripts/mbb_rates_savings.jsp",
      },
    ],
  },
  {
    id: "digital-banks",
    title: "Digital banks & fresh-funds promos — no salary, no spend",
    note: "Instant access. SDIC-insured to S$100,000 per bank. Low monthly homework — but promo rates expire, so check the end date.",
    rows: [
      {
        name: "GXS Saving Pockets",
        rate: "1.20% promo",
        detail: "Promo to 31 Jan 2027, eligible customers · standard 1.08% · Main 0.88% · no lock-in or monthly tasks.",
        href: "https://www.gxs.com.sg/savings-account",
      },
      {
        name: "MariBank Savings",
        rate: "1.48%",
        detail: "0.88% base + 0.40% ShopeeVIP + 0.20% salary · promo to 30 Jun 2027. New users: 3.08% only first 30 days. Salary +0.40% from 1 Jan 2027: 1.68% ongoing, 3.28% new users.",
        href: "https://www.maribank.sg/promo/mari-savings-account-bonus-interest-promotion",
      },
      {
        name: "Trust Flex",
        rate: "Up to 2.40%",
        detail: "First S$1.2m · 0.05% base + choose 3 monthly scoops. Top rate needs an approved card referral that month; Zen is flat 0.40%.",
        href: "https://trustbank.sg/savings-account/",
      },
      {
        name: "GXS Boost Pocket",
        rate: "1.50–2.00%",
        detail: "Locked 3–18 months · 3m 1.50%, 12m 1.75%, 18m 2.00% if held to maturity.",
        href: "https://www.gxs.com.sg/savings-account",
      },
      {
        name: "Standard Chartered e$aver",
        rate: "1.60–2.30% promo",
        detail:
          "Incremental fresh funds to S$2m · Dec 1.60% → Feb 1.80% (2.30% with wealth) · fund by 31 Dec 2026, ends 28 Feb 2027, then 0.05%.",
        href: "https://www.sc.com/sg/save/savings-accounts/esaver/",
      },
      {
        name: "Maybank iSAVvy",
        rate: "2.20% promo",
        detail:
          "Incremental ADB ≥S$20k vs Oct 2026 · 1 Nov 2026–31 Jan 2027 · no salary/spend. Board rate 0.38% (0.42% eff. ≥S$100k).",
        href: "https://www.maybank2u.com.sg/eb/2026/privilege/nov-web.html",
      },
      {
        name: "CIMB FastSaver",
        rate: "Up to 3.20%",
        detail:
          "First S$25k · Dec fresh-funds bonus +1.20% (≥S$10k by 31 Dec 2026, to Feb 2027) + salary 0.50% + card 1.00% (bonus terms to 31 Dec 2026). Base 0.50–1.58%.",
        href: "https://www.cimb.com.sg/content/dam/cimbsg/personal/document/tnc/accounts/2026/tncs-casa-bonus-interest.pdf",
      },
      {
        name: "Citi MaxiGain",
        rate: "Up to 2.41%",
        detail:
          "First S$100k · step-up +0.20%/mo for holding/growing lowest balance; 2.41% at the top, year-1 avg ≈1.31%. No salary or spend.",
        href: "https://www.citibank.com.sg/personal-banking/deposits/savings-account/citi-maxigain-savings-account",
      },
    ],
  },
  {
    id: "fixed-deposits",
    title: "Fixed deposits — locked to maturity",
    note: "Early withdrawal can cost interest. SDIC-insured to S$100,000 per bank, aggregated.",
    rows: [
      {
        name: "HL Bank · 6 months",
        rate: "2.35%",
        detail: "Min S$10k online. 12-month 2.20%. †Secondary source — confirmed 2.35% as of 10 Dec 2026 via trackers reading HL Bank's own page.",
        href: "https://www.hlbank.com.sg/en/personal-banking/promotions/fixed-deposit-promotion-2026.html",
      },
      {
        name: "CIMB · 12 months",
        rate: "2.30%",
        detail: "Min S$10k · online promo from 1 Dec 2026.",
        href: "https://www.cimb.com.sg/en/personal/banking-with-us/accounts/fixed-deposit/cimb-sgd-fixed-deposit-account.html",
      },
      {
        name: "RHB · 12 months",
        rate: "2.30%",
        detail: "Min S$20k · Personal Banking promo.",
        href: "https://rhbgroup.com.sg/personal/promotions/fixed-deposit-campaign.html",
      },
      {
        name: "OCBC · 12 months",
        rate: "1.95%",
        detail: "Min S$20k · online, fresh funds.",
        href: "https://www.ocbc.com/personal-banking/deposits/fixed-deposit-account",
      },
      {
        name: "UOB · 12 months",
        rate: "1.70%",
        detail: "Min S$10k · fresh funds, promo to 31 Dec 2026.",
        href: "https://www.uob.com.sg/personal/save/fixed-deposits/singapore-dollar-fixed-deposit.page",
      },
      {
        name: "Standard Chartered · 4 months",
        rate: "1.90%",
        detail: "Min S$25k fresh funds, place by 23 Dec 2026 · Priority 2.20%, Priority Private 2.30% · early withdrawal at bank's discretion.",
        href: "https://www.sc.com/sg/td/",
      },
      {
        name: "DBS/POSB board",
        rate: "0.05%",
        detail: "At S$20k+ total FD. The 1.00% board rate is only below S$20k.",
        href: "https://www.dbs.com.sg/personal/rates-online/sgdfd.page",
      },
    ],
  },
  {
    id: "government",
    title: "Government — T-bills & Singapore Savings Bonds",
    note: "Backed by the Singapore Government. Not bank deposits, so SDIC does not apply.",
    rows: [
      {
        name: "6-month T-bill BS26125F",
        rate: "2.18%",
        detail: "Cut-off yield, auction 17 Dec 2026 · min S$1k · issued 22 Dec 2026, matures 22 Jun 2027, no early redemption at par.",
        href: "https://ask.gov.sg/mas/questions/clx8ktirr005tryoz2yzyrvl6",
      },
      {
        name: "SSB SBJAN27",
        rate: "1.87% yr 1",
        detail: "2.22% 10-yr average · apply by 9pm 28 Dec 2026 · next issue SBFEB27 rates announced 4 Jan 2027 · min S$500, cap S$200k · redeem monthly, S$2 fee.",
        href: "https://eservices.mas.gov.sg/ssb/calculator",
      },
    ],
  },
  {
    id: "cash-management",
    title: "Cash management — managed accounts, not deposits",
    note: "Provider target/projected returns, not guaranteed and not ours. Not SDIC-covered. Withdrawal timing varies.",
    rows: [
      {
        name: "Chocolate Finance",
        rate: "2.2% / 1.9% target",
        detail:
          "First S$20k / next S$130k · top-up support on first S$150k to 30 Jun 2027 or S$2.5b AUM · no lock-in.",
        href: "https://www.chocolatefinance.com/about-us",
      },
      {
        name: "StashAway Simple",
        rate: "1.7% projected",
        detail: "Net of fees, updated 6 Nov 2026 · no lock-in stated.",
        href: "https://www.stashaway.sg/simple",
      },
      {
        name: "Endowus Cash Smart Secure",
        rate: "1.4% projected",
        detail: "After fees, as of 31 Oct 2026 · min S$1k first investment.",
        href: "https://endowus.com/cash-smart",
      },
    ],
  },
  {
    id: "broker-cash-sweeps",
    title: "Broker cash sweeps — idle trading cash",
    note: "Money-market funds, not deposits. Yields float — a past 7-day yield is not a future return; not SDIC-covered. Promo coupons are separate and capped.",
    rows: [
      {
        name: "moomoo Cash Plus",
        rate: "1.60–1.61% 7-day",
        detail:
          "Fullerton SGD Liquidity (T+0) / SGD Cash (T+1) · last 7-day yield checked 10 Dec 2026 · from S$0.01, $0 subscription/redemption fees.",
        href: "https://fund-upgrowth.sg.moomoo.com/fego/cashpluspage",
      },
      {
        name: "Longbridge Cash Plus",
        rate: "SGD yield not stated",
        detail:
          "Auto-sweeps to iFAST SGD Enhanced Liquidity Fund · “up to 3.71%” spans SGD+USD funds, not an SGD rate · fund returned 1.28% over 1 yr to 30 Oct 2026 · to bank within 3 business days.",
        href: "https://longbridge.com/sg/cash-plus",
      },
    ],
  },
];

export const CASH_RATES_CAVEAT =
  "Educational snapshot — rates checked 10 Dec 2026, T-bill/SC updated 17 Dec, GXS promo added 18 Dec; not a recommendation. Several December promotions expire 31 Dec 2026; rates change, so check current terms, caps and conditions before moving money.";

export const CASH_RATES_SOURCE_LINE =
  "Sources: official provider, MAS and SDIC pages checked 10 Dec 2026, updated 17–18 Dec 2026 (†HL Bank via secondary trackers checked 10 Dec 2026).";

/**
 * Instagram carousel model: the same snapshot as ten 4:5 portrait
 * slides (1080×1350 export). Slide content derives from
 * CASH_RATE_GROUPS so the in-article carousel, the exported PNGs
 * and the accessible table can never drift apart.
 */
export const IG_SLIDE_WIDTH = 1080;
export const IG_SLIDE_HEIGHT = 1350;

export type CashRateSlide =
  | { kind: "cover"; id: "cover" }
  | {
      kind: "group";
      id: string;
      /** Short IG eyebrow, e.g. "01 · Instant access". */
      eyebrow: string;
      /** Short IG headline; the full group title stays in the table. */
      headline: string;
      group: CashRateGroup;
    }
  | { kind: "takeaway"; id: "takeaway" };

const GROUP_SLIDE_HEADINGS: Record<
  string,
  { eyebrow: string; headline: string }
> = {
  "instant-access": {
    eyebrow: "01 · Big-bank savings",
    headline: "Bonus rates, monthly homework",
  },
  "digital-banks": {
    eyebrow: "02 · Digital banks & promos",
    headline: "Simple parking, expiring rates",
  },
  "fixed-deposits": {
    eyebrow: "03 · Fixed deposits",
    headline: "Locked in, rate fixed",
  },
  government: {
    eyebrow: "04 · Government",
    headline: "T-bills & Savings Bonds",
  },
  "cash-management": {
    eyebrow: "05 · Cash management",
    headline: "Managed accounts, not deposits",
  },
  "broker-cash-sweeps": {
    eyebrow: "06 · Broker cash sweeps",
    headline: "Idle trading cash at work",
  },
};

/**
 * The two densest groups are split across two slides each so every
 * row's detail can be shown in full: instant-access (9 rows) 5 + 4
 * and digital-banks (8 rows) 4 + 4. The split is slide-only — the
 * six CASH_RATE_GROUPS above, and the accessible table built from
 * them, are unchanged. A split slide shares its group's id, title
 * and note and carries only its half of the rows; the second half
 * is marked "(continued)" in its eyebrow.
 */
const SPLIT_AFTER: Record<string, number> = {
  "instant-access": 5,
  "digital-banks": 4,
};

export const CASH_RATE_SLIDES: CashRateSlide[] = [
  { kind: "cover", id: "cover" },
  ...CASH_RATE_GROUPS.flatMap((group) => {
    const heading = GROUP_SLIDE_HEADINGS[group.id];
    const splitAfter = SPLIT_AFTER[group.id];
    if (splitAfter === undefined) {
      return [
        {
          kind: "group" as const,
          id: group.id,
          eyebrow: heading.eyebrow,
          headline: heading.headline,
          group,
        },
      ];
    }
    return [0, 1].map((half) => ({
      kind: "group" as const,
      id: `${group.id}-${half + 1}`,
      eyebrow:
        half === 0 ? heading.eyebrow : `${heading.eyebrow} (continued)`,
      headline: heading.headline,
      group: {
        ...group,
        rows:
          half === 0
            ? group.rows.slice(0, splitAfter)
            : group.rows.slice(splitAfter),
      },
    }));
  }),
  { kind: "takeaway", id: "takeaway" },
];

export function cashRateSlideFileName(index: number): string {
  return `mymoneydecoder-cash-rates-2026-12-10-slide-${index + 1}-of-${CASH_RATE_SLIDES.length}.png`;
}

/**
 * What a rate means in dollars on a round sum, for the article's
 * worked examples. Simple interest, before tax/fees/conditions.
 */
export function annualInterestExample(
  principal: number,
  ratePercent: number,
): number {
  return Math.round((principal * ratePercent) / 100);
}
