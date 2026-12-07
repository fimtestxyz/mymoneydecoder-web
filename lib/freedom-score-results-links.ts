/**
 * Pillar + further-reading links for the results "moves" (WP1, spec
 * 4.2/4.3 first cut).
 *
 * Pure mapping: dimension → pillar hub + one or two existing articles
 * or tools. Every href below is a verified existing route — a pillar
 * hub from content/site.ts, a tool from the same list, or an article
 * whose frontmatter slug exists in content/articles/*.mdx. No invented
 * links, no placeholders. If a pillar has no fitting article, the
 * move links the pillar hub only.
 *
 * The emergency-fund article's own pillar is wealth-foundations; it
 * is linked here as a resilience/liquidity reading under the Wealth
 * Preservation move and is never labelled a wealth-preservation
 * article — its link label is its own title.
 */
import type { DimensionResult } from "./freedom-score-v2";

export interface ResultsMoveResource {
  href: string;
  /** Exact frontmatter title (article) or TOOLS title (tool). */
  label: string;
  kind: "article" | "tool";
}

export interface ResultsMoveLinks {
  dimensionId: DimensionResult["id"];
  pillarHref: string;
  pillarLabel: string;
  resources: ResultsMoveResource[];
}

const LINKS: Record<DimensionResult["id"], ResultsMoveLinks> = {
  "financial-progress": {
    dimensionId: "financial-progress",
    pillarHref: "/fire-and-freedom",
    pillarLabel: "FIRE & Freedom",
    resources: [
      {
        href: "/articles/problem-with-chasing-a-number-financial-freedom",
        label: "The Problem With Chasing a Number for Financial Freedom",
        kind: "article",
      },
      {
        href: "/tools/fire",
        label: "FIRE & Freedom Planner",
        kind: "tool",
      },
    ],
  },
  "passive-income": {
    dimensionId: "passive-income",
    pillarHref: "/fire-and-freedom",
    pillarLabel: "FIRE & Freedom",
    resources: [
      {
        href: "/tools/passive-income",
        label: "Passive Income Calculator",
        kind: "tool",
      },
      {
        href: "/articles/fat-fire-vs-lean-fire",
        label: "Fat FIRE vs Lean FIRE: Which Lifestyle Are You Building Towards?",
        kind: "article",
      },
    ],
  },
  resilience: {
    dimensionId: "resilience",
    pillarHref: "/wealth-preservation",
    pillarLabel: "Wealth Preservation",
    resources: [
      {
        href: "/articles/emergency-fund-size-singapore",
        label: "How Big Should an Emergency Fund Be in Singapore?",
        kind: "article",
      },
    ],
  },
  accumulation: {
    dimensionId: "accumulation",
    pillarHref: "/wealth-building",
    pillarLabel: "Wealth Building",
    resources: [
      {
        href: "/articles/how-much-wealth-retire-singapore",
        label: "How Much Wealth Do You Need to Retire Comfortably in Singapore?",
        kind: "article",
      },
    ],
  },
  flexibility: {
    dimensionId: "flexibility",
    pillarHref: "/life-and-money",
    pillarLabel: "Life & Money",
    resources: [
      {
        href: "/articles/financially-independent-without-a-salary",
        label:
          "Financially Independent, But Financially Invisible? The Hidden Challenges of Living Without a Monthly Salary",
        kind: "article",
      },
    ],
  },
};

/** Pillar + further-reading links for one results move. */
export function resultsMoveLinksFor(
  dimensionId: DimensionResult["id"],
): ResultsMoveLinks {
  return LINKS[dimensionId];
}
