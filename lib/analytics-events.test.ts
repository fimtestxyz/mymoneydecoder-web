// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from "vitest";
import {
  trackArticleClick,
  trackFreedomCheckComplete,
  trackFreedomCheckResultView,
  trackFreedomCheckStart,
  trackFullFreedomScoreClick,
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
