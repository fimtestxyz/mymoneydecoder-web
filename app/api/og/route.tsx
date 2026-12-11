import { ImageResponse } from "next/og";
import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { TOKENS } from "@/lib/tokens";
import { clientIp, isRateLimited } from "@/lib/rate-limit";

/**
 * GET /api/og?title=...&category=...&author=... — dynamic Open Graph image.
 *
 * Design (1200×630): navy background, ivory Manrope Bold headline,
 * emerald accent bar, category label top-left (Inter Medium), Yumi's
 * original MD logo mark (light version) bottom-right, tagline +
 * mymoneydecoder.com bottom-left, author name when supplied.
 *
 * Fonts are bundled locally in app/api/og/fonts/ (Manrope Bold and Inter
 * Medium, both SIL OFL, converted from woff2 to TTF — Satori, the renderer
 * behind ImageResponse, does not support woff2) and read from disk — the
 * route makes no network requests. (Node's fetch to font CDNs is unreliable
 * from this environment; local files are also the correct choice for a
 * production OG route.)
 *
 * No `runtime` export here: this project enables Next.js Cache Components,
 * which requires the Node.js runtime.
 *
 * Rate limited like the other public APIs (5 renders per 10 minutes per
 * IP — see lib/rate-limit.ts), so the image renderer cannot be farmed
 * to mint branded images at scale.
 */

const fontCache = new Map<string, Promise<ArrayBuffer | null>>();

function loadFont(fileName: string): Promise<ArrayBuffer | null> {
  const cached = fontCache.get(fileName);
  if (cached) return cached;
  const promise = readFile(
    path.join(process.cwd(), "app/api/og/fonts", fileName),
  )
    .then(
      (buffer) =>
        buffer.buffer.slice(
          buffer.byteOffset,
          buffer.byteOffset + buffer.byteLength,
        ) as ArrayBuffer,
    )
    .catch(() => null);
  fontCache.set(fileName, promise);
  return promise;
}

/** Yumi's original logo mark, light version, as a data URI for Satori. */
async function loadMark(): Promise<string | null> {
  try {
    const buffer = await readFile(
      path.join(process.cwd(), "public", "logo-mark-light.png"),
    );
    return `data:image/png;base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  if (isRateLimited(`og:${clientIp(request)}`)) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429 },
    );
  }

  const { searchParams } = new URL(request.url);
  const title =
    searchParams.get("title")?.slice(0, 110) ?? "Decode Money. Design Freedom.";
  const category = searchParams.get("category")?.slice(0, 60) ?? "";
  const author = searchParams.get("author")?.slice(0, 60) ?? "";

  const [manropeBold, interMedium, mark] = await Promise.all([
    loadFont("manrope-700.ttf"),
    loadFont("inter-500.ttf"),
    loadMark(),
  ]);

  const fonts = [];
  if (manropeBold) {
    fonts.push({ name: "Manrope", data: manropeBold, weight: 700 as const });
  }
  if (interMedium) {
    fonts.push({ name: "Inter", data: interMedium, weight: 500 as const });
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: TOKENS.navy,
          padding: "56px 72px",
          fontFamily: manropeBold ? "Manrope, sans-serif" : "sans-serif",
        }}
      >
        {/* Top: category label + emerald accent bar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {category ? (
            <div
              style={{
                fontSize: 26,
                letterSpacing: 4,
                textTransform: "uppercase",
                color: TOKENS.gold,
                fontFamily: interMedium ? "Inter, sans-serif" : "sans-serif",
                fontWeight: 500,
              }}
            >
              {category}
            </div>
          ) : null}
          <div
            style={{
              width: 96,
              height: 8,
              backgroundColor: TOKENS.emerald,
              borderRadius: 4,
            }}
          />
        </div>

        {/* Headline */}
        <div
          style={{
            fontSize: 56,
            lineHeight: 1.15,
            fontWeight: 700,
            color: TOKENS.ivory,
            maxWidth: 1020,
          }}
        >
          {title}
        </div>

        {/* Bottom: tagline + domain left, emblem right */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {author ? (
              <div
                style={{
                  fontSize: 26,
                  color: TOKENS.ivory,
                  fontFamily: interMedium ? "Inter, sans-serif" : "sans-serif",
                  fontWeight: 500,
                }}
              >
                {`By ${author}`}
              </div>
            ) : null}
            <div style={{ fontSize: 26, color: TOKENS.gold }}>
              Decode Money. Design Freedom.
            </div>
            <div
              style={{
                fontSize: 24,
                color: TOKENS.ivory,
                opacity: 0.75,
                fontFamily: interMedium ? "Inter, sans-serif" : "sans-serif",
              }}
            >
              mymoneydecoder.com
            </div>
          </div>

          {/* Yumi's original logo mark (light version for the navy card);
              the bars are the fallback if the file cannot be read. */}
          {mark ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={mark}
              width={200}
              height={124}
              style={{ width: 200, height: 124 }}
              alt=""
            />
          ) : (
            <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
              <div
                style={{
                  width: 22,
                  height: 38,
                  backgroundColor: TOKENS.emerald,
                  borderRadius: 3,
                }}
              />
              <div
                style={{
                  width: 22,
                  height: 62,
                  backgroundColor: TOKENS.emerald,
                  borderRadius: 3,
                }}
              />
              <div
                style={{
                  width: 22,
                  height: 90,
                  backgroundColor: TOKENS.gold,
                  borderRadius: 3,
                }}
              />
              <div
                style={{
                  fontSize: 54,
                  lineHeight: 1,
                  color: TOKENS.gold,
                  marginLeft: 4,
                }}
              >
                ↗
              </div>
            </div>
          )}
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts },
  );
}
