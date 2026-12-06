/**
 * Tooltip — render test.
 *
 * Closed by default: the explanation is not in the page until the
 * visitor asks for it. The trigger is a button labelled with the term
 * it explains, with aria-expanded="false" when closed. Rendered with
 * react-dom/server so no browser is needed.
 */
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import Tooltip from "./Tooltip";

describe("Tooltip", () => {
  it("renders a labelled trigger and hides the explanation until asked", () => {
    const html = renderToString(
      <Tooltip term="Freedom Number">
        Your annual retirement spending divided by your withdrawal rate.
      </Tooltip>,
    );
    expect(html).toContain("What is Freedom Number?");
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain(
      "Your annual retirement spending divided by your withdrawal rate.",
    );
    expect(html).not.toContain('role="tooltip"');
  });
});
