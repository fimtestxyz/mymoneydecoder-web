import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it } from "vitest";
import {
  buildCheckoutParams,
  gstEnabled,
  issueEntitlementToken,
  verifyEntitlementToken,
  verifyWebhookSignature,
} from "./stripe-blueprint";

afterEach(() => {
  delete process.env.STRIPE_GST_ENABLED;
  delete process.env.STRIPE_BLUEPRINT_PRICE_ID;
  delete process.env.BLUEPRINT_ENTITLEMENT_SECRET;
});

describe("blueprint checkout params", () => {
  it("charges S$29 SGD with no GST added", () => {
    const p = buildCheckoutParams("https://mymoneydecoder.com");
    expect(p.get("mode")).toBe("payment");
    expect(p.get("line_items[0][price_data][currency]")).toBe("sgd");
    expect(p.get("line_items[0][price_data][unit_amount]")).toBe("2900");
    expect(p.get("line_items[0][price_data][product_data][name]")).toBe(
      "Freedom Blueprint Report",
    );
    expect(p.get("automatic_tax[enabled]")).toBeNull();
    expect(gstEnabled()).toBe(false);
    expect(p.get("success_url")).toContain("/blueprint-report/access?session_id=");
    expect(p.get("cancel_url")).toContain("checkout=cancelled");
  });

  it("enables automatic tax only when GST flag is set", () => {
    process.env.STRIPE_GST_ENABLED = "true";
    const p = buildCheckoutParams("https://mymoneydecoder.com");
    expect(p.get("automatic_tax[enabled]")).toBe("true");
  });
});

describe("entitlement token", () => {
  it("round-trips and rejects tampering/expiry", () => {
    process.env.BLUEPRINT_ENTITLEMENT_SECRET = "test-secret";
    const token = issueEntitlementToken("cs_test_123", 1_000_000);
    expect(verifyEntitlementToken(token, 1_000_001)).toEqual({
      sessionId: "cs_test_123",
    });
    expect(verifyEntitlementToken(`${token}x`, 1_000_001)).toBeNull();
    expect(verifyEntitlementToken(token, 1_000_000 + 400 * 24 * 60 * 60 * 1000)).toBeNull();
  });
});

describe("webhook signature", () => {
  it("accepts a valid Stripe signature and rejects others", () => {
    const body = JSON.stringify({ type: "checkout.session.completed" });
    const t = 1_700_000_000;
    const v1 = createHmac("sha256", "whsec_test").update(`${t}.${body}`).digest("hex");
    expect(verifyWebhookSignature(body, `t=${t},v1=${v1}`, "whsec_test", t)).toBe(true);
    expect(verifyWebhookSignature(body, `t=${t},v1=deadbeef`, "whsec_test", t)).toBe(false);
    expect(verifyWebhookSignature(body, null, "whsec_test", t)).toBe(false);
  });
});
