import Link from "next/link";
import Logo from "./Logo";
import Newsletter from "./Newsletter";
import SocialIcons, { InstagramIcon } from "./SocialIcons";
import {
  FOOTER_COLUMNS,
  FOUNDER_INSTAGRAM_HANDLE,
  FOUNDER_INSTAGRAM_URL,
  SITE_NAME,
  TAGLINE,
} from "@/content/site";

export default function Footer() {
  // Static year: Cache Components forbids new Date() during prerendering.
  // Update at the start of each year.
  const year = 2026;

  return (
    <footer className="bg-navy text-ivory">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-sm">
            {/* Yumi's original logo, on a white card because the artwork
                was designed on white and the footer is navy. */}
            <div className="inline-block rounded-xl bg-white p-4">
              <Logo className="h-14 w-auto" />
            </div>
            <p className="mt-4 font-display text-lg font-semibold text-gold">
              {TAGLINE}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ivory/80">
              A wealth intelligence publication and educational resource for
              affluent professionals and high-net-worth individuals in
              Singapore.
            </p>
            {/* Footer shows only Yumi's personal Instagram (@yumi.moneydecoder,
                linked below) — the publication account is excluded here but
                stays in content/socials.json and the JSON-LD sameAs list. */}
            <SocialIcons exclude={["instagram"]} />
            <p className="mt-4 text-sm">
              <a
                href={FOUNDER_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-medium text-ivory/80 transition-colors hover:text-ivory"
              >
                <InstagramIcon className="h-5 w-5" />
                {FOUNDER_INSTAGRAM_HANDLE}
              </a>
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex gap-16">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.heading}>
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-gold">
                  {column.heading}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-ivory/80 transition-colors hover:text-ivory"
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

        <div className="mt-12 border-t border-ivory/15 pt-10">
          <Newsletter source="footer" variant="compact" />
        </div>

        <div className="mt-10 border-t border-ivory/15 pt-6 text-xs leading-relaxed text-ivory/60">
          <p>
            © {year} {SITE_NAME}. All rights reserved. Content on this site is
            general educational information and is not financial advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
