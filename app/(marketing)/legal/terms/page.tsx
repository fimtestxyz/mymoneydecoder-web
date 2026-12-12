import Link from "next/link";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/PageHeader";

export const metadata = pageMetadata({
  title: "Terms of Use",
  description:
    "Terms for using MyMoneyDecoder: educational content, permitted use, and the limits of the site.",
  path: "/legal/terms",
});

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-container-reading px-4 py-section sm:px-6">
      <BreadcrumbJsonLd trail={[{ name: "Terms of Use", path: "/legal/terms" }]} />
      <PageHeader
        variant="standard"
        eyebrow="Legal"
        title="Terms of Use"
      />

      <div className="mdx-content mt-10">
        <p>
          <em>Last updated: 11 December 2026.</em>
        </p>
        <p>
          These terms govern use of mymoneydecoder.com. By using the site,
          readers accept these terms. The site is written for adults; if you
          are under 18, please use it only with a parent or guardian&apos;s
          involvement, and do not submit comments or sign up for email
          updates.
        </p>

        <h2>Educational content</h2>
        <p>
          Content on this site — including its calculators and tools — is
          general educational information. MyMoneyDecoder is not licensed by
          the Monetary Authority of Singapore (MAS) and does not provide
          financial advice. Nothing here is financial advice, investment
          advice, tax advice or legal advice. See the{" "}
          <Link href="/legal/disclaimer">Financial Disclaimer</Link> for the
          full statement.
        </p>

        <h2>Calculators and tools</h2>
        <p>
          Calculator results are arithmetic on the figures and assumptions
          you enter. They are illustrations for learning, not forecasts,
          guarantees or recommendations, and small changes to your inputs
          can change the result a lot. Check any decision against the
          original source — and, where it matters, a licensed professional —
          before acting.
        </p>

        <h2>Permitted use</h2>
        <p>
          Readers may read, share links to, and quote articles with
          attribution for non-commercial purposes. Reproducing whole articles
          without permission is not permitted.
        </p>

        <h2>Comments and reader content</h2>
        <p>
          Where comments are open, you keep ownership of what you write, and
          you give MyMoneyDecoder permission to publish it on the site.
          Comments are reviewed before publication; we may decline, edit for
          clarity, or remove any comment — for example one that is abusive,
          promotional, unlawful, or contains someone else&apos;s personal or
          financial details. Do not post account numbers, identification
          numbers, or other sensitive details, yours or anyone else&apos;s.
          You are responsible for what you post, and a comment is the
          commenter&apos;s view, not MyMoneyDecoder&apos;s. How comment data
          is handled is explained in the{" "}
          <Link href="/legal/privacy">Privacy Policy</Link>.
        </p>

        <h2>Accuracy</h2>
        <p>
          Figures are checked against their cited sources at the time of
          writing, and sources are linked so readers can verify them. Rules
          and figures change; the site is provided as-is, without warranty
          of any kind.
        </p>

        <h2>Liability</h2>
        <p>
          To the fullest extent permitted by law, MyMoneyDecoder and its
          founder are not liable for any loss arising from use of, or reliance
          on, content on this site.
        </p>

        <h2>Governing law</h2>
        <p>
          These terms are governed by the laws of Singapore, and any dispute
          arising from them or from use of the site is subject to the
          exclusive jurisdiction of the courts of Singapore.
        </p>

        <h2>Severability</h2>
        <p>
          If any part of these terms is found to be unenforceable, that part
          is read down or removed only to the extent needed, and the rest of
          the terms continue to apply.
        </p>

        <h2>Changes</h2>
        <p>
          These terms may be updated from time to time. Continued use of the
          site after an update constitutes acceptance of the updated terms.
        </p>
      </div>
    </article>
  );
}
