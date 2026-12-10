/**
 * Cash rate comparison snapshot for the S$500,000 cash article.
 *
 * Rates checked 10 Dec 2026 against official provider / MAS / SDIC
 * pages where possible. HL Bank's 6-month rate was not exposed on
 * its official pages, so it is labelled as a secondary-source figure
 * (rate trackers checked 9 Dec 2026) wherever it appears.
 *
 * Products are grouped like-for-like by access and term. Groups are
 * NOT ranked against each other: an instant-access conditional rate,
 * a locked fixed deposit and a projected fund yield are different
 * promises, and the headline number alone does not compare them.
 *
 * This is a dated educational snapshot, not a recommendation. Rates,
 * caps and conditions change without notice — always check the
 * provider's current terms before moving money.
 */

export const CASH_RATES_CHECKED_LABEL = "Checked 10 Dec 2026";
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
    ],
  },
  {
    id: "digital-banks",
    title: "Digital banks — simpler, still conditional",
    note: "Instant access. SDIC-insured to S$100,000 per bank. Separate ongoing rates from temporary bonuses.",
    rows: [
      {
        name: "GXS Saving Pockets",
        rate: "1.20% promo",
        detail: "No lock-in or monthly tasks · limited-time to 31 Jan 2027† · account cap in app (S$95k reported). Main Account 0.88%.",
        href: "https://www.gxs.com.sg/savings-account",
      },
      {
        name: "MariBank Savings",
        rate: "1.48%",
        detail: "0.88% base + 0.40% ShopeeVIP + 0.20% salary · promo to 30 Jun 2027. New users: 3.08% only first 30 days.",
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
        detail: "Min S$10k online. †Secondary source — see sources.",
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
        name: "6-month T-bill BS26124E",
        rate: "2.09%",
        detail: "Cut-off yield, auction 3 Dec 2026 · min S$1k · matures 8 Jun 2027, no early redemption at par.",
        href: "https://ask.gov.sg/mas/questions/clx8ktirr005tryoz2yzyrvl6",
      },
      {
        name: "SSB SBJAN27",
        rate: "1.87% yr 1",
        detail: "2.22% 10-yr average · apply by 28 Dec 2026 · min S$500, cap S$200k · redeem monthly, S$2 fee.",
        href: "https://eservices.mas.gov.sg/ssb/calculator",
      },
    ],
  },
  {
    id: "cash-management",
    title: "Cash management — managed accounts, not deposits",
    note: "Target/projected returns, not guaranteed. Not SDIC-covered. Withdrawal timing varies.",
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
    note: "Money-market funds, not deposits. Yields float; not SDIC-covered. Promo coupons are separate and capped.",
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
  "Educational snapshot, not a recommendation. Rates change — check current terms, caps and conditions before moving money.";

export const CASH_RATES_SOURCE_LINE =
  "Sources: official provider, MAS and SDIC pages checked 10 Dec 2026 (†HL Bank and GXS promo end/cap via secondary trackers checked 9 Dec 2026).";

/**
 * Instagram carousel model: the same snapshot as eight 4:5 portrait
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
    eyebrow: "02 · Digital banks",
    headline: "GXS, MariBank & Trust",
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

export const CASH_RATE_SLIDES: CashRateSlide[] = [
  { kind: "cover", id: "cover" },
  ...CASH_RATE_GROUPS.map((group) => ({
    kind: "group" as const,
    id: group.id,
    eyebrow: GROUP_SLIDE_HEADINGS[group.id].eyebrow,
    headline: GROUP_SLIDE_HEADINGS[group.id].headline,
    group,
  })),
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
