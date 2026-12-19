import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      {
        // Security headers on every path, including /api/*.
        // CSP is deliberately pragmatic, not strict: the site runs
        // inline GTM/consent snippets ('unsafe-inline' is required —
        // a nonce-based CSP would need middleware, which the site
        // does not have), Google Fonts are self-hosted by next/font
        // (font-src 'self' only), and the only third-party hosts the
        // site loads are Google Tag Manager / Analytics and Vercel
        // Analytics. The CSP still forbids framing by other origins,
        // plugins, base-tag hijacking and off-site form posts.
        // X-Frame-Options SAMEORIGIN matches CSP frame-ancestors
        // 'self'; the only iframe in the codebase is the GTM noscript
        // fallback (cross-origin), so nothing on the site frames
        // itself. HSTS gains includeSubDomains; preload is NOT set —
        // preload-list submission is global and hard to undo.
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://va.vercel-scripts.com",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https://www.google-analytics.com https://www.googletagmanager.com",
              "font-src 'self'",
              "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com https://va.vercel-scripts.com",
              "frame-src https://www.googletagmanager.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Canonical host is the apex (SITE_URL in content/site.ts);
      // send www there permanently, preserving the path. Inert if
      // www is not attached to this deployment.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.mymoneydecoder.com" }],
        destination: "https://mymoneydecoder.com/:path*",
        permanent: true,
      },
      // Legacy Freedom Footprint URL -> Your Freedom plan.
      {
        source: "/tools/freedom-footprint",
        destination: "/tools/freedom-blueprint",
        permanent: true,
      },
      // Pillar 02 was renamed Wealth Intelligence → Wealth Building.
      {
        source: "/wealth-intelligence",
        destination: "/wealth-building",
        permanent: true,
      },
      // The FIRE calculator moved from /tools/fire-calculator to
      // /tools/fire (2026-12-05 tools batch).
      {
        source: "/tools/fire-calculator",
        destination: "/tools/fire",
        permanent: true,
      },
      // About v3.0 decision 3: the founder page /my-story was
      // consolidated into /about — the old URL 301s to /about.
      {
        source: "/my-story",
        destination: "/about",
        permanent: true,
      },
      // Portfolio pair merged 2026-12-12: the diversified-portfolio
      // article was folded into multi-asset construction — 301 the
      // old URL to the survivor.
      {
        source: "/articles/diversified-portfolio-long-term-wealth",
        destination: "/articles/multi-asset-portfolio-construction",
        permanent: true,
      },
      // The S$500k cash article's hero image is named
      // optimise-500k-cash-singapore.png; the truncated slug was
      // never an article URL, but permanently redirect it to the
      // article so mistyped or truncated links land correctly.
      {
        source: "/articles/optimise-500k-cash-singapore",
        destination: "/articles/how-to-optimise-500k-cash-singapore",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
