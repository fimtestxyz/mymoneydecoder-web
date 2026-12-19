import Link from "next/link";
import Logo from "./Logo";
import FooterNewsletter from "./FooterNewsletter";
import CookieSettingsButton from "./CookieSettingsButton";
import SocialIcons from "./SocialIcons";
import PrivacyPill from "./PrivacyPill";
import { FOOTER_COLUMNS, SITE_NAME, TAGLINE } from "@/content/site";

export default function Footer() {
  // Static year: Cache Components forbids new Date() during prerendering.
  // Update at the start of each year.
  const year = 2026;

  // `site-footer` is the marker globals.css pads at the bottom
  // while a fixed bottom bar/pill is on screen, so the bar never
  // covers the disclaimer / Cookie settings lines.
  return (
    <footer className="site-footer bg-navy text-ivory">
      <div className="mx-auto max-w-container-standard px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-sm">
            {/* The original logo, on a white card because the artwork
                was designed on white and the footer is navy. */}
            <div className="inline-block rounded-xl bg-white p-4">
              <Logo className="h-14 w-auto" sizes="110px" />
            </div>
            <p className="mt-4 font-display text-lg font-semibold text-gold">
              {TAGLINE}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ivory/80">
              Plain-words money writing for Singapore households
              past the basics: how much is enough for work to
              become optional, and how to get there. No product
              commissions, affiliate links or sponsored content.
            </p>
            {/* Official MyMoneyDecoder social profiles from
                content/socials.json (Instagram + YouTube). The founder's
                personal Instagram was removed here in About v3.0 PR 2. */}
            <SocialIcons />
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-10 sm:gap-16">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.heading}>
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-gold">
                  {column.heading}
                </h2>
                <ul className="mt-2 space-y-0">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-11 items-center py-2 text-sm text-ivory/80 transition-colors hover:text-ivory"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <FooterNewsletter />

        <div className="mt-10 border-t border-ivory/15 pt-6 text-xs leading-relaxed text-ivory/60">
          <p>
            © {year} {SITE_NAME}. Educational only — not
            financial advice, and not licensed by MAS.{" "}
            <Link
              href="/legal/disclaimer"
              className="-mx-1 -my-3 inline-block px-1 py-3 underline underline-offset-2 hover:text-ivory"
            >
              Financial Disclaimer
            </Link>
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <PrivacyPill variant="dark" />
            <CookieSettingsButton />
          </div>
        </div>
      </div>
    </footer>
  );
}
