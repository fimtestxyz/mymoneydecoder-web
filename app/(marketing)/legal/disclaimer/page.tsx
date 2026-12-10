import Link from "next/link";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Financial Disclaimer",
  description:
    "MyMoneyDecoder is a wealth intelligence publication and educational resource. Content on this site is general educational information and is not financial advice.",
  path: "/legal/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <BreadcrumbJsonLd trail={[{ name: "Financial Disclaimer", path: "/legal/disclaimer" }]} />
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
          Legal
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
          Financial Disclaimer
        </h1>
      </header>

      <div className="mdx-content mt-10">
        <p>
          MyMoneyDecoder is a wealth intelligence publication and educational
          resource. Everything on this site — articles, explainers and
          commentary — is general educational information. It is not financial
          advice, investment advice, tax advice or legal advice, and it is not
          a recommendation to buy, sell or hold any product.
        </p>

        <h2>General information only</h2>
        <p>
          Content is written for a general audience in Singapore. It does not
          take into account any individual reader&apos;s objectives, financial
          situation or needs. A framing that fits one household may not fit
          another, and illustrations in articles are examples, not targets.
        </p>

        <h2>Figures change</h2>
        <p>
          Rates, thresholds, contribution caps and scheme rules change over
          time. Figures in articles were checked against the cited source at
          the time of writing; readers are encouraged to verify current
          figures with the original source — for example the CPF Board, IRAS
          or MAS — before relying on them.
        </p>

        <h2>No liability</h2>
        <p>
          MyMoneyDecoder and its founder accept no liability for any loss
          arising from reliance on content on this site. Readers who are
          considering a financial decision may wish to speak with a licensed
          financial adviser.
        </p>

        <h2>How we write</h2>
        <p>
          Our standards are set out in the{" "}
          <Link href="/legal/editorial-policy">Editorial Policy</Link>. We do
          not recommend specific products, we do not publish target returns,
          and we do not provide advice tailored to any individual reader.
        </p>
      </div>
    </article>
  );
}
