/**
 * CalculatorField — render test.
 *
 * The shared field shape: label pointing at the input, plain-language
 * description, tooltip trigger for the term, and a validation error
 * wired to the input with aria-describedby and aria-invalid. Rendered
 * with react-dom/server so no browser is needed.
 */
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import CalculatorField from "./CalculatorField";

describe("CalculatorField", () => {
  it("labels the input, describes it, and wires an error to it", () => {
    const html = renderToString(
      <CalculatorField
        id="monthly-spending"
        label="Monthly retirement spending"
        description="What you expect to spend each month once you stop working."
        tooltipTerm="Freedom Number"
        tooltip="Your annual retirement spending divided by your withdrawal rate."
        error="Enter an amount of S$0 or more."
      >
        <input id="monthly-spending" type="text" />
      </CalculatorField>,
    );
    expect(html).toContain('for="monthly-spending"');
    expect(html).toContain("Monthly retirement spending");
    expect(html).toContain(
      "What you expect to spend each month once you stop working.",
    );
    expect(html).toContain("What is Freedom Number?");
    expect(html).toContain('role="alert"');
    expect(html).toContain("Enter an amount of S$0 or more.");
    expect(html).toContain(
      'aria-describedby="monthly-spending-description monthly-spending-error"',
    );
    expect(html).toContain('aria-invalid="true"');
  });

  it("shows a slider's live value to the right of the label", () => {
    const html = renderToString(
      <CalculatorField
        id="current-age"
        label="Your age now"
        description="Between 18 and 80."
        trailing={<span className="text-2xl">35</span>}
      >
        <input id="current-age" type="range" />
      </CalculatorField>,
    );
    expect(html).toContain("Your age now");
    expect(html).toContain("Between 18 and 80.");
    // The live value sits next to the label, not inside it: the label
    // element itself holds only the field name.
    expect(html).toContain(">35<");
    expect(html).toContain('aria-describedby="current-age-description"');
  });

  it("marks optional fields and renders cleanly without an error", () => {
    const html = renderToString(
      <CalculatorField
        id="other-income"
        label="Other recurring income"
        optional
      >
        <input id="other-income" type="text" />
      </CalculatorField>,
    );
    expect(html).toContain("Optional");
    expect(html).not.toContain('role="alert"');
    expect(html).toContain('aria-invalid="false"');
  });
});
