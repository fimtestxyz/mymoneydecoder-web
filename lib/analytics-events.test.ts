// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from "vitest";
import {
  BASIC_FREEDOM_CHECK_TYPE,
  BASIC_FREEDOM_CHECK_VERSION,
  trackArticleClick,
  trackBasicFreedomCheckBlueprintClick,
  trackCalculatorView,
  trackFreedomCheckAssumptionsExpanded,
  trackFreedomCheckComplete,
  trackFreedomCheckFirstInput,
  trackFreedomCheckFundingSelected,
  trackFreedomCheckInputsComplete,
  trackFreedomCheckLifestyleSelected,
  trackFreedomCheckPathwayView,
  trackFreedomCheckResultView,
  trackFreedomCheckStart,
  trackFreedomCalculatorCompleted,
  trackFreedomCalculatorStarted,
  trackFreedomScoreCtaClick,
  trackFullFreedomScoreClick,
  trackHouseholdScenarioSelect,
  trackInflationAssumptionChange,
  trackRelatedArticleClick,
  trackHomepageView,
  trackPillarClick,
  trackWealthToolClick,
} from "./analytics";

type DataLayerPush = Record<string, unknown>;

function dataLayer(): DataLayerPush[] {
  return (window as unknown as { dataLayer: DataLayerPush[] }).dataLayer;
}

beforeEach(() => {
  (window as unknown as { dataLayer: DataLayerPush[] }).dataLayer = [];
});

describe("Website Enhancement §6.4 events", () => {
  it("trackHomepageView pushes homepage_view with no parameters", () => {
    trackHomepageView();
    expect(dataLayer()).toEqual([{ event: "homepage_view" }]);
  });

  it("the Basic Freedom Check lifecycle events carry zero parameters", () => {
    trackFreedomCheckStart();
    trackFreedomCheckComplete();
    trackFreedomCheckResultView();
    expect(dataLayer()).toEqual([
      { event: "freedom_check_start" },
      { event: "freedom_check_complete" },
      { event: "freedom_check_result_view" },
    ]);
    // No financial input, identifier or PII rides on any of them.
    for (const push of dataLayer()) {
      expect(Object.keys(push)).toEqual(["event"]);
    }
  });

  it("trackFullFreedomScoreClick carries location only", () => {
    trackFullFreedomScoreClick({ location: "basic-freedom-check-results" });
    expect(dataLayer()).toEqual([
      {
        event: "full_freedom_score_click",
        location: "basic-freedom-check-results",
      },
    ]);
  });

  it("trackWealthToolClick carries the tool slug and location", () => {
    trackWealthToolClick({
      tool: "freedom-calculator",
      location: "tools-page",
    });
    expect(dataLayer()).toEqual([
      {
        event: "wealth_tool_click",
        tool: "freedom-calculator",
        location: "tools-page",
      },
    ]);
  });

  it("trackPillarClick carries the pillar slug and location", () => {
    trackPillarClick({
      pillar: "fire-and-freedom",
      location: "homepage-pillars",
    });
    expect(dataLayer()).toEqual([
      {
        event: "pillar_click",
        pillar: "fire-and-freedom",
        location: "homepage-pillars",
      },
    ]);
  });

  it("trackArticleClick carries the article slug, title and location", () => {
    trackArticleClick({
      article_slug: "srs-singapore-2026",
      article_title: "SRS Singapore 2026",
      location: "article-card",
    });
    expect(dataLayer()).toEqual([
      {
        event: "article_click",
        article_slug: "srs-singapore-2026",
        article_title: "SRS Singapore 2026",
        location: "article-card",
      },
    ]);
  });

  it("trackArticleClick works without the optional title", () => {
    trackArticleClick({
      article_slug: "srs-singapore-2026",
      location: "article-card",
    });
    expect(dataLayer()).toEqual([
      {
        event: "article_click",
        article_slug: "srs-singapore-2026",
        location: "article-card",
      },
    ]);
  });
});

