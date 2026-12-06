/**
 * Fetch the homepage Top 3 articles by GA4 page views and write
 * data/top-articles.json (a committed file, like llms.txt — the Vercel
 * deploy archives committed source only).
 *
 * Run: `node scripts/fetch-top-articles.mjs` — wired into `prebuild`
 * (package.json), so every build refreshes the ranking. The daily
 * Vercel Cron (`/api/cron/refresh-top-articles`) triggers a rebuild
 * once a day, which is what makes the numbers update daily.
 *
 * Data source: GA4 Data API `runReport`, dimension `pagePath`, metric
 * `screenPageViews`, rolling 30 days ending yesterday. Displayed counts
 * are TOTAL views — the Data API has no "unique page views" metric.
 * GA4 excludes known bots automatically at collection.
 *
 * Auth: a Google Cloud service account (GA4 Data API enabled, Viewer on
 * the GA4 property). Credentials come from env vars only:
 *   GA4_PROPERTY_ID — the NUMERIC property ID (not the G- measurement ID)
 *   GA4_SERVICE_ACCOUNT_JSON — the whole service-account JSON, as one value
 * No new dependencies: the Data API call is Node's built-in `crypto`
 * (RS256 JWT) + global `fetch`.
 *
 * MANUAL UPDATE IS UNCHANGED. data/top-articles.json stays hand-editable
 * and is the source of truth for the Top 3: editing it and deploying
 * updates the homepage immediately. This script only ever replaces the
 * file on a SUCCESSFUL GA4 fetch that returns at least one row mapped to
 * a known article. It never overwrites a hand-edited file with stale,
 * empty, or failed data:
 *   - no credentials / bad credentials / fetch or API error → warn, keep
 *     the last committed JSON, exit 0 (the build never fails on GA4);
 *   - zero GA4 rows mapping to a known article → warn, keep the file;
 *   - the file was hand-edited (last commit touching it is under 24h
 *     old, or it is in the deployment commit's own diff) → skip the
 *     fetch for this build so the hand edit ships as-is. The daily
 *     cron refresh resumes on a later build whose HEAD did not touch
 *     the file. (Best effort: if git history is unavailable in the
 *     build, the script fails open to the GA4 fetch.)
 */
import { execSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT_PATH = path.join(root, "data", "top-articles.json");
const ARTICLES_DIR = path.join(root, "content", "articles");
const GA4_SCOPE = "https://www.googleapis.com/auth/analytics.readonly";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const RUN_REPORT_URL =
  "https://analyticsdata.googleapis.com/v1beta/properties";
const MANUAL_EDIT_WINDOW_MS = 24 * 60 * 60 * 1000;
const TOP_COUNT = 3;

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function daysAgo(n) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return isoDate(d);
}

/**
 * True when data/top-articles.json looks hand-edited: either its last
 * commit is under 24h old, or it is in the deployment commit's own diff
 * (covers a hand edit deployed days after the commit, e.g. a Vercel
 * "Redeploy"). Best effort only — any git failure returns false so the
 * script fails open to the GA4 fetch.
 */
function wasHandEdited() {
  const opts = {
    cwd: root,
    encoding: "utf8",
    timeout: 10_000,
    stdio: ["ignore", "pipe", "ignore"],
  };
  try {
    const lastEdit = execSync(
      "git log -1 --format=%cI -- data/top-articles.json",
      opts,
    ).trim();
    if (lastEdit) {
      const t = new Date(lastEdit).getTime();
      if (!Number.isNaN(t) && Date.now() - t < MANUAL_EDIT_WINDOW_MS) {
        return "last edit is under 24h old";
      }
    }
  } catch {
    // git unavailable — fall through to the diff check.
  }
  try {
    const diff = execSync(
      "git diff --name-only HEAD^1 HEAD -- data/top-articles.json",
      opts,
    ).trim();
    if (diff) return "changed in this deployment's commit";
  } catch {
    // No parent commit, or git unavailable.
  }
  return null;
}

/** Known articles, newest first (publishedAt parsed from frontmatter). */
function readKnownArticles() {
  return fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8");
      const m = raw.match(/^publishedAt:\s*["']?(\d{4}-\d{2}-\d{2})/m);
      return { slug: file.replace(/\.mdx$/, ""), publishedAt: m?.[1] ?? "" };
    })
    .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
}

function base64url(input) {
  return Buffer.from(input).toString("base64url");
}

function createServiceAccountJwt(clientEmail, privateKey) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(
    JSON.stringify({
      iss: clientEmail,
      scope: GA4_SCOPE,
      aud: TOKEN_URL,
      exp: now + 3600,
      iat: now,
    }),
  );
  const signingInput = `${header}.${claims}`;
  const signature = crypto
    .sign("RSA-SHA256", Buffer.from(signingInput), privateKey)
    .toString("base64url");
  return `${signingInput}.${signature}`;
}

