import Link from "next/link";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Editorial Policy",
  description:
    "How MyMoneyDecoder produces content: educational, sourced, independent — and never advice tailored to an individual reader.",
  path: "/legal/editorial-policy",
});

export default function EditorialPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <BreadcrumbJsonLd trail={[{ name: "Editorial Policy", path: "/legal/editorial-policy" }]} />
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
          Legal
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
          Editorial Policy
        </h1>
      </header>

      <div className="mdx-content mt-10">
        <p>
          MyMoneyDecoder is a wealth intelligence publication and educational
          resource. This policy explains how content is produced, what readers
          can expect from it, and where its limits are.
        </p>

        <h2>What we publish</h2>
        <ul>
          <li>
            Explanations of how wealth, retirement and investment concepts
            work — in plain language, with the arithmetic shown.
          </li>
          <li>
            Educational perspectives from the founder&apos;s personal journey
            in banking and in designing a life of freedom.
          </li>
          <li>
            Sourced figures and rules, with links to the original publisher —
            for example the CPF Board, IRAS, MAS and the SGX.
          </li>
        </ul>

        <h2>What we never publish</h2>
        <ul>
          <li>
            Advice tailored to any individual reader&apos;s circumstances.
          </li>
          <li>
            Recommendations of specific products, funds or securities.
          </li>
          <li>Target returns, forecasts presented as fact, or guarantees.</li>
          <li>Tax or legal advice.</li>
        </ul>

        <h2>Our Editorial Approach</h2>
        <p>
          Every MyMoneyDecoder article is developed under the editorial
          direction of our founder, drawing on banking experience,
          independent research and original financial analysis.
        </p>
        <p>
          MyMoneyDecoder may use AI-assisted tools to support research,
          analysis and content development. Published material is reviewed
          and edited for clarity, accuracy and relevance. Sources and
          assumptions are provided where appropriate.
        </p>
        <p>
          Our aim is to provide readers with practical, thoughtful and
          transparent financial insights. We distinguish factual
          information from opinions and assumptions, and review
          time-sensitive information when necessary.
        </p>
        <ul>
          <li>
            Figures are checked against the source at the time of writing,
            and the source is linked so readers can verify it.
          </li>
          <li>
            Where a figure is an illustration — for example a spending
            example — the article says so.
          </li>
          <li>
            Corrections are made openly: when a published figure is found
            to be wrong, the article is updated and the update is noted.
          </li>
        </ul>

        <h2>Independence</h2>
        <p>
          MyMoneyDecoder does not accept payment for coverage. No article is
          sponsored, and no product mentioned in an article is there because
          a provider paid for it. If that ever changes, it will be disclosed
          in the article itself.
        </p>

        <h2>Readers</h2>
        <p>
          Content is written for adults in Singapore who want to understand
          money better. Nothing here is a substitute for advice from a
          licensed professional about a specific decision. See the{" "}
          <Link href="/legal/disclaimer">Financial Disclaimer</Link>.
        </p>
      </div>
    </article>
  );
}
