"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { NAV_CTA, NAV_LINKS, PILLARS } from "@/content/site";
import { buttonClasses } from "@/lib/button-classes";

function linkClassName(active: boolean) {
  return `text-sm font-medium transition-colors hover:text-emerald-dark ${
    active ? "text-emerald-dark" : "text-navy"
  }`;
}

/**
 * Main navigation (Website Enhancement spec §2.1) — the five labels,
 * plus the distinct "Start Your Free Freedom Check" CTA. The CTA
 * scrolls to the Basic Freedom Check on the homepage itself
 * ("#basic-freedom-check") and links to "/#basic-freedom-check"
 * from every other page. The six pillars and every calculator stay
 * out of the main nav as separate links; the pillars live in the
 * homepage pillar grid and at /pillars. No dropdowns. The logo is
 * the home link.
 */
export default function Nav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // The nav CTA is the homepage anchor: a plain "#…" href on the
  // homepage itself (smooth scroll, no redirect — see the
  // scroll-behavior rule in app/globals.css), the full "/#…" path
  // from anywhere else.
  const ctaHref = pathname === "/" ? "#basic-freedom-check" : NAV_CTA.href;

  const isActive = (href: string): boolean => {
    if (href === "/tools/freedom-calculator") {
      return (
        pathname === href || pathname === "/freedom-score-methodology"
      );
    }
    if (href === "/tools") {
      return (
        pathname === "/tools" ||
        (pathname.startsWith("/tools/") &&
          pathname !== "/tools/freedom-calculator")
      );
    }
    if (href === "/articles") {
      // Wealth Insights also covers the pillar hubs and /pillars —
      // they are the reading side of the site.
      return (
        pathname === "/articles" ||
        pathname.startsWith("/articles/") ||
        pathname === "/pillars" ||
        PILLARS.some((pillar) => pathname === pillar.href)
      );
    }
    if (href === "/about") {
      return (
        pathname === "/about" ||
        pathname === "/contact" ||
        pathname.startsWith("/legal/")
      );
    }
    return pathname === href;
  };

  return (
    <header className="sticky top-0 z-50 border-b border-sage bg-ivory/95 backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-container-standard items-center justify-between gap-4 px-4 sm:px-6"
      >
        <Link href="/" aria-label="MyMoneyDecoder — home" onClick={() => setOpen(false)}>
          {/* Full logo on desktop, emblem only on mobile */}
          <span className="hidden sm:inline-flex">
            <Logo />
          </span>
          <span className="inline-flex sm:hidden">
            <Logo compact />
          </span>
        </Link>

        <ul className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={linkClassName(isActive(link.href))}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <Link
            href={ctaHref}
            className={buttonClasses({ variant: "primary", size: "sm", className: "max-sm:hidden" })}
          >
            {NAV_CTA.label}
          </Link>
          <button
            type="button"
            className="min-h-11 rounded-md border border-sage px-3 py-2 text-sm font-medium text-navy md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </nav>

      {open && (
        <nav aria-label="Mobile navigation" id="mobile-menu" className="border-t border-sage md:hidden">
          <ul className="mx-auto max-w-container-standard px-4 py-3 sm:px-6">
            {NAV_LINKS.map((link) => (
              <li key={link.href} className="border-b border-sage">
                <Link
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`block py-3 text-base font-medium ${
                    isActive(link.href) ? "text-emerald-dark" : "text-navy"
                  }`}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="py-3">
              <Link
                href={ctaHref}
                className={buttonClasses({ variant: "primary", size: "sm" })}
                onClick={() => setOpen(false)}
              >
                {NAV_CTA.label}
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
