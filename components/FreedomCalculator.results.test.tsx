/**
 * Freedom Calculator results — WP1 render tests.
 *
 * The extracted results pieces are tested directly with a canned
 * engine result (Scenario C, affluent investor, score 94): the six
 * FI classifications, the score ring, the reframed insights, and the
 * pillar/article/tool links. Rendered with react-dom/server so no
 * browser is needed; none of these components use next/link.
 *
 * The full FreedomCalculator wizard is NOT rendered here (it needs
 * the app router); the headless check covers the integrated page.
 */
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import {
  calculateFreedomScoreV2,
  FI_CLASSIFICATION_LABELS,
  type FreedomScoreV2Inputs,
} from "@/lib/freedom-score-v2";
import {
  keyFactorsFor,
  nextStepsFor,
} from "@/lib/freedom-score-results";
import { resultsMoveLinksFor } from "@/lib/freedom-score-results-links";
import ScoreRing from "./calculator/ScoreRing";
import FiProfileSection from "./calculator/FiProfileSection";
import ResultsInsights from "./calculator/ResultsInsights";
import { PILLARS, TOOLS } from "@/content/site";
import { getAllArticleMeta } from "@/lib/mdx";

/** Scenario C fixture — copied from lib/freedom-score-v2.test.ts. */
function baseInputs(
  overrides: Partial<FreedomScoreV2Inputs> = {},
): FreedomScoreV2Inputs {
  return {
    currentAge: 40,
    targetFreedomAge: 55,
    longevityAge: 90,
    annualIncomeAfterTax: null,
    annualRetirementExpenses: null,
    annualEssentialExpenses: null,
    annualCurrentExpenses: null,
    cash: null,
    savings: null,
    fixedDeposits: null,
    otherLiquidDeposits: null,
    sgStocks: null,
    overseasStocks: null,
    etfs: null,
    reits: null,
    bonds: null,
    unitTrusts: null,
    otherMarketableSecurities: null,
    cpf: {
      oa: null,
      sa: null,
      ra: null,
      ma: null,
      lifeMonthlyPayout: null,
      lifeCommencementAge: null,
    },
    properties: [],
    otherAssets: null,
    otherLiabilities: null,
    monthlyDebtPayments: null,
    bankInterest: null,
    bondInterest: null,
    sustainableDividends: null,
    sustainableReitDistributions: null,
    otherRecurringPassiveIncome: null,
    grossDistributions: null,
    returnOfCapital: null,
    withdrawalRate: 0.04,
    realReturnBeforeFreedom: 0.03,
    scenarioIncomes: {},
    selectedScenario: "complete-retirement",
    ...overrides,
  };
}

const scenarioCInputs = baseInputs({
  currentAge: 50,
  annualIncomeAfterTax: 300_000,
  annualCurrentExpenses: 200_000,
  annualRetirementExpenses: 150_000,
  annualEssentialExpenses: 120_000,
  cash: 200_000,
  savings: 300_000,
  fixedDeposits: 500_000,
  sgStocks: 800_000,
  overseasStocks: 700_000,
  etfs: 600_000,
  reits: 200_000,
  bonds: 200_000,
  cpf: {
    oa: 200_000,
    sa: 120_000,
    ra: 0,
    ma: 80_000,
    lifeMonthlyPayout: null,
    lifeCommencementAge: null,
  },
  properties: [
    {
      type: "investment",
      marketValue: 1_200_000,
      mortgageOutstanding: 300_000,
      monthlyGrossRent: 5_000,
      monthlyOperatingExpenses: 1_500,
    },
  ],
  otherAssets: 50_000,
  otherLiabilities: 0,
  monthlyDebtPayments: 2_000,
  bankInterest: 20_000,
  sustainableDividends: 60_000,
  sustainableReitDistributions: 25_000,
  grossDistributions: 40_000,
  returnOfCapital: 15_000,
  scenarioIncomes: { "complete-retirement": 0 },
});

// React inserts <!-- --> between adjacent text/expression nodes in
// SSR output, so strip comments before asserting on joined text.
const clean = (html: string) => html.replace(/<!-- -->/g, "");

const scenarioCResult = calculateFreedomScoreV2(scenarioCInputs);
const emptyResult = calculateFreedomScoreV2(baseInputs({}));

describe("ScoreRing", () => {
  it("shows the score and band label, with an accessible name", () => {
    const html = clean(
      renderToString(
        <ScoreRing
          score={scenarioCResult.score.total}
          bandLabel={scenarioCResult.score.band.label}
        />,
      ),
    );
    expect(scenarioCResult.score.total).toBe(94);
    expect(html).toContain("94");
    expect(html).toContain("Financially Strong");
    expect(html).toContain('aria-label="Your Freedom Score 94 out of 100"');
    expect(html).toContain('role="img"');
  });
});

