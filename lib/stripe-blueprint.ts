import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Stripe Checkout for the Freedom Blueprint Report (S$29, SGD).
 *
 * No GST is charged while MyMoneyDecoder is not GST-registered:
 * automatic tax stays off and the S$29 total is what the customer
 * reviews on Stripe Checkout. Set STRIPE_GST_ENABLED=true (and
 * register for GST + configure Stripe Tax) to enable it later;
 * price/tax copy must be updated before further sales then.
 *
 * Secrets are server-only env vars, never in the repo:
 * STRIPE_SECRET_KEY (sk_test_… in Preview, sk_live_… in Production),
 * STRIPE_WEBHOOK_SECRET, BLUEPRINT_ENTITLEMENT_SECRET.
 * Optional: STRIPE_BLUEPRINT_PRICE_ID (else inline price_data),
 * RESEND_API_KEY + BLUEPRINT_EMAIL_FROM for the access email.
 */

export const BLUEPRINT_PRODUCT = {
  name: "Freedom Blueprint Report",
  description:
    "Scenario pack, one annual refresh within 12 months, and formatted PDF pack. Illustrative educational action plan, not personalised financial advice.",
  amountCents: 2900,
  currency: "sgd",
} as const;

export function gstEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.STRIPE_GST_ENABLED === "true";
}

export function checkoutConfigured(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return Boolean(env.STRIPE_SECRET_KEY && env.BLUEPRINT_ENTITLEMENT_SECRET);
}

/** Form-encoded Checkout Session parameters (Stripe API, no SDK dep). */
export function buildCheckoutParams(origin: string): URLSearchParams {
  const p = new URLSearchParams();
  p.set("mode", "payment");
  p.set("success_url", `${origin}/blueprint-report/access?session_id={CHECKOUT_SESSION_ID}`);
  p.set("cancel_url", `${origin}/blueprint-report?checkout=cancelled`);
  p.set("metadata[product]", "freedom-blueprint-report");
  p.set("payment_intent_data[metadata][product]", "freedom-blueprint-report");
  // Stripe-hosted invoice/receipt email after successful payment.
  p.set("invoice_creation[enabled]", "true");
  if (gstEnabled()) {
    p.set("automatic_tax[enabled]", "true");
  }
  const priceId = process.env.STRIPE_BLUEPRINT_PRICE_ID;
  if (priceId) {
    p.set("line_items[0][price]", priceId);
  } else {
    p.set("line_items[0][price_data][currency]", BLUEPRINT_PRODUCT.currency);
    p.set("line_items[0][price_data][unit_amount]", String(BLUEPRINT_PRODUCT.amountCents));
    // GST-flexible: exclusive today (no tax added while automatic tax
    // is off); revisit with Stripe Tax if GST registration happens.
    p.set("line_items[0][price_data][tax_behavior]", "exclusive");
    p.set("line_items[0][price_data][product_data][name]", BLUEPRINT_PRODUCT.name);
    p.set("line_items[0][price_data][product_data][description]", BLUEPRINT_PRODUCT.description);
  }
  p.set("line_items[0][quantity]", "1");
  return p;
}

async function stripeGet(path: string): Promise<Record<string, unknown>> {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` },
  });
  const data = (await res.json()) as Record<string, unknown>;
  if (!res.ok) throw new Error(`Stripe ${res.status}`);
  return data;
}

export interface PaidSession {
  id: string;
  email: string | null;
  amountTotal: number;
  currency: string;
  livemode: boolean;
}

/** Entitlement only for a completed, paid, correct-product session. */
export async function verifyPaidSession(sessionId: string): Promise<PaidSession | null> {
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) return null;
  const s = await stripeGet(`checkout/sessions/${sessionId}`);
  const metadata = (s.metadata ?? {}) as Record<string, unknown>;
  const details = (s.customer_details ?? {}) as Record<string, unknown>;
  if (
    s.status !== "complete" ||
    s.payment_status !== "paid" ||
    metadata.product !== "freedom-blueprint-report" ||
    s.amount_total !== BLUEPRINT_PRODUCT.amountCents ||
    s.currency !== BLUEPRINT_PRODUCT.currency
  ) {
    return null;
  }
  return {
    id: sessionId,
    email: typeof details.email === "string" ? details.email : null,
    amountTotal: BLUEPRINT_PRODUCT.amountCents,
    currency: BLUEPRINT_PRODUCT.currency,
    livemode: s.livemode === true,
  };
}

/* Signed entitlement token: no database, exact figures never leave
   the device. Payload is session id + expiry only (no financial data). */
function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function issueEntitlementToken(sessionId: string, now = Date.now()): string {
  const secret = process.env.BLUEPRINT_ENTITLEMENT_SECRET;
  if (!secret) throw new Error("entitlement secret not configured");
  const exp = now + 12 * 30 * 24 * 60 * 60 * 1000; // covers annual refresh
  const payload = Buffer.from(JSON.stringify({ sid: sessionId, exp })).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}

export function verifyEntitlementToken(
  token: string,
  now = Date.now(),
): { sessionId: string } | null {
  const secret = process.env.BLUEPRINT_ENTITLEMENT_SECRET;
  if (!secret) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload, secret);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as {
      sid?: string;
      exp?: number;
    };
    if (!data.sid || !data.exp || data.exp < now) return null;
    return { sessionId: data.sid };
  } catch {
    return null;
  }
}

/** Stripe webhook signature (t=…,v1=…) with 5-minute tolerance. */
export function verifyWebhookSignature(
  rawBody: string,
  header: string | null,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): boolean {
  if (!header) return false;
  const parts = Object.fromEntries(
    header.split(",").map((kv) => kv.split("=", 2) as [string, string]),
  );
  const timestamp = Number(parts.t);
  if (!timestamp || Math.abs(nowSeconds - timestamp) > 300 || !parts.v1) return false;
  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");
  const a = Buffer.from(parts.v1);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Confirmation email with the access link, via Resend when configured.
 * Returns false (not an error) when email is not configured yet; the
 * Stripe receipt/invoice email and the success page still confirm.
 */
export async function sendAccessEmail(email: string, accessUrl: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.BLUEPRINT_EMAIL_FROM;
  if (!key || !from) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: email,
      subject: "Your Freedom Blueprint Report — access link",
      text: [
        "Thank you — your S$29 Freedom Blueprint Report payment is confirmed.",
        "",
        `Open your report access page: ${accessUrl}`,
        "",
        "Keep this link: it also covers your one annual refresh within 12 months.",
        "Your exact figures stay on your device; the report is generated there.",
        "Illustrative educational action plan, not personalised financial advice.",
      ].join("\n"),
    }),
  });
  return res.ok;
}
