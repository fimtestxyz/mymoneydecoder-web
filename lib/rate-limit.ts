/**
 * Shared per-IP rate limiting for the public API routes
 * (/api/newsletter, /api/comments, /api/og).
 *
 * Limits: 5 requests per rolling 10 minutes per key. Keys are
 * namespaced per route ("newsletter:<ip>", "comments:<ip>", ...),
 * so one route's traffic can never eat another route's budget.
 *
 * Trustworthy IP — Vercel docs (vercel.com/docs/headers/request-headers):
 * Vercel's edge sets `x-vercel-forwarded-for` itself, and it overwrites
 * `x-forwarded-for`, discarding any client-supplied values, so neither
 * header can be spoofed by a client hitting Vercel directly. The Vercel
 * header is preferred because a proxy placed on top of Vercel could
 * overwrite `x-forwarded-for` afterwards, while
 * `x-vercel-forwarded-for` stays Vercel's own value. `x-real-ip` is
 * identical to `x-forwarded-for` per the same docs and is the last
 * fallback. The earlier code read the FIRST entry of `x-forwarded-for`
 * — correct on Vercel's edge today, but fragile: if the site ever sits
 * behind another proxy, that first entry becomes attacker-controlled.
 * Reading the Vercel header removes that fragility.
 *
 * Still in-memory per instance: on Vercel's serverless runtime each
 * instance keeps its own counters, so this is a best-effort abuse
 * brake, not a global quota.
 */

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const attemptsByKey = new Map<string, number[]>();

export function clientIp(request: Request): string {
  const vercelForwarded = request.headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) return vercelForwarded.split(",")[0]?.trim() || "unknown";
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export function isRateLimited(key: string): boolean {
  const now = Date.now();
  const attempts = (attemptsByKey.get(key) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS,
  );
  attempts.push(now);
  attemptsByKey.set(key, attempts);
  return attempts.length > RATE_LIMIT_MAX;
}
