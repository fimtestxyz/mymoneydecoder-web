import Link from "next/link";
import { SITE_DESCRIPTION, SITE_URL } from "@/content/site";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description:
    "What MyMoneyDecoder is: a wealth intelligence publication and educational resource for affluent professionals and high-net-worth individuals in Singapore — educational, sourced, independent.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              { name: "About", url: `${SITE_URL}/about` },
            ]),
          ),
        }}
      />

      <header>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
          About
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
          Decode Money. Design Freedom.
        </h1>
      </header>

      <div className="mdx-content mt-10">
        <p>{SITE_DESCRIPTION}</p>
        <p>
          MyMoneyDecoder exists because the language of wealth is often
          dense, the choices are often framed as products, and the people
          who most need a clear picture are the ones least likely to get
          one. Here, wealth is explained in plain language, with the
          arithmetic shown — so readers can reason for themselves.
        </p>

        <h2>What we do</h2>
        <ul>
          <li>
            Explain how wealth, retirement and investment concepts work —
            in plain language, with the arithmetic shown.
          </li>
          <li>
            Publish calculators that run entirely in your browser, so you
            can explore your own numbers without handing them to anyone.
          </li>
          <li>
            Share the founder&apos;s personal journey in banking and in
            designing a life of freedom — educational perspectives, not
            prescriptions.
          </li>
        </ul>

        <h2>What we never do</h2>
        <ul>
          <li>Advice tailored to any individual reader&apos;s circumstances.</li>
          <li>Recommendations of specific products, funds or securities.</li>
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
          We use AI-assisted tools where appropriate to support research,
          drafting and refinement. All published content undergoes
          editorial review, including checks on factual accuracy, source
          reliability and relevance to Singapore&apos;s financial
          landscape.
        </p>
        <p>
          Our aim is to provide readers with practical, thoughtful and
          transparent financial insights. We distinguish factual
          information from opinions and assumptions, and review
          time-sensitive information when necessary. The full standards
          are in the{" "}
          <Link href="/legal/editorial-policy">Editorial Policy</Link>.
        </p>

        <h2>Start here</h2>
        <p>
          New here? Calculate your{" "}
          <Link href="/tools/freedom-calculator">Freedom Score</Link>, browse
          the{" "}
          <Link href="/pillars">six pillars</Link>, or meet the founder on{" "}
          <Link href="/my-story">My Story</Link>.
        </p>
      </div>
    </div>
  );
}
