"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { NAV_CTA, NAV_LINKS, PILLARS } from "@/content/site";
import { buttonClasses } from "@/lib/button-classes";

/**
 * Main navigation — premium menu bar (2026-12-15 redesign).
 *
 * Desktop: logo left, the five journey links centred in a soft pill
 * track with a filled active state, one gold "See my number" CTA
 * right. The bar is sticky ivory with backdrop blur and gains a
 * soft shadow once the page scrolls.
 *
 * Mobile (< lg): logo, CTA and a hamburger that opens a full-screen
 * navy menu — large tap targets, the journey links first, the six
 * topic hubs grouped below, and the CTA prominent at the bottom.
 * Escape closes it; choosing a link closes it.
 *
 * Destinations (unified naming/nav spec): Score yourself,
 * Calculators, Freedom Blueprint, Articles, About, plus the
 * "See my number" CTA to the homepage Basic Freedom Check
 * ("#basic-check" on the homepage itself, "/#basic-check"
 * elsewhere; the older "#basic-freedom-check" anchor still
 * works). Spec routes redirect to the live pages in
 * next.config.ts; active state is matched on the live pathname.
 * No analytics events fire from the nav.
 */
export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  const ctaHref = pathname === "/" ? "#basic-check" : NAV_CTA.href;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Scroll-lock trap: the panel is lg:hidden, so rotating /
    // resizing to >=1024px with the menu open would hide the menu
    // (and its close control) while body overflow:hidden remained,
    // leaving the page unscrollable. Close the menu on crossing
    // into lg; the effect cleanup then releases the lock.
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onBreakpoint = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    if (desktop.matches) setOpen(false);
    desktop.addEventListener("change", onBreakpoint);
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onBreakpoint);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const isActive = (href: string): boolean => {
    // Nav hrefs are the canonical live routes; match the
    // browser pathname against them (plus each section's
    // related pages).
    if (href === "/tools/freedom-calculator") {
      return (
        pathname === "/tools/freedom-calculator" ||
        pathname === "/freedom-score-methodology"
      );
    }
    if (href === "/tools") {
      return (
        pathname === "/tools" ||
        (pathname.startsWith("/tools/") &&
          pathname !== "/tools/freedom-calculator" &&
          pathname !== "/tools/freedom-blueprint")
      );
    }
    if (href === "/tools/freedom-blueprint") {
      return pathname === "/tools/freedom-blueprint";
    }
    if (href === "/articles") {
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
    <>
    <header
      className={`sticky top-0 z-50 border-b bg-ivory/90 backdrop-blur-md transition-shadow duration-300 ${
        scrolled
          ? "border-navy/10 shadow-[0_8px_30px_rgba(16,35,62,0.08)]"
          : "border-transparent"
      }`}
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-[72px] max-w-container-standard items-center justify-between gap-4 px-4 sm:px-6"
      >
        <Link
          href="/"
          aria-label="MyMoneyDecoder — home"
          onClick={() => setOpen(false)}
          className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2"
        >
          <span className="hidden sm:inline-flex">
            <Logo className="h-11 w-auto" sizes="86px" />
          </span>
          <span className="inline-flex sm:hidden">
            <Logo compact className="h-9 w-auto" sizes="58px" />
          </span>
        </Link>

        {/* Desktop pill track */}
        <ul className="hidden items-center gap-1 rounded-full border border-navy/10 bg-white/70 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] lg:flex">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark ${
                    active
                      ? "bg-navy text-ivory shadow-sm"
                      : "text-navy/80 hover:bg-sage/70 hover:text-navy"
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-gold"
                    />
                  )}
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex shrink-0 items-center gap-2.5">
          <Link
            href={ctaHref}
            className={buttonClasses({
              variant: "gold",
              size: "sm",
              className: "max-sm:hidden shadow-sm",
            })}
          >
            {NAV_CTA.label}
            <span aria-hidden="true">→</span>
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-navy/15 bg-white/80 text-navy transition-colors hover:bg-sage/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark lg:hidden"
          >
            <span aria-hidden="true" className="relative block h-3.5 w-5">
              <span
                className={`absolute left-0 top-0 h-0.5 w-full rounded bg-current transition-transform duration-300 ${
                  open ? "translate-y-[6px] rotate-45" : ""
                }`}
              />
              <span
                className={`absolute left-0 top-[6px] h-0.5 w-full rounded bg-current transition-opacity duration-300 ${
                  open ? "opacity-0" : ""
                }`}
              />
              <span
                className={`absolute bottom-0 left-0 h-0.5 w-full rounded bg-current transition-transform duration-300 ${
                  open ? "-translate-y-[6px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </nav>
    </header>

      {/* Mobile full-screen menu — rendered OUTSIDE the sticky header:
          its backdrop-blur creates a containing block for fixed
          descendants, which trapped/clipped this panel inside the
          72px bar. As a fragment sibling it positions against the
          viewport; z-40 keeps it below the z-50 header. The bottom
          edge stops above the consent banner (height var, 0 when
          no banner) so the menu's bottom CTA stays reachable on a
          first visit instead of sitting under the z-50 banner. */}
      {open && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-[var(--consent-banner-height,0px)] top-[72px] z-40 overflow-y-auto bg-navy lg:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex min-h-full max-w-container-standard flex-col px-6 pb-10 pt-6"
          >
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">
              Your freedom, in three steps
            </p>
            <ul className="mt-4">
              {NAV_LINKS.map((link) => {
                const active = isActive(link.href);
                return (
                  <li key={link.href} className="border-b border-ivory/10">
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={`flex min-h-[56px] items-center justify-between py-3 font-display text-2xl font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                        active ? "text-gold" : "text-ivory hover:text-gold"
                      }`}
                    >
                      {link.label}
                      <span aria-hidden="true" className="text-lg text-ivory/50">
                        →
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-gold">
              Topics
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-2.5">
              {PILLARS.map((pillar) => (
                <li key={pillar.slug}>
                  <Link
                    href={pillar.href}
                    aria-current={
                      pathname === pillar.href ? "page" : undefined
                    }
                    onClick={() => setOpen(false)}
                    className={`flex min-h-[52px] items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                      pathname === pillar.href
                        ? "border-gold/60 bg-ivory/10 text-gold"
                        : "border-ivory/15 bg-ivory/5 text-ivory hover:border-gold/40 hover:text-gold"
                    }`}
                  >
                    <span aria-hidden="true" className="text-xs font-bold text-gold">
                      {pillar.number}
                    </span>
                    {pillar.title}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-10">
              <Link
                href={ctaHref}
                onClick={() => setOpen(false)}
                className={buttonClasses({
                  variant: "gold",
                  size: "lg",
                  fullWidth: true,
                })}
              >
                {NAV_CTA.label}
                <span aria-hidden="true">→</span>
              </Link>
              <p className="mt-3 text-center text-sm text-ivory/60">
                Free · 2 minutes · No product commissions, affiliate links or sponsored content
              </p>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
