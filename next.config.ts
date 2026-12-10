import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
      // Defensive: /about-yumi was never a route, but redirect it
      // too in case the URL was ever published or linked externally.
      {
        source: "/about-yumi",
        destination: "/about",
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
