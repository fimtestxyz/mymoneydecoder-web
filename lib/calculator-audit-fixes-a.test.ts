/**
 * Journey-calculator audit fixes A — regression tests for the pure
 * logic changed: percent precision (tiny rates must not read "0%",
 * 3.55% must not flatten to "3.5%"), Freedom Ratio / component
 * score display caps (no "1.00" or "100 / 100" before it is
 * reached), and sign-aware S$ formatting in engine reason text
 * ("-S$400,000", never "S$-400,000").
 */
import { describe, expect, it } from "vitest";
import {
  displayComponentScore,
  formatFreedomRatio,
  formatPct,
  formatWithdrawalRate,
} from "./freedom-number";
import {
  contributionMismatchV2,
  freedomFiStatusV2,
} from "./freedom-score-v2";

describe("formatPct / formatWithdrawalRate precision", () => {
  it("keeps whole and one-decimal percents as before", () => {
    expect(formatPct(0.04)).toBe("4%");
    expect(formatPct(0.025)).toBe("2.5%");
    expect(formatPct(0)).toBe("0%");
    expect(formatPct(-0.5)).toBe("-50%");
    expect(formatWithdrawalRate(0.025)).toBe("2.5%");
    expect(formatWithdrawalRate(0.04)).toBe("4%");
  });

  it("shows the second decimal when it is needed", () => {
    expect(formatPct(0.0355)).toBe("3.55%");
    expect(formatWithdrawalRate(0.0355)).toBe("3.55%");
    expect(formatPct(0.0325)).toBe("3.25%");
  });

  it("never reads a tiny non-zero rate as 0%", () => {
    expect(formatPct(0.0004)).toBe("0.04%");
    expect(formatWithdrawalRate(0.0004)).toBe("0.04%");
    expect(formatPct(0.001)).toBe("0.1%");
    expect(formatPct(-0.0004)).toBe("-0.04%");
  });

  it("labels a sub-0.005% rate instead of claiming exactly zero", () => {
    expect(formatPct(0.00001)).toBe("<0.01%");
    expect(formatPct(-0.00001)).toBe(">-0.01%");
  });
});

describe("formatFreedomRatio cap", () => {
  it("caps at 0.99 until the ratio reaches 1", () => {
    expect(formatFreedomRatio(0.996)).toBe("0.99");
    expect(formatFreedomRatio(0.9999)).toBe("0.99");
    expect(formatFreedomRatio(0.994)).toBe("0.99");
  });

  it("shows 1.00 and above once reached", () => {
    expect(formatFreedomRatio(1)).toBe("1.00");
    expect(formatFreedomRatio(1.25)).toBe("1.25");
    expect(formatFreedomRatio(0.5)).toBe("0.50");
    expect(formatFreedomRatio(0)).toBe("0.00");
  });
});

describe("displayComponentScore cap", () => {
  it("caps at 99 until the score reaches 100", () => {
    expect(displayComponentScore(99.6)).toBe(99);
    expect(displayComponentScore(99.99)).toBe(99);
    expect(displayComponentScore(99.4)).toBe(99);
  });

  it("shows 100 once reached and rounds normally below", () => {
    expect(displayComponentScore(100)).toBe(100);
    expect(displayComponentScore(87.5)).toBe(88);
    expect(displayComponentScore(0)).toBe(0);
  });
});

describe("engine reason text sign formatting", () => {
  it("writes -S$400,000 (not S$-400,000) when debt exceeds assets", () => {
    const status = freedomFiStatusV2(-400_000, 60_000, 0.04);
    expect(status.reason).toContain("-S$400,000");
    expect(status.reason).not.toContain("S$-");
  });

  it("keeps positive amounts unchanged", () => {
    const status = freedomFiStatusV2(800_000, 60_000, 0.04);
    expect(status.reason).toContain("S$800,000");
    expect(status.reason).not.toContain("-S$");
  });

  it("sign-formats a negative monthly surplus in the mismatch text", () => {
    const mismatch = contributionMismatchV2(500, -1_000);
    expect(mismatch.explanation).toContain("-S$1,000");
    expect(mismatch.explanation).not.toContain("S$-");
  });
});
