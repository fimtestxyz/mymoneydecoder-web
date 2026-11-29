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

        <h2>How content is produced</h2>
        <p>
          Every article is written by the founder and reviewed against its
          cited sources before publication. Figures are checked against
          the source at the time of writing, and the source is linked so
          readers can verify it. Where a figure is an illustration, the
          article says so. Corrections are made openly. The full standards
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
