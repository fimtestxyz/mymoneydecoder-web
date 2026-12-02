import { NextResponse } from "next/server";
import { list, put } from "@vercel/blob";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const URL_RE = /https?:\/\/|www\./gi;

/**
 * POST /api/comments — reader discussion for article pages, and
 * GET /api/comments?slug=… — the approved comments for an article.
 *
 * Storage: Vercel Blob (SDK @vercel/blob), two prefixes:
 *   comments/pending/<slug>/<uuid>.json   — moderation queue (private)
 *   comments/approved/<slug>/<uuid>.json  — published comments (public)
 *   comments/reports/<slug>/<uuid>.json   — reader reports (private)
 *
 * Nothing pending is ever listed or displayed: GET only reads the
 * approved prefix. Approving a comment is a moderation action —
 * moving its blob from pending/ to approved/ (Vercel dashboard or
 * CLI; there is no admin UI yet — see the report for the gap).
 *
 * Behaviour (mirrors /api/newsletter's honesty rules):
 * - 400 when the body is missing or a field is invalid.
 * - 429 when the same IP submits too often (5 per 10 minutes).
 * - 503 when no Blob store is connected (BLOB_READ_WRITE_TOKEN or
 *   BLOB_STORE_ID unset) — the discussion section then shows
 *   "comments are not open yet" instead of pretending to work.
 * - 201 when a comment is accepted into the moderation queue.
 *
 * Validation: name 2–50 chars, comment 10–2000 chars, optional
 * email must be valid, consent required, honeypot ("website") must
 * be empty, at most 2 links, no HTML tags. The email is stored only
 * in the pending blob for a possible moderator reply — it is never
 * copied to the approved blob and never returned by GET.
 *
 * Rate limiting is an in-memory per-IP window (same caveat as
 * /api/newsletter: per-instance on serverless, a best-effort brake).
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

function blobConfigured(): boolean {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID,
  );
}

function comingSoon() {
  return NextResponse.json(
    {
      error:
        "Comments are not open yet — the moderation queue is being set up.",
      comingSoon: true,
    },
    { status: 503 },
  );
}

type StoredComment = {
  id: string;
  slug: string;
  name: string;
  text: string;
  createdAt: string;
};

type PendingComment = StoredComment & {
  /** Stored only in the pending blob, for a possible moderator reply. */
  email?: string;
};

function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug") ?? "";
  if (!SLUG_RE.test(slug)) {
    return NextResponse.json({ comments: [] });
  }
  if (!blobConfigured()) {
    return NextResponse.json({ comments: [] });
  }
  try {
    const { blobs } = await list({
      prefix: `comments/approved/${slug}/`,
      limit: 100,
    });
    const comments: StoredComment[] = [];
    for (const blob of blobs) {
      try {
        const res = await fetch(blob.url);
        if (!res.ok) continue;
        const data = (await res.json()) as Partial<StoredComment>;
        if (
          typeof data.id === "string" &&
          typeof data.name === "string" &&
          typeof data.text === "string" &&
          typeof data.createdAt === "string"
        ) {
          comments.push({
            id: data.id,
            slug,
            name: data.name,
            text: data.text,
            createdAt: data.createdAt,
          });
        }
      } catch {
        // One unreadable blob must not hide the rest.
        continue;
      }
    }
    comments.sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
    return NextResponse.json({ comments });
  } catch {
    return NextResponse.json({ comments: [] });
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("Request body must be valid JSON.");
  }
  const obj =
    body && typeof body === "object"
      ? (body as Record<string, unknown>)
      : {};

  // --- Report a published comment ---
  if (obj.action === "report") {
    const slug = typeof obj.slug === "string" ? obj.slug : "";
    const commentId =
      typeof obj.commentId === "string" ? obj.commentId : "";
    const reason = typeof obj.reason === "string" ? obj.reason : "";
    if (!SLUG_RE.test(slug) || commentId.length === 0) {
      return badRequest("A valid article and comment are required.");
    }
    if (isRateLimited(`report:${clientIp(request)}`)) {
      return NextResponse.json(
        { error: "Too many attempts. Please try again later." },
        { status: 429 },
      );
    }
    if (!blobConfigured()) return comingSoon();
    try {
      await put(
        `comments/reports/${slug}/${commentId}-${crypto.randomUUID()}.json`,
        JSON.stringify({
          commentId,
          slug,
          reason: reason.slice(0, 500),
          createdAt: new Date().toISOString(),
        }),
        { access: "private", contentType: "application/json" },
      );
      return NextResponse.json({ ok: true });
    } catch {
      return NextResponse.json(
        { error: "Could not record the report. Please try again later." },
        { status: 502 },
      );
    }
  }

  // --- Submit a new comment for moderation ---
  const slug = typeof obj.slug === "string" ? obj.slug : "";
  const name = typeof obj.name === "string" ? obj.name.trim() : "";
  const email =
    typeof obj.email === "string" ? obj.email.trim() : "";
  const text = typeof obj.text === "string" ? obj.text.trim() : "";
  const consent = obj.consent === true;
  const honeypot =
    typeof obj.website === "string" ? obj.website.trim() : "";

  if (!SLUG_RE.test(slug)) return badRequest("A valid article is required.");
  if (name.length < 2 || name.length > 50) {
    return badRequest("Please give a name between 2 and 50 characters.");
  }
  if (text.length < 10 || text.length > 2000) {
    return badRequest(
      "Please write a comment between 10 and 2000 characters.",
    );
  }
  if (email !== "" && !EMAIL_RE.test(email)) {
    return badRequest("Please give a valid email address, or leave it blank.");
  }
  if (!consent) {
    return badRequest("Please confirm the privacy notice to comment.");
  }
  if (honeypot !== "") {
    // Bot trap: pretend success so the bot learns nothing.
    return NextResponse.json({ ok: true }, { status: 201 });
  }
  if (/<[a-z][\s\S]*>/i.test(text) || (text.match(URL_RE) ?? []).length > 2) {
    return badRequest(
      "Comments cannot contain HTML or more than two links.",
    );
  }

  if (isRateLimited(clientIp(request))) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429 },
    );
  }

  if (!blobConfigured()) return comingSoon();

  const pending: PendingComment = {
    id: crypto.randomUUID(),
    slug,
    name,
    text,
    createdAt: new Date().toISOString(),
    ...(email !== "" ? { email } : {}),
  };

  try {
    await put(
      `comments/pending/${slug}/${pending.id}.json`,
      JSON.stringify(pending),
      { access: "private", contentType: "application/json" },
    );
  } catch {
    return NextResponse.json(
      { error: "Could not submit your comment. Please try again later." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
