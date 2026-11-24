import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/newsletter — subscribe an email address via Buttondown.
 *
 * Behaviour:
 * - 400 when the body is missing or the email address is not valid.
 * - 503 when BUTTONDOWN_API_KEY is not configured (newsletter not live yet).
 * - 201 on a new subscription; 200 when the address is already subscribed.
 *
 * The API key is read from the environment only. It is never logged,
 * never returned in a response, and never hard-coded.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const email =
    body && typeof body === "object" && "email" in body
      ? String((body as { email: unknown }).email ?? "").trim()
      : "";

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "A valid email address is required." },
      { status: 400 },
    );
  }

  const apiKey = process.env.BUTTONDOWN_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Newsletter signup is not available yet — the newsletter is coming soon.",
        comingSoon: true,
      },
      { status: 503 },
    );
  }

  let res: Response;
  try {
    res = await fetch("https://api.buttondown.email/v1/subscribers", {
      method: "POST",
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email_address: email }),
    });
  } catch {
    return NextResponse.json(
      { error: "Signup failed. Please try again later." },
      { status: 502 },
    );
  }

  if (res.status === 201) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  if (res.status === 400) {
    const data = (await res.json().catch(() => null)) as {
      code?: string;
    } | null;
    if (data?.code === "email_already_exists") {
      return NextResponse.json(
        { ok: true, alreadySubscribed: true },
        { status: 200 },
      );
    }
    return NextResponse.json(
      { error: "A valid email address is required." },
      { status: 400 },
    );
  }

  return NextResponse.json(
    { error: "Signup failed. Please try again later." },
    { status: 502 },
  );
}
