import { NextResponse } from "next/server";

/**
 * POST /api/newsletter — DISABLED by owner decision (2026-12-22).
 *
 * Email signup is hidden from the website and this route no longer
 * contacts Kit or reads any Kit environment variables, so no new
 * subscription can be created through the site even by a direct
 * request. It returns 410 Gone for every method. Re-enabling email
 * signup is a deliberate future change: restore the Kit flow here
 * and flip EMAIL_SIGNUP_ENABLED in config/site.ts together.
 */
function gone() {
  return NextResponse.json(
    { error: "Email signup is not available on this website." },
    { status: 410 },
  );
}

export async function POST() {
  return gone();
}

export async function GET() {
  return gone();
}
