/**
 * PrivacyControls — render test.
 *
 * The privacy control explains that figures stay in the browser tab
 * and are never sent anywhere, shows the stored-data status, and
 * offers "Clear my data". Rendered with react-dom/server so no
 * browser is needed (effects do not run in SSR, so the stored status
 * is the "checking" line — the live status is a client concern).
 */
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import PrivacyControls from "./PrivacyControls";

describe("PrivacyControls", () => {
  it("explains the privacy position and offers Clear my data", () => {
    const html = renderToString(<PrivacyControls />);
    expect(html).toContain("Your figures stay yours");
    expect(html).toContain(
      "The figures you enter stay in this browser tab while you use the calculator.",
    );
    expect(html).toContain("not sent to analytics");
    expect(html).toContain("Checking what is stored on this device");
    expect(html).toContain("Clear my data");
  });

  it("leaves the Blueprint sentence out for calculators that never save it", () => {
    const html = renderToString(
      <PrivacyControls blueprintCarryforward={false} />,
    );
    expect(html).toContain("Your figures stay yours");
    expect(html).toContain(
      "The figures you enter stay in this browser tab while you use the calculator.",
    );
    expect(html).not.toContain("Freedom Blueprint");
    expect(html).toContain("Clear my data");
  });
});