describe("Free Basic Freedom Score redesign Phase 5 events", () => {
  it("trackCalculatorView for the Basic Freedom Check carries the new type and version", () => {
    trackCalculatorView({
      calculator_type: BASIC_FREEDOM_CHECK_TYPE,
      calculator_version: BASIC_FREEDOM_CHECK_VERSION,
    });
    expect(dataLayer()).toEqual([
      {
        event: "calculator_view",
        calculator_type: "basic-freedom-check",
        calculator_version: "1.0",
      },
    ]);
  });

  it("the new Part 16 lifecycle events carry zero parameters", () => {
    trackFreedomCheckFirstInput();
    trackFreedomCheckInputsComplete();
    trackFreedomCheckAssumptionsExpanded();
    trackFreedomCheckPathwayView();
    expect(dataLayer()).toEqual([
      { event: "freedom_check_first_input" },
      { event: "freedom_check_inputs_complete" },
      { event: "freedom_check_assumptions_expanded" },
      { event: "freedom_check_pathway_view" },
    ]);
    // No financial input, identifier or PII rides on any of them.
    for (const push of dataLayer()) {
      expect(Object.keys(push)).toEqual(["event"]);
    }
  });

  it("trackFreedomCheckFundingSelected carries the chosen approach", () => {
    trackFreedomCheckFundingSelected({ funding_approach: "hybrid" });
    expect(dataLayer()).toEqual([
      {
        event: "freedom_check_funding_selected",
        funding_approach: "hybrid",
      },
    ]);
  });

  it("trackFreedomCheckLifestyleSelected carries the chosen lifestyle", () => {
    trackFreedomCheckLifestyleSelected({ lifestyle: "Comfortable" });
    expect(dataLayer()).toEqual([
      {
        event: "freedom_check_lifestyle_selected",
        lifestyle: "Comfortable",
      },
    ]);
  });

  it("the Basic Freedom Check Blueprint CTA dual-fires freedom_blueprint_click and cta_click", () => {
    trackBasicFreedomCheckBlueprintClick({
      location: "basic-freedom-check-pathway",
    });
    expect(dataLayer()).toEqual([
      {
        event: "freedom_blueprint_click",
        location: "basic-freedom-check-pathway",
      },
      {
        event: "cta_click",
        cta_id: "freedom-blueprint-basic-freedom-check",
        cta_label: "Explore My Freedom Blueprint",
        destination: "/tools/freedom-blueprint",
        location: "basic-freedom-check-pathway",
      },
    ]);
  });
});

describe("interactive retirement article events", () => {
  const article = {
    article_slug: "do-you-really-need-3-million-to-retire-singapore",
    article_title: "Do You Really Need S$3 Million to Retire in Singapore?",
  };

  it("tracks household, inflation, CTA and related-article interactions without financial inputs", () => {
    trackHouseholdScenarioSelect({
      ...article,
      section: "household-comparison",
      household_scenario: "C",
    });
    trackInflationAssumptionChange({
      ...article,
      section: "inflation-explorer",
      inflation_assumption_percent: 4,
    });
    trackFreedomScoreCtaClick({ ...article, section: "freedom-gap-cta" });
    trackRelatedArticleClick({
      ...article,
      related_article_slug: "how-much-wealth-retire-singapore",
      related_article_title:
        "How Much Wealth Do You Need to Retire Comfortably in Singapore?",
      section: "keep-reading",
    });

    expect(dataLayer()).toEqual([
      {
        event: "household_scenario_select",
        ...article,
        section: "household-comparison",
        household_scenario: "C",
      },
      {
        event: "inflation_assumption_change",
        ...article,
        section: "inflation-explorer",
        inflation_assumption_percent: 4,
      },
      {
        event: "freedom_score_cta_click",
        ...article,
        section: "freedom-gap-cta",
      },
      {
        event: "freedom_calculator_click",
        ...article,
        cta_placement: "freedom-gap-cta",
      },
      {
        event: "cta_click",
        cta_id: "freedom-calculator-article",
        cta_label: "Calculate Your Freedom Score",
        destination: "/tools/freedom-calculator",
        location: "freedom-gap-cta",
      },
      {
        event: "related_article_click",
        ...article,
        related_article_slug: "how-much-wealth-retire-singapore",
        related_article_title:
          "How Much Wealth Do You Need to Retire Comfortably in Singapore?",
        section: "keep-reading",
      },
    ]);
  });

  it("adds freedom_score_start once alongside the existing genuine start events", () => {
    trackFreedomCalculatorStarted();
    expect(dataLayer().map((push) => push.event)).toEqual([
      "calculator_start",
      "freedom_calculator_start",
      "calculator_started",
      "freedom_score_start",
    ]);
  });

  it("adds freedom_score_complete once with bucketed params on a valid completion", () => {
    trackFreedomCalculatorCompleted({
      freedom_score: 72,
      freedom_number: 1_500_000,
      freedom_age: 58,
    });
    expect(dataLayer().map((push) => push.event)).toEqual([
      "calculator_complete",
      "freedom_calculator_complete",
      "calculator_completed",
      "freedom_score_generated",
      "freedom_score_complete",
    ]);
    expect(dataLayer().at(-1)).toMatchObject({
      calculator_amount_range: "over-1m",
      freedom_age_decade: "50s",
    });
    expect(dataLayer().at(-1)).not.toHaveProperty("freedom_number");
    expect(dataLayer().at(-1)).not.toHaveProperty("freedom_age");
  });
});
