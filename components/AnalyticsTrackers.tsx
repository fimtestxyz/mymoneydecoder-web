"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  setInternalTrafficFlag,
  trackFileDownload,
  trackOutboundClick,
  trackPageView,
  trackScroll,
} from "@/lib/analytics";

/** File extensions treated as downloads, not plain outbound clicks. */
const DOWNLOAD_EXTENSIONS = new Set([
  "pdf",
  "csv",
  "xlsx",
  "xls",
  "zip",
  "doc",
  "docx",
  "ppt",
  "pptx",
]);

/**
 * Site-wide analytics listeners — mounted once in the root layout.
 *
 * - page_view on soft navigation (G1): App Router soft navigations
 *   do not re-run the GTM script in the root layout, so without this
 *   they produce zero page_views. Fires on pathname change, SKIPPING
 *   the initial mount — the initial load's page_view comes from the
 *   GTM GA4 config tag. GTM must have exactly one GA4 config tag and
 *   NO history-change pageview tag, or soft-nav page_views double.
 *   (page_location is the full URL including query string, so UTMs
 *   on the landing URL are preserved on the page_view.)
 * - site-wide scroll 90% (G4): the GA4 standard `scroll` event,
 *   once per page. Article pages additionally fire the
 *   article-scoped article_scroll_90 — both are kept on purpose.
 * - generic outbound clicks (G4/G11): one delegated document
 *   listener for external <a href="http..."> links, excluding this
 *   site's own domain. Code-side, not GTM — one mechanism, not both.
 *   Share-platform links (LinkedIn/WhatsApp/…) also produce a `click`
 *   here in addition to their share_click, exactly as GA4 Enhanced
 *   Measurement would. File links (.pdf, .csv, …) fire
 *   `file_download` instead of `click`.
 * - internal-traffic flag (G12): visiting any URL with
 *   `?internal=1` sets a localStorage flag on the device (so the
 *   team's test devices can mark themselves); `?internal=0` clears
 *   it. lib/analytics.ts attaches `internal_traffic: true` to every
 *   code-pushed event while the flag is set.
 */
export default function AnalyticsTrackers() {
  const pathname = usePathname();
  const firstRender = useRef(true);
  const scrollFiredForPath = useRef<string | null>(null);

  useEffect(() => {
    // Internal-traffic flag, set/cleared from the URL (see header).
    try {
      const internal = new URLSearchParams(window.location.search).get(
        "internal",
      );
      if (internal === "1") setInternalTrafficFlag(true);
      else if (internal === "0") setInternalTrafficFlag(false);
    } catch {
      // URL parsing never blocks navigation tracking.
    }

    if (firstRender.current) {
      // Initial load: the GTM GA4 config tag owns this page_view.
      firstRender.current = false;
      return;
    }
    // document.title is applied by Next.js just after the route
    // commit — it is briefly EMPTY while the new route renders
    // (measured ~100ms in a headless probe), so pushing in this
    // effect would capture the previous page's title or none at
    // all. Wait 200ms so the new title is in place. A timer, not
    // requestAnimationFrame: rAF does not fire in a hidden tab,
    // and a backgrounded navigation would lose the page_view.
    const timer = window.setTimeout(() => {
      trackPageView({
        page_location: window.location.href,
        page_title: document.title,
      });
    }, 200);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    const checkScroll = () => {
      if (scrollFiredForPath.current === pathname) return;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) return; // page fits the viewport — nothing to scroll
      const progress =
        (window.scrollY + window.innerHeight) / doc.scrollHeight;
      if (progress >= 0.9) {
        scrollFiredForPath.current = pathname;
        trackScroll({
          percent_scrolled: 90,
          page_location: window.location.href,
        });
      }
    };
    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    return () => window.removeEventListener("scroll", checkScroll);
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.(
        "a[href]",
      ) as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href") ?? "";
      if (!href.startsWith("http")) return; // mailto:, tel:, relative — skip
      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin === window.location.origin) return; // own domain — skip
      const extension =
        url.pathname.split(".").pop()?.toLowerCase() ?? "";
      if (DOWNLOAD_EXTENSIONS.has(extension)) {
        const fileName =
          url.pathname.split("/").pop() || url.hostname;
        trackFileDownload({
          file_name: fileName,
          file_extension: extension,
          link_url: href,
        });
        return;
      }
      trackOutboundClick({ link_url: href, link_domain: url.hostname });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