describe("FiProfileSection", () => {
  it("renders all six classifications with correct statuses and evidence", () => {
    const html = clean(
      renderToString(
        <FiProfileSection
          fiProfile={scenarioCResult.fiProfile}
          annualRetirementExpenses={150_000}
          sustainablePassiveIncome={
            scenarioCResult.passiveIncome.sustainablePassiveIncome
          }
          targetFreedomAge={55}
        />,
      ),
    );
    // Every classification label and its engine status, in spec order.
    const expected: [string, string][] = [
      ["Capital-based FI", "In Progress"],
      ["Passive Income FI", "In Progress"],
      ["Coast FI", "Achieved"],
      ["Partial FI", "In Progress"],
      ["Work-optional FI", "Achieved"],
      ["Financial Resilience", "Achieved"],
    ];
    for (const [label, status] of expected) {
      expect(html).toContain(label);
      expect(html).toContain(status);
    }
    // Status labels come from the engine's label map, never invented.
    for (const c of scenarioCResult.fiProfile.classifications) {
      expect(html).toContain(FI_CLASSIFICATION_LABELS[c.status]);
      expect(html).toContain(c.reason);
    }
    // Evidence from the existing engine fields, S$ formatted.
    expect(html).toContain("S$3,500,000");
    expect(html).toContain("S$3,750,000");
    expect(html).toContain(
      "S$250,000 more accessible capital would close the gap.",
    );
    expect(html).toContain("98%");
    expect(html).toContain("100.0 months");
    expect(html).toContain(
      "That is at or before your target freedom age of 55.",
    );
    // More than one classification achieved at once — no single verdict.
    expect(html).not.toContain("financially independent overall");
  });

  it("shows Insufficient Information when inputs are missing", () => {
    const html = clean(
      renderToString(
        <FiProfileSection
          fiProfile={emptyResult.fiProfile}
          annualRetirementExpenses={null}
          sustainablePassiveIncome={null}
          targetFreedomAge={55}
        />,
      ),
    );
    expect(html).toContain("Insufficient Information");
    expect(
      emptyResult.fiProfile.classifications.every(
        (c) => c.status === "insufficient-information",
      ),
    ).toBe(true);
  });
});

describe("nextStepsFor reframe", () => {
  it("titles are conditional observations, never the old imperatives", () => {
    const titles = nextStepsFor(scenarioCResult).map((s) => s.title);
    expect(titles).toEqual([
      "Savings rate below the 50% reference",
      "Accessible capital below your Freedom Number",
      "Recurring income below desired spending",
    ]);
    const joined = titles.join(" | ");
    for (const old of [
      "Close the gap to your Freedom Number",
      "Grow the share of spending that recurring income covers",
      "Strengthen your liquid reserves",
      "Review the gap between income and spending",
      "Check your flexibility under different ways of working",
    ]) {
      expect(joined).not.toContain(old);
    }
  });
});

describe("ResultsInsights", () => {
  it("frames strengths, main gap and next opportunity from the result", () => {
    const html = clean(
      renderToString(
        <ResultsInsights
          result={scenarioCResult}
          keyFactors={keyFactorsFor(scenarioCResult)}
          nextSteps={nextStepsFor(scenarioCResult)}
        />,
      ),
    );
    expect(html).toContain("What your score is saying");
    expect(html).toContain("Your financial strengths");
    expect(html).toContain("Resilience");
    expect(html).toContain("Your main financial gap");
    expect(html).toContain("Accumulation");
    expect(html).toContain("Your next opportunity");
    expect(html).toContain("Savings rate below the 50% reference");
    // The old key-factors heading is gone.
    expect(html).not.toContain("3 key factors behind your score");
  });
});

describe("resultsMoveLinksFor", () => {
  it("every move links only to verified existing routes", () => {
    const pillarHrefs = new Set(PILLARS.map((p) => p.href));
    const toolHrefs = new Set(TOOLS.map((t) => t.href));
    const articleHrefs = new Set(
      getAllArticleMeta().map((a) => `/articles/${a.slug}`),
    );
    const dimensionIds = [
      "financial-progress",
      "passive-income",
      "resilience",
      "accumulation",
      "flexibility",
    ] as const;
    for (const id of dimensionIds) {
      const links = resultsMoveLinksFor(id);
      expect(pillarHrefs.has(links.pillarHref)).toBe(true);
      expect(links.resources.length).toBeGreaterThanOrEqual(1);
      for (const r of links.resources) {
        if (r.kind === "tool") expect(toolHrefs.has(r.href)).toBe(true);
        else expect(articleHrefs.has(r.href)).toBe(true);
      }
    }
    // Spot-check the exact mapping (pillar + resource per dimension).
    expect(resultsMoveLinksFor("resilience")).toEqual({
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
    });
    expect(resultsMoveLinksFor("accumulation").pillarHref).toBe(
      "/wealth-building",
    );
    expect(resultsMoveLinksFor("flexibility").pillarHref).toBe(
      "/life-and-money",
    );
  });
});
