/**
 * EditorialPromise — differentiation strip test (2026-12-13).
 * The four claims must render verbatim from content/site.ts so the
 * homepage, About and byline line can never drift apart.
 */
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import EditorialPromise from "./EditorialPromise";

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

describe("EditorialPromise differentiation strip", () => {
  it("states the four provable claims and links the policy", () => {
    const html = renderToString(<EditorialPromise />);
    expect(html).toContain("Not another finance blog.");
    expect(html).toContain("No product commissions or affiliate links");
    expect(html).toContain(
      "No product commissions. No affiliate links. No sponsored articles.",
    );
    expect(html).toContain("Singapore maths");
    expect(html).toContain("Paper vs spendable");
    expect(html).toContain("Honest dates");
    expect(html).toContain("only when we really checked");
    expect(html).toContain('href="/legal/editorial-policy"');
  });
});
