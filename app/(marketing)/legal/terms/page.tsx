import Link from "next/link";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms of Use",
  description:
    "Terms for using MyMoneyDecoder: educational content, permitted use, and the limits of the site.",
  path: "/legal/terms",
});

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <BreadcrumbJsonLd trail={[{ name: "Terms of Use", path: "/legal/terms" }]} />
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
          Legal
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
          Terms of Use
        </h1>
      </header>

      <div className="mdx-content mt-10">
        <p>
          These terms govern use of mymoneydecoder.com. By using the site,
          readers accept these terms.
        </p>

        <h2>Educational content</h2>
        <p>
          Content on this site is general educational information. It is not
          financial advice, investment advice, tax advice or legal advice.
          See the{" "}
          <Link href="/legal/disclaimer">Financial Disclaimer</Link> for the
          full statement.
        </p>

        <h2>Permitted use</h2>
        <p>
          Readers may read, share links to, and quote articles with
          attribution for non-commercial purposes. Reproducing whole articles
          without permission is not permitted.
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
          These terms are governed by the laws of Singapore.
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
