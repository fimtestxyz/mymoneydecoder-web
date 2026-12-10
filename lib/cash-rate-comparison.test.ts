import { describe, expect, it } from "vitest";
import {
  annualInterestExample,
  CASH_RATE_GROUPS,
  CASH_RATE_SLIDES,
  CASH_RATES_CHECKED_LABEL,
  IG_SLIDE_HEIGHT,
  IG_SLIDE_WIDTH,
  cashRateSlideFileName,
} from "./cash-rate-comparison";
import { chooseImageShareAction } from "./share";

describe("cash rate comparison snapshot", () => {
  it("is date-stamped and grouped like-for-like", () => {
    expect(CASH_RATES_CHECKED_LABEL).toContain("10 Dec 2026");
    expect(CASH_RATE_GROUPS.map((g) => g.id)).toEqual([
      "instant-access",
      "digital-banks",
      "fixed-deposits",
      "government",
      "cash-management",
      "broker-cash-sweeps",
    ]);
  });

  it("every row carries a rate and its cap/conditions", () => {
    for (const group of CASH_RATE_GROUPS) {
      expect(group.rows.length).toBeGreaterThan(0);
      for (const row of group.rows) {
        expect(row.rate.length).toBeGreaterThan(3);
        expect(row.detail.length).toBeGreaterThan(10);
      }
    }
  });

  it("labels projected and secondary-source figures honestly", () => {
    const cashManagement = CASH_RATE_GROUPS.find(
      (g) => g.id === "cash-management",
    );
    for (const row of cashManagement?.rows ?? []) {
      expect(row.rate).toMatch(/projected|target/);
    }
    const sweeps = CASH_RATE_GROUPS.find((g) => g.id === "broker-cash-sweeps");
    expect(sweeps?.rows.map((r) => r.name)).toEqual([
      "moomoo Cash Plus",
      "Longbridge Cash Plus",
    ]);
    // Longbridge does not publish an SGD-specific yield; never show the
    // cross-currency "up to 3.71%" as its SGD rate.
    const longbridge = sweeps?.rows.find((r) => r.name.startsWith("Longbridge"));
    expect(longbridge?.rate).toContain("not stated");
    expect(longbridge?.detail).toContain("not an SGD rate");
    const hl = CASH_RATE_GROUPS.flatMap((g) => g.rows).find((r) =>
      r.name.startsWith("HL Bank"),
    );
    expect(hl?.detail).toContain("Secondary source");
  });

  it("worked interest examples are arithmetically right", () => {
    // OCBC 360 example: 2.75% EIR on S$100,000.
    expect(annualInterestExample(100_000, 2.75)).toBe(2_750);
    // UOB One example: 1.90% EIR on S$150,000.
    expect(annualInterestExample(150_000, 1.9)).toBe(2_850);
    // CIMB/RHB 12-month FD: 2.30% on S$100,000.
    expect(annualInterestExample(100_000, 2.3)).toBe(2_300);
  });
});

describe("IG carousel slides", () => {
  it("is eight 4:5 slides: cover, six groups, takeaway", () => {
    expect(IG_SLIDE_WIDTH).toBe(1080);
    expect(IG_SLIDE_HEIGHT).toBe(1350);
    expect(IG_SLIDE_WIDTH / IG_SLIDE_HEIGHT).toBeCloseTo(4 / 5);
    expect(CASH_RATE_SLIDES.map((s) => s.kind)).toEqual([
      "cover",
      "group",
      "group",
      "group",
      "group",
      "group",
      "group",
      "takeaway",
    ]);
    const groupSlides = CASH_RATE_SLIDES.filter((s) => s.kind === "group");
    expect(groupSlides.map((s) => s.id)).toEqual(
      CASH_RATE_GROUPS.map((g) => g.id),
    );
  });

  it("names exported slide files in order", () => {
    expect(cashRateSlideFileName(0)).toContain("slide-1-of-8.png");
    expect(cashRateSlideFileName(7)).toContain("slide-8-of-8.png");
  });
});

describe("chooseImageShareAction", () => {
  it("shares the file only when file sharing is supported", () => {
    expect(
      chooseImageShareAction({ hasShare: true, canShareFiles: true }),
    ).toBe("share-file");
  });

  it("falls back to download otherwise", () => {
    expect(
      chooseImageShareAction({ hasShare: true, canShareFiles: false }),
    ).toBe("download");
    expect(
      chooseImageShareAction({ hasShare: false, canShareFiles: false }),
    ).toBe("download");
    expect(
      chooseImageShareAction({ hasShare: false, canShareFiles: true }),
    ).toBe("download");
  });
});
