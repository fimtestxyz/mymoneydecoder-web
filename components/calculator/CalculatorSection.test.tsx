/**
 * CalculatorSection — render test.
 *
 * The shared section shell: eyebrow, heading, description, children.
 * Rendered with react-dom/server so no browser is needed.
 */
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import CalculatorSection from "./CalculatorSection";

describe("CalculatorSection", () => {
  it("renders eyebrow, heading, description and children", () => {
    const html = renderToString(
      <CalculatorSection
        eyebrow="Inputs"
        title="What you'll enter"
        description="Five groups of figures, in the order the calculator asks for them."
      >
        <p>Step 2 — About you</p>
      </CalculatorSection>,
    );
    expect(html).toContain("Inputs");
    expect(html).toContain("What you&#x27;ll enter");
    expect(html).toContain(
      "Five groups of figures, in the order the calculator asks for them.",
    );
    expect(html).toContain("Step 2 — About you");
    expect(html).toContain("<h2");
  });
});
