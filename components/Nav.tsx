"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import TrackedCtaLink from "./TrackedCtaLink";
import { NAV_LINKS, PILLARS } from "@/content/site";

function linkClassName(active: boolean) {
  return `text-sm font-medium transition-colors hover:text-emerald ${
    active ? "text-emerald" : "text-navy"
  }`;
}

/**
 * Main navigation (V2): Home / Wealth Pillars (dropdown) /
 * Tools & Calculators / Insights / About, plus the highlighted CTA
 * "Explore Your Freedom" — which scrolls to the Freedom Score
 * introduction (/#freedom-score), NOT straight to the calculator.
 * Mobile nav carries the same links plus the CTA.
 */
export default function Nav() {
  const [open, setOpen] = useState(false);
  const [pillarsOpen, setPillarsOpen] = useState(false);
  const pathname = usePathname();
  const pillarsRef = useRef<HTMLLIElement>(null);

  // NAV_LINKS order is the nav order; the Wealth Pillars entry is
  // rendered as the dropdown below instead of a plain link.
  const homeLink = NAV_LINKS[0];
  const pillarsLink = NAV_LINKS[1];
  const restLinks = NAV_LINKS.slice(2);
  const onPillarPage =
    pathname === "/pillars" ||
    PILLARS.some((pillar) => pillar.href === pathname);

  // Close the dropdown on Escape or an outside click.
  useEffect(() => {
    if (!pillarsOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPillarsOpen(false);
    };
    const onClick = (event: MouseEvent) => {
      if (
        pillarsRef.current &&
        !pillarsRef.current.contains(event.target as Node)
      ) {
        setPillarsOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [pillarsOpen]);

  function isActive(link: { href: string }): boolean {
    if (link.href === "/tools")
      return pathname === "/tools" || pathname.startsWith("/tools/");
    if (link.href === "/articles")
      return pathname === "/articles" || pathname.startsWith("/articles/");
    return pathname === link.href;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-sage bg-ivory/95 backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6"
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
          <li key={homeLink.href}>
            <Link
              href={homeLink.href}
              aria-current={pathname === homeLink.href ? "page" : undefined}
              className={linkClassName(pathname === homeLink.href)}
            >
              {homeLink.label}
            </Link>
          </li>

          <li ref={pillarsRef} className="relative">
            {/* "Wealth Pillars" is a real link to the pillars index; the
                chevron beside it opens the dropdown. A bare button was
                a dead end for keyboard users and for search engines. */}
            <span className="flex items-center gap-1">
              <Link
                href={pillarsLink.href}
                aria-current={onPillarPage ? "page" : undefined}
                className={linkClassName(onPillarPage)}
              >
                {pillarsLink.label}
              </Link>
              <button
                type="button"
                aria-expanded={pillarsOpen}
                aria-haspopup="true"
                aria-label="Show all pillars"
                onClick={() => setPillarsOpen((value) => !value)}
                className={linkClassName(onPillarPage || pillarsOpen)}
              >
                <svg
                  className={`h-3.5 w-3.5 transition-transform ${pillarsOpen ? "rotate-180" : ""}`}
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 6l4 4 4-4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </span>
            {pillarsOpen && (
              <ul className="absolute left-1/2 top-full z-50 mt-3 w-72 -translate-x-1/2 rounded-xl border border-sage bg-white py-2 shadow-lg">
                {PILLARS.map((pillar) => (
                  <li key={pillar.slug}>
                    <Link
                      href={pillar.href}
                      aria-current={pathname === pillar.href ? "page" : undefined}
                      onClick={() => setPillarsOpen(false)}
                      className="flex items-baseline gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-ivory"
                    >
                      <span className="font-display text-xs font-bold text-gold">
                        {pillar.number}
                      </span>
                      <span
                        className={`font-medium ${pathname === pillar.href ? "text-emerald" : "text-navy"}`}
                      >
                        {pillar.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>

          {restLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(link) ? "page" : undefined}
                className={linkClassName(isActive(link))}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <TrackedCtaLink
            href="/#freedom-score"
            ctaId="nav-explore-your-freedom"
            ctaLabel="Explore Your Freedom"
            location="site-nav"
            className="hidden rounded-full bg-emerald px-5 py-2.5 font-display text-sm font-bold text-ivory transition-colors hover:bg-emerald/85 md:inline-flex"
          >
            Explore Your Freedom
          </TrackedCtaLink>
          <button
            type="button"
            className="rounded-md border border-sage px-3 py-2 text-sm font-medium text-navy md:hidden"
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
          <ul className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
            <li key={homeLink.href} className="border-b border-sage">
              <Link
                href={homeLink.href}
                aria-current={pathname === homeLink.href ? "page" : undefined}
                className="block py-3 text-base font-medium text-navy"
                onClick={() => setOpen(false)}
              >
                {homeLink.label}
              </Link>
            </li>
            <li className="border-b border-sage py-3">
              <Link
                href={pillarsLink.href}
                className="text-xs font-bold uppercase tracking-[0.2em] text-gold"
                onClick={() => setOpen(false)}
              >
                {pillarsLink.label}
              </Link>
              <ul className="mt-1">
                {PILLARS.map((pillar) => (
                  <li key={pillar.slug}>
                    <Link
                      href={pillar.href}
                      aria-current={pathname === pillar.href ? "page" : undefined}
                      className={`flex items-baseline gap-3 py-2 text-base font-medium ${
                        pathname === pillar.href ? "text-emerald" : "text-navy"
                      }`}
                      onClick={() => setOpen(false)}
                    >
                      <span className="font-display text-xs font-bold text-gold">
                        {pillar.number}
                      </span>
                      {pillar.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
            {restLinks.map((link) => (
              <li key={link.href} className="border-b border-sage last:border-0">
                <Link
                  href={link.href}
                  aria-current={isActive(link) ? "page" : undefined}
                  className={`block py-3 text-base font-medium ${
                    isActive(link) ? "text-emerald" : "text-navy"
                  }`}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="py-3">
              <TrackedCtaLink
                href="/#freedom-score"
                ctaId="nav-explore-your-freedom"
                ctaLabel="Explore Your Freedom"
                location="site-nav-mobile"
                className="inline-flex rounded-full bg-emerald px-5 py-2.5 font-display text-sm font-bold text-ivory transition-colors hover:bg-emerald/85"
              >
                Explore Your Freedom
              </TrackedCtaLink>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
