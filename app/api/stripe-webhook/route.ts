import { NextResponse } from "next/server";
import {
  issueEntitlementToken,
  sendAccessEmail,
  verifyPaidSession,
  verifyWebhookSignature,
} from "@/lib/stripe-blueprint";

export const runtime = "nodejs";

/**
 * Stripe webhook: only checkout.session.completed with a verified
 * paid session triggers the confirmation/access email. Expired,
 * failed and cancelled payments grant no access.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "not configured" }, { status: 503 });
  const rawBody = await request.text();
  if (!verifyWebhookSignature(rawBody, request.headers.get("stripe-signature"), secret)) {
    return NextResponse.json({ error: "bad signature" }, { status: 400 });
  }
  const event = JSON.parse(rawBody) as {
    type?: string;
    data?: { object?: { id?: string } };
  };
  if (event.type === "checkout.session.completed" && event.data?.object?.id) {
    const paid = await verifyPaidSession(event.data.object.id).catch(() => null);
    if (paid?.email) {
      const origin = new URL(request.url).origin;
      const token = issueEntitlementToken(paid.id);
      await sendAccessEmail(
        paid.email,
        `${origin}/blueprint-report/access?token=${encodeURIComponent(token)}`,
      ).catch(() => false);
    }
  }
  return NextResponse.json({ received: true });
}
