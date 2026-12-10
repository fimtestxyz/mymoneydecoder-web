import { describe, expect, it } from "vitest";
import {
  annualInterestExample,
  CASH_RATE_GROUPS,
  CASH_RATE_SLIDES,
  CASH_RATES_CHECKED_LABEL,
  IG_SLIDE_HEIGHT,
  IG_SLIDE_WIDTH,
  cashRateSlideFileName,
  type CashRateSlide,
} from "./cash-rate-comparison";
import { chooseImageShareAction } from "./share";

type GroupSlide = Extract<CashRateSlide, { kind: "group" }>;

function getGroupSlides(): GroupSlide[] {
  return CASH_RATE_SLIDES.filter(
    (s): s is GroupSlide => s.kind === "group",
  );
}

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
  it("is ten 4:5 slides: cover, eight group slides, takeaway", () => {
    expect(IG_SLIDE_WIDTH).toBe(1080);
    expect(IG_SLIDE_HEIGHT).toBe(1350);
    expect(IG_SLIDE_WIDTH / IG_SLIDE_HEIGHT).toBeCloseTo(4 / 5);
    expect(CASH_RATE_SLIDES).toHaveLength(10);
    expect(CASH_RATE_SLIDES.map((s) => s.kind)).toEqual([
      "cover",
      "group",
      "group",
      "group",
      "group",
      "group",
      "group",
      "group",
      "group",
      "takeaway",
    ]);
    const slides = getGroupSlides();
    expect(slides.map((s) => s.id)).toEqual([
      "instant-access-1",
      "instant-access-2",
      "digital-banks-1",
      "digital-banks-2",
      "fixed-deposits",
      "government",
      "cash-management",
      "broker-cash-sweeps",
    ]);
  });

  it("splits the two densest groups across two slides each, in order", () => {
    const slides = getGroupSlides();
    const byId = new Map(slides.map((s) => [s.id, s]));
    // instant-access (9 rows) splits 5 + 4; digital-banks (8 rows) 4 + 4.
    expect(byId.get("instant-access-1")?.group.rows.map((r) => r.name)).toEqual([
      "OCBC 360",
      "DBS Multiplier",
      "UOB One",
      "Standard Chartered Bonus$aver",
      "Standard Chartered Wealth $aver",
    ]);
    expect(byId.get("instant-access-2")?.group.rows.map((r) => r.name)).toEqual([
      "HSBC Everyday Global",
      "Citi Interest Booster (Citi Plus)",
      "Bank of China SmartSaver",
      "Maybank SaveUp",
    ]);
    expect(byId.get("digital-banks-1")?.group.rows.map((r) => r.name)).toEqual([
      "GXS Saving Pockets",
      "MariBank Savings",
      "Trust Flex",
      "GXS Boost Pocket",
    ]);
    expect(byId.get("digital-banks-2")?.group.rows.map((r) => r.name)).toEqual([
      "Standard Chartered e$aver",
      "Maybank iSAVvy",
      "CIMB FastSaver",
      "Citi MaxiGain",
    ]);
    // No row is lost or duplicated by the split: the slides carry
    // exactly the groups' rows, in the same order.
    const slideRows = slides.flatMap((s) => s.group.rows.map((r) => r.name));
    const groupRows = CASH_RATE_GROUPS.flatMap((g) =>
      g.rows.map((r) => r.name),
    );
    expect(slideRows).toEqual(groupRows);
    // The six groups themselves are unchanged by the slide-only split.
    expect(CASH_RATE_GROUPS.map((g) => g.id)).toEqual([
      "instant-access",
      "digital-banks",
      "fixed-deposits",
      "government",
      "cash-management",
      "broker-cash-sweeps",
    ]);
  });

  it("marks only the second half of each split group as continued", () => {
    const slides = getGroupSlides();
    const byId = new Map(slides.map((s) => [s.id, s]));
    expect(byId.get("instant-access-1")?.eyebrow).toBe("01 · Big-bank savings");
    expect(byId.get("instant-access-2")?.eyebrow).toBe(
      "01 · Big-bank savings (continued)",
    );
    expect(byId.get("digital-banks-1")?.eyebrow).toBe(
      "02 · Digital banks & promos",
    );
    expect(byId.get("digital-banks-2")?.eyebrow).toBe(
      "02 · Digital banks & promos (continued)",
    );
    // Unsplit groups are never marked continued.
    for (const id of ["fixed-deposits", "government", "cash-management", "broker-cash-sweeps"]) {
      expect(byId.get(id)?.eyebrow).not.toContain("(continued)");
    }
    // Split halves share their group's title, note and headline.
    expect(byId.get("instant-access-1")?.group.title).toBe(
      byId.get("instant-access-2")?.group.title,
    );
    expect(byId.get("instant-access-1")?.group.note).toBe(
      byId.get("instant-access-2")?.group.note,
    );
    expect(byId.get("instant-access-1")?.headline).toBe(
      "Bonus rates, monthly homework",
    );
    expect(byId.get("instant-access-2")?.headline).toBe(
      "Bonus rates, monthly homework",
    );
    expect(byId.get("digital-banks-1")?.headline).toBe(
      "Simple parking, expiring rates",
    );
    expect(byId.get("digital-banks-2")?.headline).toBe(
      "Simple parking, expiring rates",
    );
  });

  it("names exported slide files in order", () => {
    expect(cashRateSlideFileName(0)).toContain("slide-1-of-10.png");
    expect(cashRateSlideFileName(9)).toContain("slide-10-of-10.png");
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
