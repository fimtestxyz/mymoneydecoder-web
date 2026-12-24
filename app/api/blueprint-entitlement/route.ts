import { NextResponse } from "next/server";
import {
  checkoutConfigured,
  issueEntitlementToken,
  verifyEntitlementToken,
  verifyPaidSession,
} from "@/lib/stripe-blueprint";

export const runtime = "nodejs";

/**
 * ?session_id=cs_…  -> verify paid with Stripe, issue signed token.
 * ?token=…          -> verify a previously issued token (email link).
 * Failed, cancelled or unpaid sessions grant nothing.
 */
export async function GET(request: Request) {
  if (!checkoutConfigured()) {
    return NextResponse.json({ entitled: false }, { status: 503 });
  }
  const params = new URL(request.url).searchParams;
  const token = params.get("token");
  if (token) {
    const verified = verifyEntitlementToken(token);
    return NextResponse.json({ entitled: Boolean(verified) });
  }
  const sessionId = params.get("session_id");
  if (!sessionId) return NextResponse.json({ entitled: false }, { status: 400 });
  try {
    const paid = await verifyPaidSession(sessionId);
    if (!paid) return NextResponse.json({ entitled: false }, { status: 402 });
    return NextResponse.json({
      entitled: true,
      token: issueEntitlementToken(paid.id),
      email: paid.email,
      livemode: paid.livemode,
    });
  } catch {
    return NextResponse.json({ entitled: false }, { status: 502 });
  }
}
