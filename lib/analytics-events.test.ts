// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from "vitest";
import {
  BASIC_FREEDOM_CHECK_TYPE,
  BASIC_FREEDOM_CHECK_VERSION,
  deleteAnalyticsCookies,
  freedomDateBand,
  pushConsentUpdate,
  scoreBand,
  trackBlueprintReviewed,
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

  it("the Freedom Number quick check lifecycle events carry zero parameters", () => {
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

describe("Your Freedom Number — quick check redesign Phase 5 events", () => {
  it("trackCalculatorView for the Freedom Number quick check carries the new type and version", () => {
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

  it("trackFreedomCheckLifestyleSelected normalises lifestyle to lowercase", () => {
    // Callers pass the display value; GA4 gets lowercase, matching
    // the FIRE calculator's lean/comfortable/fat/custom values.
    trackFreedomCheckLifestyleSelected({ lifestyle: "Comfortable" });
    expect(dataLayer()).toEqual([
      {
        event: "freedom_check_lifestyle_selected",
        lifestyle: "comfortable",
      },
    ]);
  });

  it("the Freedom Number quick check Blueprint CTA dual-fires freedom_blueprint_click and cta_click", () => {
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
        cta_label: "Build my Freedom plan",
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
        cta_label: "Get your Freedom Score",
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
      freedom_score_band: "70-79",
    });
    expect(dataLayer().at(-1)).not.toHaveProperty("freedom_score");
    expect(dataLayer().at(-1)).not.toHaveProperty("freedom_number");
    expect(dataLayer().at(-1)).not.toHaveProperty("freedom_age");
  });
});

describe("banding, consent and cookie withdrawal", () => {
  it("scoreBand bands at 10-point boundaries and clamps", () => {
    expect(scoreBand(0)).toBe("0-9");
    expect(scoreBand(9.9)).toBe("0-9");
    expect(scoreBand(10)).toBe("10-19");
    expect(scoreBand(79)).toBe("70-79");
    expect(scoreBand(89)).toBe("80-89");
    expect(scoreBand(90)).toBe("90-100");
    expect(scoreBand(100)).toBe("90-100");
    expect(scoreBand(-5)).toBe("0-9");
    expect(scoreBand(140)).toBe("90-100");
  });

  it("freedomDateBand bands at five-year boundaries, null without a year", () => {
    expect(freedomDateBand("2030-01")).toBe("2030-2034");
    expect(freedomDateBand("2034-12")).toBe("2030-2034");
    expect(freedomDateBand("2035-01")).toBe("2035-2039");
    expect(
      freedomDateBand("Not reached within current projection"),
    ).toBeNull();
  });

  it("blueprint_reviewed fires with not_reached when the date is not reached", () => {
    trackBlueprintReviewed({
      freedom_date_label: "Not reached within current projection",
      score_total: 42,
    });
    expect(dataLayer()).toEqual([
      {
        event: "blueprint_reviewed",
        freedom_date_band: "not_reached",
        score_band: "40-49",
      },
    ]);
  });

  it("blueprint_reviewed bands a reached date and rejects invalid scores", () => {
    trackBlueprintReviewed({
      freedom_date_label: "2032-06",
      score_total: 95,
    });
    trackBlueprintReviewed({
      freedom_date_label: "2032-06",
      score_total: 101,
    });
    trackBlueprintReviewed({
      freedom_date_label: "2032-06",
      score_total: Number.NaN,
    });
    expect(dataLayer()).toEqual([
      {
        event: "blueprint_reviewed",
        freedom_date_band: "2030-2034",
        score_band: "90-100",
      },
    ]);
  });

  it("pushConsentUpdate grants analytics only, advertising stays denied", () => {
    pushConsentUpdate("granted");
    pushConsentUpdate("denied");
    const pushes = dataLayer() as unknown as unknown[][];
    expect(pushes).toHaveLength(2);
    expect(pushes[0][0]).toBe("consent");
    expect(pushes[0][1]).toBe("update");
    expect(pushes[0][2]).toEqual({
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    expect(pushes[1][2]).toEqual({
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  });

  it("deleteAnalyticsCookies expires _ga, _gid and _ga_* only", () => {
    document.cookie = "_ga=GA1.1.123; path=/";
    document.cookie = "_gid=GA1.1.456; path=/";
    document.cookie = "_ga_ABC123=GS1.1.789; path=/";
    document.cookie = "mmd-other=keep; path=/";
    deleteAnalyticsCookies();
    expect(document.cookie).not.toContain("_ga=");
    expect(document.cookie).not.toContain("_gid=");
    expect(document.cookie).not.toContain("_ga_ABC123=");
    expect(document.cookie).toContain("mmd-other=keep");
    document.cookie =
      "mmd-other=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
  });
});
