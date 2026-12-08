/**
 * freedom-score-live-feedback — pure ratio functions (WP4).
 *
 * The spec's example percentages (65% / 55% / 70%) are illustrative
 * only and are never asserted as expected values here; the cases use
 * their own figures.
 */
import { describe, expect, it } from "vitest";
import {
  accessibleAssetsRatio,
  essentialSpendingShare,
  formatCoveragePercent,
  passiveIncomeCoverageRatio,
} from "./freedom-score-live-feedback";

describe("passiveIncomeCoverageRatio", () => {
  it("divides sustainable passive income by current spending", () => {
    expect(passiveIncomeCoverageRatio(36000, 96000)).toBeCloseTo(0.375);
  });

  it("returns null when passive income is missing", () => {
    expect(passiveIncomeCoverageRatio(null, 96000)).toBeNull();
  });

  it("returns null when spending is zero or missing", () => {
    expect(passiveIncomeCoverageRatio(36000, 0)).toBeNull();
    expect(passiveIncomeCoverageRatio(36000, null)).toBeNull();
  });

  it("is uncapped above 100%", () => {
    expect(passiveIncomeCoverageRatio(120000, 96000)).toBeCloseTo(1.25);
  });

  it("returns 0 when passive income is zero", () => {
    expect(passiveIncomeCoverageRatio(0, 96000)).toBe(0);
  });
});

describe("accessibleAssetsRatio", () => {
  it("divides accessible assets by the Freedom Number", () => {
    expect(accessibleAssetsRatio(550000, 1000000)).toBeCloseTo(0.55);
  });

  it("returns null when either value is missing", () => {
    expect(accessibleAssetsRatio(null, 1000000)).toBeNull();
    expect(accessibleAssetsRatio(550000, null)).toBeNull();
  });

  it("returns null for a zero Freedom Number", () => {
    expect(accessibleAssetsRatio(550000, 0)).toBeNull();
  });
});

describe("essentialSpendingShare", () => {
  it("divides essential spending by current spending", () => {
    expect(essentialSpendingShare(67200, 96000)).toBeCloseTo(0.7);
  });

  it("returns 0 when essential spending is zero", () => {
    expect(essentialSpendingShare(0, 96000)).toBe(0);
  });

  it("returns null when either value is missing or spending is zero", () => {
    expect(essentialSpendingShare(null, 96000)).toBeNull();
    expect(essentialSpendingShare(67200, null)).toBeNull();
    expect(essentialSpendingShare(67200, 0)).toBeNull();
  });

  it("discretionary share is 1 minus the essential share at the call site", () => {
    const share = essentialSpendingShare(67200, 96000);
    expect(share).not.toBeNull();
    expect(1 - (share as number)).toBeCloseTo(0.3);
  });
});

describe("formatCoveragePercent", () => {
  it("rounds to whole % and is uncapped", () => {
    expect(formatCoveragePercent(0.375)).toBe("38%");
    expect(formatCoveragePercent(1.25)).toBe("125%");
    expect(formatCoveragePercent(0)).toBe("0%");
  });

  it("returns a dash for missing or non-finite values", () => {
    expect(formatCoveragePercent(null)).toBe("—");
    expect(formatCoveragePercent(undefined)).toBe("—");
    expect(formatCoveragePercent(Number.NaN)).toBe("—");
  });
});
