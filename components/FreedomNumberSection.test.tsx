/**
 * Homepage Freedom Number Explorer section — render test.
 *
 * Brief v1.0 §4, section 3: its own section, clearly a scenario
 * explorer and not a Freedom Score calculator. Rendered with
 * react-dom/server so no browser is needed; next/link is mocked to
 * a plain anchor so the test asserts the hrefs, not Next's router.
 */
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import FreedomNumberSection from "./FreedomNumberSection";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    onClick,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    onClick?: () => void;
    className?: string;
  }) => (
    <a href={href} onClick={onClick} className={className}>
      {children}
    </a>
  ),
}));

describe("FreedomNumberSection", () => {
  it("renders the explorer as a scenario tool with a CTA to the full calculator", () => {
    const html = renderToString(<FreedomNumberSection />).replace(
      /<!-- -->/g,
      "",
    );

    expect(html).toContain("Know Your Freedom Number.");
    expect(html).toContain(
      "Explore how your desired lifestyle, retirement spending and assumptions influence the wealth you may need",
    );
    // The explorer itself, with the withdrawal-rate caveat.
    expect(html).toContain("What Freedom Number would your spending need?");
    expect(html).toContain(
      "The withdrawal assumption is illustrative and not a guaranteed sustainable rate.",
    );
    // Assumptions explained, and distinguished from the score.
    expect(html).toContain("monthly retirement expenses × 12 ÷ your withdrawal rate");
    expect(html).toContain("does not assess your assets, income or Freedom Score");
    // CTA to the full calculator.
    expect(html).toContain("Explore My Financial Freedom");
    expect(html).toContain('href="/tools/freedom-calculator"');
  });
});
