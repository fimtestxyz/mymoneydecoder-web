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

  it("email signup is disabled: every variant renders nothing", () => {
    for (const variant of ["score", "compact", "default", "blueprint"] as const) {
      const html = renderToString(
        <Newsletter source="homepage" variant={variant} showSample />,
      );
      expect(html).toBe("");
      expect(html).not.toContain("Get the weekly email");
      expect(html).not.toContain("One email a week.");
    }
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

  it("puts the founder first and shows no newsletter ask", () => {
    const founder = html.indexOf("The founder");
    const pillars = html.indexOf("Six pillars, one journey");
    expect(founder).toBeGreaterThan(-1);
    expect(pillars).toBeGreaterThan(founder);
    // Email signup disabled 2026-12-22.
    expect(html).not.toContain("One email a week.");
    expect(html).not.toContain("Sample issue");
    expect(html).not.toContain("Get the weekly email");
  });
});
