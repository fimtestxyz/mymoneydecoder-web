import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import AnalyticsTrackers from "@/components/AnalyticsTrackers";
import ConsentBanner from "@/components/ConsentBanner";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, TAGLINE } from "@/content/site";
import "./globals.css";
import { TOKENS } from "@/lib/tokens";

const manrope = Manrope({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  manifest: "/manifest.webmanifest",
  title: {
    default: `${SITE_NAME} — ${TAGLINE}`,
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    types: {
      "application/rss+xml": [
        { url: "/feed.xml", title: `${SITE_NAME} — Latest articles` },
      ],
    },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: SITE_URL,
    title: `${SITE_NAME} — ${TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [{ url: "/api/og", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: ["/api/og"],
  },
  icons: {
    // Right-sized favicons: /favicon.png is a 512x512, ~100KB PNG
    // and stays only as the manifest's 512 icon. The 32/48px files
    // and the 180px apple-touch-icon are decoded from
    // assets/icons/*.png.b64 into public/ by the prebuild step
    // (scripts/decode-thumbnails.mjs) — see that file for why.
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: TOKENS.navy,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-SG"
      className={`${manrope.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ivory font-body text-slate">
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-K3JZBXHX"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {/*
          Consent Mode v2 defaults (DENIED) + dataLayer stub — MUST run
          before the GTM script below. `beforeInteractive` loads before
          any Next.js code and before hydration, so this is the first
          thing that touches the dataLayer on every page:
          - `window.dataLayer = window.dataLayer || []` queues any event
            pushed before gtm.js runs (G3: early mount events such as
            calculator_opened / article_view are no longer dropped).
          - the `gtag('consent', 'default', …)` call sets all four v2
            consent types to denied; `wait_for_update: 500` gives the
            consent banner up to 500ms to re-apply a stored choice for
            returning visitors before tags fire. The banner
            (components/ConsentBanner.tsx) sends the 'update' when the
            visitor chooses. Accept grants analytics_storage only
            (advertising stays denied — the site runs no ads);
            Decline leaves everything denied.
        */}
        <Script
          id="consent-defaults"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('consent', 'default', {'analytics_storage': 'denied', 'ad_storage': 'denied', 'ad_user_data': 'denied', 'ad_personalization': 'denied', 'wait_for_update': 500});`,
          }}
        />
        {/* Google Tag Manager */}
        <Script
          id="gtm"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-K3JZBXHX');`,
          }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-navy focus:px-5 focus:py-2.5 focus:font-display focus:text-sm focus:font-bold focus:text-ivory"
        >
          Skip to content
        </a>
        <Nav />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
        {/*
          Site-wide analytics listeners: soft-navigation page_view,
          site-wide scroll 90%, generic outbound clicks and the
          ?internal=1 test-device flag (components/AnalyticsTrackers.tsx).
          GTM must have exactly one GA4 config tag and NO history-change
          pageview tag, or soft-nav page_views will double-count.
        */}
        <AnalyticsTrackers />
        <ConsentBanner />
        <Analytics />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
