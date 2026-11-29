import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KIT_API_BASE = "https://api.kit.com/v4";

/**
 * POST /api/newsletter — subscribe an email address via Kit (formerly
 * ConvertKit) v4 API. Spec: Spec.md → Newsletter.
 *
 * Flow (order matters — v4 splits what v3 did in one call):
 *   1. POST /v4/subscribers { email_address, state: "inactive" }
 *      — upsert; inactive is required so the form's double opt-in
 *      confirmation email fires. Creating as "active" would skip it.
 *   2. POST /v4/forms/{form_id}/subscribers { email_address }
 *      — 201 new on the form, 200 already on it; both are success.
 *   3. Optional: POST /v4/tags/{tag_id}/subscribers — best effort only;
 *      a tag failure never fails the signup.
 *
 * Behaviour:
 * - 400 when the body is missing or the email address is not valid.
 * - 429 when the same IP submits too often (5 per 10 minutes), or when
 *   Kit itself rate-limits. Never retried.
 * - 503 when KIT_API_KEY or KIT_FORM_ID is not configured (newsletter
 *   not live yet).
 * - 201 on a new subscription; 200 when the address is already on the form.
 *
 * Kit's raw errors are never exposed: every failure maps to a generic
 * message. The API key is read from the environment only. It is never
 * logged, never returned in a response, and never hard-coded.
 *
 * Rate limiting is an in-memory per-IP window. On Vercel's serverless
 * runtime each instance keeps its own counters, so this is a best-effort
 * abuse brake, not a global quota.
 */

// --- per-IP rate limit: 5 submissions per rolling 10 minutes ---
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const attemptsByIp = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const attempts = (attemptsByIp.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS,
  );
  attempts.push(now);
  attemptsByIp.set(ip, attempts);
  return attempts.length > RATE_LIMIT_MAX;
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

// --- Kit v4 helpers ---

type KitResult =
  | { ok: true; status: number }
  | { ok: false; status: number };

async function kitPost(
  path: string,
  apiKey: string,
  body: Record<string, unknown>,
): Promise<KitResult> {
  let res: Response;
  try {
    res = await fetch(`${KIT_API_BASE}${path}`, {
      method: "POST",
      headers: {
        "X-Kit-Api-Key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
  } catch {
    // Network failure reaching Kit: indistinguishable from a Kit-side
    // failure to the caller; both map to the generic 502 below.
    return { ok: false, status: 502 };
  }
  // Consume the body so the connection can be reused; Kit's error
  // payload ({ errors: [...] }) is deliberately never forwarded.
  await res.json().catch(() => null);
  return { ok: res.ok, status: res.status };
}

const SOURCES = new Set(["homepage", "article", "my-story", "contact", "footer"]);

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

  const obj = body && typeof body === "object" ? body : {};
  const email =
    "email" in obj ? String((obj as { email: unknown }).email ?? "").trim() : "";
  const source =
    "source" in obj && typeof (obj as { source: unknown }).source === "string"
      ? (obj as { source: string }).source
      : "";
  const signupSource = SOURCES.has(source) ? source : undefined;

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "A valid email address is required." },
      { status: 400 },
    );
  }

  if (isRateLimited(clientIp(request))) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429 },
    );
  }

  const apiKey = process.env.KIT_API_KEY;
  const formId = process.env.KIT_FORM_ID;
  if (!apiKey || !formId) {
    return NextResponse.json(
      {
        error:
          "Newsletter signup is not available yet — the newsletter is coming soon.",
        comingSoon: true,
      },
      { status: 503 },
    );
  }

  // Step 1: create (or upsert) the subscriber as inactive.
  // The custom field is only sent when Kit has it defined; if Kit
  // rejects the field, retry once without it so a missing field
  // definition can never break the signup itself.
  const subscriberBody: Record<string, unknown> = {
    email_address: email,
    state: "inactive",
  };
  if (signupSource) {
    subscriberBody.fields = { signup_source: signupSource };
  }
  let step1 = await kitPost("/subscribers", apiKey, subscriberBody);
  if (!step1.ok && signupSource) {
    const retryBody: Record<string, unknown> = {
      email_address: email,
      state: "inactive",
    };
    step1 = await kitPost("/subscribers", apiKey, retryBody);
  }
  if (!step1.ok) {
    if (step1.status === 429) {
      return NextResponse.json(
        { error: "Too many attempts. Please try again later." },
        { status: 429 },
      );
    }
    return NextResponse.json(
      { error: "Signup failed. Please try again later." },
      { status: 502 },
    );
  }

  // Step 2: add the subscriber to the form. 201 = newly added,
  // 200 = already on the form; both count as success.
  const step2 = await kitPost(
    `/forms/${encodeURIComponent(formId)}/subscribers`,
    apiKey,
    { email_address: email },
  );
  if (!step2.ok) {
    if (step2.status === 429) {
      return NextResponse.json(
        { error: "Too many attempts. Please try again later." },
        { status: 429 },
      );
    }
    return NextResponse.json(
      { error: "Signup failed. Please try again later." },
      { status: 502 },
    );
  }

  // Step 3 (optional, best effort): tag the subscriber. A tag failure
  // is logged server-side and never fails the signup.
  const tagId = process.env.KIT_TAG_ID;
  if (tagId) {
    const step3 = await kitPost(
      `/tags/${encodeURIComponent(tagId)}/subscribers`,
      apiKey,
      { email_address: email },
    );
    if (!step3.ok) {
      console.error(
        `Newsletter tag failed for form ${formId}: Kit returned ${step3.status}`,
      );
    }
  }

  if (step2.status === 200) {
    return NextResponse.json(
      { ok: true, alreadySubscribed: true },
      { status: 200 },
    );
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
