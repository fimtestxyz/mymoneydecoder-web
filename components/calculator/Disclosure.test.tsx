import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Disclosure from "./Disclosure";

describe("Disclosure", () => {
  it("renders collapsed native details with content in the DOM", () => {
    const html = renderToString(
      <Disclosure title="Important disclaimer" detail="Educational only">
        <p>Full disclaimer text</p>
      </Disclosure>,
    );
    expect(html).toContain("<details");
    expect(html).not.toContain("<details open");
    expect(html).toContain("<summary");
    expect(html).toContain("Important disclaimer");
    expect(html).toContain("Educational only");
    expect(html).toContain("Full disclaimer text");
  });
});
