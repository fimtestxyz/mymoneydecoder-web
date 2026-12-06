/**
 * MethodologyBox — render test.
 *
 * The methodology disclosure names the five dimensions and weights,
 * the Freedom Number formula, the CPF/property treatment and the
 * limitations, and links to the full methodology page. Rendered with
 * react-dom/server so no browser is needed; next/link is mocked to a
 * plain anchor so the test asserts the href, not Next's router.
 */
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import MethodologyBox from "./MethodologyBox";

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

describe("MethodologyBox", () => {
  it("discloses the method, the limits, and the full methodology link", () => {
    const html = renderToString(<MethodologyBox />);
    expect(html).toContain("How your Freedom Score is worked out");
    expect(html).toContain("Five dimensions");
    expect(html).toContain("Financial Progress 35%");
    expect(html).toContain("Passive Income 25%");
    expect(html).toContain("Financial Resilience 20%");
    expect(html).toContain("Freedom Number");
    expect(html).toContain("CPF counts toward net worth only");
    expect(html).toContain("What this calculator does not do");
    expect(html).toContain("not financial advice");
    expect(html).toContain('href="/freedom-score-methodology"');
    expect(html).toContain("Read the full methodology");
  });
});
