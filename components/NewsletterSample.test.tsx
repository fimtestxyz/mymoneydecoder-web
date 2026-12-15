/**
 * Journey Phase 3B (2026-12-15): About restructure + newsletter
 * sample visual. Pins the settled About decisions (H1, 20
 * years, no founder Instagram, Editorial Policy link, CTA to
 * the Full Freedom Score, §5.4 AI wording verbatim), the
 * founder-first order with the newsletter ask early, and the
 * sample card's honesty rules (labelled sample, real article
 * topics, no subscriber counts or testimonials). The form
 * itself is unchanged: email + consent, no figures.
 */
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import Newsletter from "./Newsletter";
import NewsletterSample from "./NewsletterSample";
import AboutPage from "../app/(marketing)/about/page";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    className,
    onClick,
    "aria-label": ariaLabel,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    "aria-label"?: string;
  }) => (
    <a href={href} className={className} onClick={onClick} aria-label={ariaLabel}>
      {children}
    </a>
  ),
}));

describe("newsletter sample visual", () => {
  it("is clearly labelled a sample with real article topics", () => {
    const html = renderToString(<NewsletterSample />);
    expect(html).toContain("Sample issue");
    expect(html).toContain("Sample only");
    expect(html).toContain("/articles/passive-income-singapore-2027");
    expect(html).toContain("/articles/rich-richer-richest-singapore-2027");
    // No invented social proof.
    expect(html.toLowerCase()).not.toContain("subscribers");
    expect(html.toLowerCase()).not.toContain("join thousands");
  });

  it("shows beside the contextual ask without changing the form", () => {
    const html = renderToString(
      <Newsletter source="homepage" variant="score" showSample />,
    );
    expect(html).toContain("Keep moving your score.");
    expect(html).toContain("Sample issue");
    expect(html).toContain("never sent with this form; only your email");
    expect(html).toContain("Get the weekly email");
    expect(html).toContain("confirmation email first");
    expect(html).toContain("Unsubscribe anytime");
  });

  it("footer compact ask stays a one-liner with no sample", () => {
    const html = renderToString(
      <Newsletter source="footer" variant="compact" />,
    );
    expect(html).toContain("One email a week.");
    expect(html).not.toContain("Sample issue");
  });
});

describe("about page (Phase 3B)", () => {
  const html = renderToString(<AboutPage />);

  it("preserves the settled About decisions", () => {
    expect(html).toContain(
      "Financial freedom is personal. Understanding it",
    );
    expect(html).toContain("20 years");
    expect(html).toContain("Read Our Editorial Policy");
    expect(html).toContain("/legal/editorial-policy");
    expect(html).toContain("/tools/freedom-calculator");
    // §5.4 AI wording, verbatim.
    expect(html).toContain(
      "MyMoneyDecoder may use AI-assisted tools to support",
    );
    expect(html).toContain(
      "Sources and assumptions are provided where",
    );
    // No founder Instagram anywhere on the page.
    expect(html.toLowerCase()).not.toContain("instagram");
  });

  it("puts the founder first and the newsletter ask early", () => {
    const founder = html.indexOf("The founder");
    const newsletter = html.indexOf("One email a week.");
    const pillars = html.indexOf("Six pillars, one journey");
    expect(founder).toBeGreaterThan(-1);
    expect(newsletter).toBeGreaterThan(founder);
    expect(pillars).toBeGreaterThan(newsletter);
    expect(html).toContain("Sample issue");
  });
});
