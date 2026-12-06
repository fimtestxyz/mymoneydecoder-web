import { NextResponse } from "next/server";

/**
 * GET /api/cron/refresh-top-articles — daily Top 3 refresh (Vercel Cron,
 * 02:00 UTC = 10:00 SGT, see vercel.json `crons`).
 *
 * The route does not fetch GA4 itself and does not write any data: it
 * triggers a production rebuild through the Vercel Deploy Hook, and the
 * rebuild's `prebuild` step runs `scripts/fetch-top-articles.mjs`,
 * which pulls fresh page views and rewrites `data/top-articles.json`.
 * The homepage stays 100% static — the numbers are baked in at build.
 *
 * Security: Vercel Cron sends `Authorization: Bearer $CRON_SECRET`
 * automatically when the CRON_SECRET env var is set; anything else is
 * rejected. The Deploy Hook URL is a secret — it lives in the
 * GA4_DEPLOY_HOOK_URL env var only, never in the repo.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const hookUrl = process.env.GA4_DEPLOY_HOOK_URL;
  if (!hookUrl) {
    return NextResponse.json(
      { error: "Deploy hook not configured." },
      { status: 503 },
    );
  }

  let res: Response;
  try {
    res = await fetch(hookUrl, { method: "POST" });
  } catch {
    return NextResponse.json(
      { error: "Deploy hook unreachable." },
      { status: 502 },
    );
  }
  if (!res.ok) {
    return NextResponse.json(
      { error: "Deploy hook rejected the request." },
      { status: 502 },
    );
  }
  return NextResponse.json({ ok: true });
}