async function getAccessToken(serviceAccount) {
  const jwt = createServiceAccountJwt(
    serviceAccount.client_email,
    serviceAccount.private_key,
  );
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) {
    throw new Error(`token exchange failed: HTTP ${res.status}`);
  }
  const data = await res.json();
  if (!data.access_token) {
    throw new Error("token exchange returned no access token");
  }
  return data.access_token;
}

async function fetchTopPaths(propertyId, accessToken) {
  const res = await fetch(`${RUN_REPORT_URL}/${propertyId}:runReport`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      dimensions: [{ name: "pagePath" }],
      metrics: [{ name: "screenPageViews" }],
      dateRanges: [{ startDate: "30daysAgo", endDate: "yesterday" }],
      dimensionFilter: {
        filter: {
          fieldName: "pagePath",
          stringFilter: { matchType: "BEGINS_WITH", value: "/articles/" },
        },
      },
      orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
      limit: 10,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      `GA4 runReport failed: HTTP ${res.status}${detail ? ` — ${detail.slice(0, 300)}` : ""}`,
    );
  }
  return res.json();
}

async function main() {
  const manualReason = wasHandEdited();
  if (manualReason) {
    console.log(
      `fetch-top-articles: data/top-articles.json was hand-edited (${manualReason}) — skipping the GA4 refresh so the manual update ships as-is.`,
    );
    return;
  }

  const propertyIdRaw = process.env.GA4_PROPERTY_ID?.trim();
  const serviceAccountJson = process.env.GA4_SERVICE_ACCOUNT_JSON?.trim();
  if (!propertyIdRaw || !serviceAccountJson) {
    console.warn(
      "fetch-top-articles: GA4_PROPERTY_ID / GA4_SERVICE_ACCOUNT_JSON not set — keeping the last committed data/top-articles.json.",
    );
    return;
  }
  const propertyId = propertyIdRaw.replace(/^properties\//, "");
  let serviceAccount;
  try {
    serviceAccount = JSON.parse(serviceAccountJson);
  } catch {
    console.warn(
      "fetch-top-articles: GA4_SERVICE_ACCOUNT_JSON is not valid JSON — keeping the last committed data/top-articles.json.",
    );
    return;
  }
  if (!serviceAccount.client_email || !serviceAccount.private_key) {
    console.warn(
      "fetch-top-articles: service-account JSON is missing client_email/private_key — keeping the last committed data/top-articles.json.",
    );
    return;
  }

  const known = readKnownArticles();
  const knownSlugs = new Set(known.map((a) => a.slug));

  const accessToken = await getAccessToken(serviceAccount);
  const report = await fetchTopPaths(propertyId, accessToken);
  const rows = (report.rows ?? [])
    .map((row) => {
      const rawPath = (row.dimensionValues?.[0]?.value ?? "")
        .split("?")[0]
        .replace(/\/$/, "");
      const slug = rawPath.startsWith("/articles/")
        ? rawPath.slice("/articles/".length).split("/")[0]
        : "";
      return {
        slug,
        pageViews: Number(row.metricValues?.[0]?.value ?? 0),
      };
    })
    .filter(
      (r) =>
        knownSlugs.has(r.slug) &&
        Number.isFinite(r.pageViews) &&
        r.pageViews > 0,
    )
    .sort((a, b) => b.pageViews - a.pageViews);

  if (rows.length === 0) {
    console.warn(
      "fetch-top-articles: GA4 returned no page views for known articles — keeping the last committed data/top-articles.json.",
    );
    return;
  }

  const picked = rows.slice(0, TOP_COUNT);
  // Backfill from the newest articles when fewer than 3 have views.
  // Backfilled articles carry pageViews: null and show no count line.
  for (const article of known) {
    if (picked.length >= TOP_COUNT) break;
    if (picked.some((p) => p.slug === article.slug)) continue;
    picked.push({ slug: article.slug, pageViews: null });
  }

  const out = {
    fetchedAt: daysAgo(0),
    windowStart: daysAgo(30),
    windowEnd: daysAgo(1),
    articles: picked,
  };
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(out, null, 2)}\n`);
  console.log(
    `fetch-top-articles: wrote ${picked.length} articles (${picked
      .map((p) => `${p.slug}:${p.pageViews ?? "—"}`)
      .join(", ")})`,
  );
}

main().catch((err) => {
  // Never fail the build on a GA4 error — keep the last committed JSON.
  console.warn(
    `fetch-top-articles: ${err instanceof Error ? err.message : String(err)} — keeping the last committed data/top-articles.json.`,
  );
});
