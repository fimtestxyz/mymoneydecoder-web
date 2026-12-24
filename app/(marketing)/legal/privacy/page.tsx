import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { PageHeader } from "@/components/PageHeader";
import { CONTACT_EMAIL } from "@/content/site";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How MyMoneyDecoder handles data: analytics, cookie choice, calculators that keep inputs in your browser, comments and your rights.",
  path: "/legal/privacy",
});

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-container-reading px-4 py-section sm:px-6">
      <BreadcrumbJsonLd trail={[{ name: "Privacy Policy", path: "/legal/privacy" }]} />
      <PageHeader
        variant="standard"
        eyebrow="Legal"
        title="Privacy Policy"
      />

      <div className="mdx-content mt-10">
        <p>
          <em>Last updated: 24 December 2026.</em>
        </p>
        <p>
          MyMoneyDecoder operates this site and collects as little data as
          possible. This policy explains, in plain language, what is
          collected, why, who processes it, how long it is kept, and what
          you can do about it. For any privacy question — including access,
          correction or deletion requests — email our data protection
          contact at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>

        <h2>Analytics and cookies</h2>
        <p>
          This site uses two analytics services. <strong>Vercel
          Analytics</strong>, provided by our hosting provider Vercel,
          records page views so we can see which pages are read. It is
          separate from the cookie banner and runs whether or not you
          accept analytics cookies.
        </p>
        <p>
          The site also uses <strong>Google Tag Manager</strong> (container
          GTM-K3JZBXHX), which loads <strong>Google Analytics 4</strong>{" "}
          (G-NJZRTKCXQ8). Google Analytics records page views and
          interactions such as scrolling, outbound clicks, article
          feedback, form submissions and downloads. If you accept, it sets
          cookies that tie those events to a cookie identifier in your
          browser. That identifier is not your name or email address, but
          it does mean the events are pseudonymous rather than fully
          anonymous, so we describe them that way.
        </p>
        <p>
          Consent starts denied. Before you choose, Google Analytics sets
          no analytics cookies, though Google may still receive limited
          cookieless signals. The banner asks you to accept or decline:
          accepting allows <strong>analytics cookies only</strong>. We run
          no advertising, so advertising storage, ad user data and ad
          personalisation stay denied whichever you choose, and we do not
          build advertising profiles or sell personal data. Declining
          leaves everything denied. Your choice is stored on your device
          until you change it — you can change your mind at any time via
          “Cookie settings” in the footer, which clears the stored
          choice, deletes the analytics cookies already set, and asks
          again. You can also block cookies in your browser settings.
        </p>

        <h2>Calculators</h2>
        <p>
          The figures you type into a calculator are processed in your
          browser. They are not sent to MyMoneyDecoder&apos;s servers, and
          export and download files are generated on your device.
          Once you save, copy or share a report or image, that file,
          text or image contains the figures shown in it, under your
          control. How
          long entries stay on your device depends on the tool:
        </p>
        <ul>
          <li>
            <strong>Basic Freedom Check</strong> (Step 1, on the
            homepage) keeps its entries only in that browser tab.
            They are still there if you go back a page, and they
            clear when you close the tab. There is no separate clear
            button for the Basic Check, and the site sets no other
            expiry on them — unless you carry answers forward, as
            explained below.
          </li>
          <li>
            <strong>Full Freedom Score</strong> (Step 2) saves a
            draft on your device automatically as you go, so you can
            come back to it. That draft stays saved on this device,
            with no expiry, until you delete it with “Clear my
            data” in the tool&apos;s Privacy section or clear your
            browser storage. Clearing deletes the saved draft and
            any Blueprint carry-forward answers; it does not erase
            figures still on screen, and editing them may save a
            fresh draft.
          </li>
          <li>
            <strong>Freedom Blueprint</strong> (Step 3) also saves
            a draft automatically as you go — there is no separate
            consent box to tick. That draft stays saved on this
            device, with no expiry, until you use “Delete my draft”
            in the tool or clear your browser storage. Deleting
            there removes the Blueprint draft and carry-forward
            answers only; it does not delete a Full Freedom Score
            draft or your cookie choice.
          </li>
          <li>
            The Net Worth and Passive Income calculators save only if
            you switch saving on; saved entries then stay on this
            device until you clear them.
          </li>
        </ul>
        <p>
          Moving from one step to the next is the exception to the
          Basic Check&apos;s tab-only story. If you continue from
          the Basic Check to the Full Freedom Score, your answers
          are carried forward in that tab only and used once to
          pre-fill the score, which then saves its own draft on
          this device as above. If you continue to the Freedom
          Blueprint — from the Basic Check or the Full Freedom
          Score — your answers are saved on this device for the
          Blueprint, where they stay until you clear them there or
          clear your browser storage. Carried-forward answers are
          still not sent to our servers.
        </p>
        <p>
          One exception to be precise about: analytics records{" "}
          <strong>usage events</strong> for the calculators — such as
          viewing, starting, moving through steps, finishing, viewing a
          result or resetting a tool — and finishing a calculator may
          record a <strong>banded result</strong> in Google Analytics:
          for example a score band (such as 70–79, never the exact
          score), a broad amount range (under S$100,000,
          S$100,000–500,000, S$500,000–1 million, or over S$1 million),
          the decade of a projected age, or a five-year band for a
          projected date (or that the date was not reached). A few
          events record a category you selected rather than a figure:
          a funding approach or desired lifestyle in the Basic
          Freedom Check (which sends no result band); step progress
          in the Full Freedom Score; and, in the Freedom Blueprint,
          where you entered from, a band for how many fields carried
          forward, step and individual/household mode, a lever you
          toggled, the next step you chose, or a download format.
          Other tools and articles may record similar categories,
          such as a household scenario — never the value you typed. Your
          typed figures, name and email address are never included in
          these events. Accepting analytics cookies ties this record to
          a cookie identifier; declining sets no analytics cookies,
          though Google may still receive limited cookieless signals,
          and Vercel Analytics records page views either way (see
          Analytics and cookies above).
        </p>

        <h2>Email signup</h2>
        <p>
          Email signup is currently disabled on this website: there is
          no newsletter or report-notify form, and this site does not
          collect email addresses for a mailing list. If you subscribed
          earlier, your email address, subscription status and a coarse
          signup-source label remain with <strong>Kit</strong> (formerly
          ConvertKit), our email provider, until you unsubscribe or ask
          us to delete your address. Your address is not sold or shared
          with advertisers. Every email we send includes an unsubscribe
          link.
        </p>

        <h2>Comments</h2>
        <p>
          Where article comments are open, submitting one stores your
          display name, your comment, the submission time and, if you give
          it, your email address in a private moderation queue held in{" "}
          <strong>Vercel Blob</strong> storage. Nothing is published
          immediately: comments are reviewed first, and an approved
          comment shows your display name, the comment and its date. Your
          email address is never displayed, sold or shared, and it is not
          added to the newsletter list; it is used only if a reply is
          needed. Reports about comments are also stored privately. To
          have a comment removed, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Please
          do not post account numbers, identification numbers or other
          sensitive details in comments.
        </p>

        <h2>Contact email</h2>
        <p>
          The contact form does not send anything to our servers: it opens
          a pre-addressed message in your own email app, and we receive
          your name, email address and message only if you choose to send
          it. Messages arrive in our Gmail inbox at {CONTACT_EMAIL} and
          are used to read and reply to you.
        </p>

        <h2>Hosting and security</h2>
        <p>
          The site is hosted by Vercel. Like most hosting, Vercel&apos;s
          platform may record technical request data — such as IP address,
          page requested and browser type — in its logs for operating and
          securing the service. Our comment (including
          comment-report) and share-image endpoints also use your IP
          address to rate-limit abuse: recent attempt times are held
          against it in server memory for the rate-limit window, for as
          long as that server instance stays running. It is not stored
          in comment records.
        </p>

        <h2>Storage on your device</h2>
        <p>
          Apart from analytics cookies (only after you accept), the site
          stores a small amount of data in your browser, for these
          purposes only: your cookie choice, calculator drafts and
          carry-forward answers, whether you found an article helpful, a
          saved-article marker, an internal-traffic marker used to keep
          our own testing out of the analytics figures (set only if a
          link with an internal-testing flag is visited), and — for
          offline reading — copies of pages and assets you have visited.
          Basic Check entries and the Full Freedom Score carry-forward
          are kept only in the tab and are removed when the tab
          closes; your cookie choice is remembered on this device
          until you change it, and saved drafts, Blueprint
          answers and the rest stay until you delete them — the
          site sets no expiry on those. Form submissions are not stored in the offline
          cache. You can remove all of this by clearing site data in
          your browser.
        </p>

        <h2>Where data is processed</h2>
        <p>
          We use three main service providers, and each may process data
          outside Singapore, including in the United States:{" "}
          <strong>Kit</strong> for any existing email list records,{" "}
          <strong>Google</strong> for Tag Manager and Analytics, and{" "}
          <strong>Vercel</strong> for hosting, analytics and comment
          storage. Contact email is processed by Google (Gmail). We only
          share data with these providers so they can provide those
          services to us.
        </p>

        <h2>How long we keep data</h2>
        <ul>
          <li>
            <strong>Email list (existing subscribers):</strong> until you unsubscribe; after
            that, Kit may keep a suppression record so you are not emailed
            again, and you can ask us to delete your address.
          </li>
          <li>
            <strong>Published comments:</strong> until removed on request
            or in moderation. Pending, declined comments and comment
            reports are kept only while moderation needs them, then
            deleted.
          </li>
          <li>
            <strong>Contact email:</strong> kept while we deal with your
            message and for our records, and deleted when it is no
            longer needed for those purposes.
          </li>
          <li>
            <strong>Analytics:</strong> kept for the retention period set
            in our analytics accounts, after which the provider deletes or
            aggregates it.
          </li>
          <li>
            <strong>On your device:</strong> Basic Check entries and
            the Full Freedom Score carry-forward are kept only in the
            tab and are removed when the tab closes. Your Full
            Freedom Score draft, your Freedom Blueprint draft and
            carried-forward Blueprint answers, your remembered
            cookie choice, other
            preferences and the offline cache stay on this device
            until you delete them or clear browser storage; the site
            sets no expiry on those.
          </li>
        </ul>

        <h2>Your rights</h2>
        <p>
          You may ask us to give you access to personal data we hold about
          you (including how it has been used or disclosed in the past
          year), to correct it, to delete it, or to withdraw consent for
          a use you previously agreed to. Email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and tell
          us what you are asking for; we may need to verify it is you
          before acting, in proportion to the request. We will respond
          as soon as we reasonably can, and tell you if we need longer
          and why. Withdrawing consent does not affect anything already
          done with your consent, and some things you can do yourself
          immediately: unsubscribe via any newsletter email, and change
          your cookie choice via “Cookie settings” in the footer.
        </p>

        <h2>What we do not collect</h2>
        <ul>
          <li>No accounts, logins or passwords — the site has none.</li>
          <li>No payment details — the site takes no payments.</li>
          <li>No advertising profiles and no sale of personal data.</li>
        </ul>
        <p>
          The site is written for adults. If you are under 18, please
          use it only with a parent or guardian&apos;s involvement, and
          do not submit comments or sign up for email updates.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          If data practices change, this page will be updated and the
          change noted here.
        </p>
        <p>
          24 December 2026: privacy wording aligned across the Basic
          Freedom Check, Full Freedom Score and Freedom Blueprint —
          canonical step names throughout, tab-only versus
          automatically saved device drafts (with delete paths and
          no expiry) stated at the point of use, analytics described
          as usage, choices and banded results with a cookie
          identifier only on acceptance, and the Blueprint draft
          corrected to automatic saving with no separate consent box.
        </p>
        <p>
          22 December 2026: email signup disabled on this website — the
          newsletter and report-notify forms were removed and no new
          addresses are collected for a mailing list. Existing
          subscriber records remain with Kit until unsubscribe or a
          deletion request.
        </p>
        <p>
          19 December 2026: calculator storage stated tool by tool —
          the Freedom Number quick check is tab-only, while your
          Freedom Score draft and your Freedom plan draft and
          carried-forward answers stay saved on your device until
          you clear them; analytics wording aligned across the site
          (usage events and selected categories such as funding or
          lifestyle options, never exact figures; a cookie
          identifier only if you accept, limited cookieless Google
          signals and Vercel page views if you decline, and your
          cookie choice remembered on your device). Tool names
          simplified to Freedom Number and Freedom Score, with your
          Freedom plan for the planning step; web addresses are
          unchanged.
        </p>
        <p>
          11 December 2026: policy rewritten to match how the site
          actually works — current analytics IDs (GTM-K3JZBXHX /
          G-NJZRTKCXQ8), analytics-only cookie consent with a footer
          “Cookie settings” control, banded calculator results, and new
          sections on comments, contact email, device storage, overseas
          processing, retention and your rights. The newsletter section
          now states plainly what is recorded and that the Freedom
          plan report notify form joins the same list as the newsletter.
        </p>
        <p>26 November 2026: Google Tag Manager added (see Analytics).</p>
        <p>
          29 November 2026: calculator data clarified — inputs stay in
          your browser; computed results are recorded as analytics events
          (see Calculators).
        </p>
        <p>
          4 December 2026: cookie consent banner added — analytics runs
          with consent denied until you accept (see Analytics and
          cookies).
        </p>
        <p>
          See also our <Link href="/legal/terms">Terms of Use</Link> and{" "}
          <Link href="/legal/disclaimer">Financial Disclaimer</Link>.
        </p>
      </div>
    </article>
  );
}
