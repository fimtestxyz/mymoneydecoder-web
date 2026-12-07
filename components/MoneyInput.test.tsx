/**
 * MoneyInput — prefix adornment test (WP4).
 *
 * The optional `prefix` prop renders an in-box adornment (e.g. S$)
 * and reserves left padding so the entered value never runs under
 * it. Without the prop the rendering is unchanged. Rendered with
 * react-dom/server so no browser is needed.
 */
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import MoneyInput from "./MoneyInput";

describe("MoneyInput prefix", () => {
  it("renders an in-box prefix and left padding when passed", () => {
    const html = renderToString(
      <MoneyInput
        value={8000}
        onChange={() => {}}
        ariaLabel="Current monthly household spending, S$"
        prefix="S$"
      />,
    );
    expect(html).toContain("S$");
    expect(html).toContain("pl-12");
    expect(html).toContain("pointer-events-none");
  });

  it("renders unchanged without the prop", () => {
    const html = renderToString(
      <MoneyInput
        value={8000}
        onChange={() => {}}
        ariaLabel="Current monthly household spending, S$"
      />,
    );
    expect(html).not.toContain("pl-12");
    // No S$ adornment span; the aria-label still names the currency.
    expect(html).not.toContain("pointer-events-none");
  });
});
