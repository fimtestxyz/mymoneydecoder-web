import { NextResponse } from "next/server";
import { buildCheckoutParams, checkoutConfigured } from "@/lib/stripe-blueprint";

export const runtime = "nodejs";

/** Creates a Stripe Checkout Session; customer reviews name/price/total there. */
export async function POST(request: Request) {
  if (!checkoutConfigured()) {
    return NextResponse.json(
      { error: "Checkout is not configured yet. Nothing was charged." },
      { status: 503 },
    );
  }
  const origin = new URL(request.url).origin;
  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: buildCheckoutParams(origin),
  });
  const data = (await res.json()) as { url?: string };
  if (!res.ok || !data.url) {
    return NextResponse.json(
      { error: "Stripe Checkout could not start. Nothing was charged." },
      { status: 502 },
    );
  }
  return NextResponse.json({ url: data.url });
}
