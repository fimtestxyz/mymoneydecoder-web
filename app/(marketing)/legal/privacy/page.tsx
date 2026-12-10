import { pageMetadata } from "@/lib/seo";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How MyMoneyDecoder handles data: analytics (Vercel Analytics and Google Tag Manager), a newsletter list held by Kit, and no sale of personal data.",
  path: "/legal/privacy",
});

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <BreadcrumbJsonLd trail={[{ name: "Privacy Policy", path: "/legal/privacy" }]} />
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
          Legal
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
          Privacy Policy
        </h1>
      </header>

      <div className="mdx-content mt-10">
        <p>
          MyMoneyDecoder collects as little data as possible. This policy
          explains what is collected, why, and what readers can do about it.
        </p>

        <h2>Analytics</h2>
        <p>
          This site uses Vercel Analytics, a cookieless analytics service.
          It records aggregate visits — which pages are viewed, and how often
          — without cookies and without identifying individual visitors.
        </p>
        <p>
          This site also uses Google Tag Manager (container GTM-MFWKD462),
          which loads a Google Analytics 4 tag (G-ST8N6D4NQ6). It records
          page views and interaction events such as scrolling, outbound
          clicks, form submissions and downloads, and it may set cookies in
          your browser. You can block it with your browser settings or a
          browser extension.
        </p>
        <p>
          Before you choose, analytics runs with consent denied: Google
          Analytics may send cookieless pings but sets no analytics
          cookies. A cookie banner at the bottom of the page asks you to
          accept or decline. Accepting allows analytics cookies (and
          advertising storage); declining leaves everything denied. Your
          choice is remembered on your device, so the banner does not ask
          again.
        </p>

        <h2>Calculators</h2>
        <p>
          The numbers you type into a calculator stay in your browser.
          Every calculation happens on your device, and the export and
          download files are generated locally — your inputs are never
          sent to MyMoneyDecoder&apos;s servers, and they are never stored
          by us.
        </p>
        <p>
          One exception to be precise about: when a calculator finishes,
          an anonymous analytics event records the computed result only —
          for example a Freedom Score, a coarse range for the Freedom
          Number (under S$100,000, S$100,000–500,000, S$500,000–1
          million, or over S$1 million) and the decade of the projected
          Freedom Age (for example 50s), or the same ranges for a FIRE
          number and FIRE age — with no inputs, no name and no identifier
          attached. The exact figures are never sent. That event goes to
          Google Analytics 4 via Google Tag Manager (see Analytics
          above), so we can see how the tools are used in aggregate.
          Nothing you type is ever sent.
        </p>

        <h2>Newsletter</h2>
        <p>
          When a reader joins the newsletter, the email address entered is
          stored by Kit (formerly ConvertKit), the newsletter provider, for
          the sole purpose of sending the newsletter. The address is not
          sold, shared with advertisers, or used for any other purpose.
          Subscribing is double opt-in: the reader first ticks a consent
          checkbox on the form, then receives a confirmation email and must
          click the link in it before the subscription becomes active. The
          time of consent, the page the reader signed up from, and the form
          version are recorded with the subscription. Every newsletter email
          includes an unsubscribe link; unsubscribing removes the address
          from the list.
        </p>

        <h2>What we do not collect</h2>
        <ul>
          <li>No accounts, logins or passwords — the site has none.</li>
          <li>No payment details — the site takes no payments.</li>
          <li>No advertising profiles and no sale of personal data.</li>
        </ul>

        <h2>Changes to this policy</h2>
        <p>
          If data practices change, this page will be updated and the change
          noted here.
        </p>
        <p>26 November 2026: Google Tag Manager added (see Analytics).</p>
        <p>
          29 November 2026: calculator data clarified — inputs stay in
          your browser; only anonymous computed results are recorded as
          analytics events (see Calculators).
        </p>
        <p>
          4 December 2026: cookie consent banner added — analytics now
          runs with consent denied until you accept (see Analytics); and
          calculator results are recorded only as coarse ranges (an
          amount range and an age decade), never as exact figures (see
          Calculators).
        </p>
      </div>
    </article>
  );
}
