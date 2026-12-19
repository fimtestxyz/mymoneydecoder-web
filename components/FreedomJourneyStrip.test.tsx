/**
 * FreedomJourneyStrip — job-first label test (2026-12-13).
 *
 * "Full Freedom Score" (Step 2) vs "Freedom Footprint" (Step 3)
 * read as the same thing. Card titles now state the job — Score
 * yourself vs See your full plan — with the proper name kept
 * underneath, a time on every step, and the canonical CTA and
 * hrefs unchanged.
 */
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import FreedomJourneyStrip from "./FreedomJourneyStrip";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

describe("FreedomJourneyStrip job-first labels", () => {
  it("homepage Plan shows Steps 2-3 as score vs plan, with times", () => {
    const html = renderToString(<FreedomJourneyStrip currentStep={1} />);
    expect(html).toContain("Score yourself");
    expect(html).toContain("See your full plan");
    expect(html).toContain("Freedom Score");
    expect(html).toContain("Freedom Blueprint");
    expect(html).toContain("About 2 minutes");
    expect(html).toContain("About 5–8 minutes");
    expect(html).toContain("A score, not yet a plan");
    expect(html).toContain("Get your Full Freedom Score — about 2 minutes");
    expect(html).toContain('href="/tools/freedom-score"');
    expect(html).toContain('href="/calculators/freedom-blueprint"');
    expect(html).not.toContain("See your number");
  });

  it("generic strip shows all three jobs in order", () => {
    const html = renderToString(<FreedomJourneyStrip />);
    const number = html.indexOf("See your number");
    const score = html.indexOf("Score yourself");
    const plan = html.indexOf("See your full plan");
    expect(number).toBeGreaterThan(-1);
    expect(score).toBeGreaterThan(number);
    expect(plan).toBeGreaterThan(score);
    expect(html).toContain("Basic Freedom Check");
    expect(html).toContain("Full Freedom Score");
    expect(html).toContain("Freedom Blueprint");
  });
});
