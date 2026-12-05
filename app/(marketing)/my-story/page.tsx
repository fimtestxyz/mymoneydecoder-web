import Image from "next/image";
import Link from "next/link";
import { InstagramIcon } from "@/components/SocialIcons";
import Newsletter from "@/components/Newsletter";
import {
  FOUNDER_INSTAGRAM_HANDLE,
  FOUNDER_INSTAGRAM_URL,
  PILLARS,
} from "@/content/site";
import { pageMetadata, personJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title:
    "Yumi Han – Founder of MyMoneyDecoder | Banking & Financial Independence",
  description:
    "Meet Yumi Han, founder of MyMoneyDecoder. A former banker who reached financial independence, I now write about wealth building and financial freedom for affluent professionals and high-net-worth individuals in Singapore.",
  keywords: [
    "Yumi Han",
    "MyMoneyDecoder founder",
    "Financial independence Singapore",
    "Wealth management insights Singapore",
    "Financial freedom Singapore",
    "FIRE Singapore",
  ],
  path: "/my-story",
  ogImage:
    "/api/og?title=Yumi%20Han%20%E2%80%93%20Founder%20of%20MyMoneyDecoder&category=My%20Story&author=Yumi",
});

function SectionHeading({
  eyebrow,
  id,
  title,
  intro,
}: {
  eyebrow: string;
  id: string;
  title: string;
  intro?: string;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="mt-3 font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
      >
        {title}
      </h2>
      {intro ? (
        <p className="mt-4 text-lg leading-relaxed text-slate">{intro}</p>
      ) : null}
    </div>
  );
}

/** Pending-copy shell for the two sections whose text comes from Yumi.
    Clearly marked as a draft note — never finished prose. */
function PendingCopy({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-dashed border-sage bg-white p-6 text-center sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
        Draft — copy coming from Yumi
      </p>
      <p className="mt-3 leading-relaxed text-slate">{children}</p>
      <p className="sr-only">{label}</p>
    </div>
  );
}

export default function MyStoryPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personJsonLd()),
        }}
      />

      {/* 1 — Founder hero. Portrait is the illustrated profile supplied
          in November 2026 (not a photograph; swap in a real photo if
          Yumi sends one). */}
      <section className="bg-navy text-ivory">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid items-center gap-10 md:grid-cols-[1.15fr_1fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
                Founder of MyMoneyDecoder
              </p>
              <h1 className="mt-4 font-display text-5xl font-extrabold leading-none text-ivory sm:text-6xl">
                Yumi Han
              </h1>
              <p className="mt-4 font-display text-2xl font-bold leading-snug text-gold sm:text-[1.75rem]">
                Financially independent. Still ambitious.
              </p>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ivory/85">
                I&apos;m the founder of MyMoneyDecoder, a wealth
                intelligence platform for affluent professionals and
                high-net-worth individuals in Singapore. With 17+ years of
                banking experience behind me, I now write about building
                wealth and designing financial freedom from my own
                experience.
              </p>
              <p className="mt-4 max-w-xl leading-relaxed text-ivory/70">
                My work has spanned banking and financial services, digital
                acquisition and customer analytics, wealth sales analytics,
                and hands-on data work with SQL and business intelligence.
              </p>
            </div>
            <figure className="overflow-hidden rounded-2xl border border-gold/40 bg-white/5">
              <Image
                src="/images/yumi-profile.jpg"
                alt="Illustrated portrait of Yumi Han, founder of MyMoneyDecoder"
                width={1280}
                height={1280}
                preload
                className="h-auto w-full"
              />
              <figcaption className="px-6 py-4 text-center text-sm leading-relaxed text-ivory/70">
                Illustrated portrait of Yumi — founder of MyMoneyDecoder.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Six pillars, shrunk to a single row of text links. */}
      <nav
        aria-label="The six pillars of MyMoneyDecoder"
        className="border-b border-sage bg-ivory"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-2 gap-y-1 px-4 py-4 text-sm sm:px-6">
          <span className="font-display font-bold text-navy">
            Explore the six pillars:
          </span>
          {PILLARS.map((pillar, index) => (
            <span key={pillar.slug} className="flex items-center gap-2">
              {index > 0 ? (
                <span aria-hidden="true" className="text-sage">
                  ·
                </span>
              ) : null}
              <Link
                href={pillar.href}
                className="font-medium text-emerald underline-offset-2 hover:text-navy hover:underline"
              >
                {pillar.title}
              </Link>
            </span>
          ))}
        </div>
      </nav>

      {/* 2 — Career: 3 sentences, first person. The single body
          mention of the years figure lives here. */}
      <section
        aria-labelledby="career-heading"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
      >
        <SectionHeading
          eyebrow="Career"
          id="career-heading"
          title="My Career in Banking"
        />
        <div className="mx-auto mt-10 max-w-3xl space-y-5 text-lg leading-relaxed text-slate">
          <p>
            I bring 17+ years of experience in the banking industry,
            spanning digital acquisition, wealth sales analytics and
            data-driven business decision-making.
          </p>
          <p>
            During my banking career, including a Vice President role, I
            worked at the intersection of banking, technology, data and
            customer behaviour.
          </p>
          <p>
            That experience gave me an understanding of how financial
            institutions operate, how customers interact with financial
            products, and how data and analytics can support better
            business and financial decisions.
          </p>
        </div>
      </section>

      {/* 3 — My turning point: copy from Yumi, pending. */}
      <section
        aria-labelledby="turning-point-heading"
        className="border-t border-sage bg-ivory"
      >
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHeading
            eyebrow="My Story"
            id="turning-point-heading"
            title="My Turning Point"
          />
          <PendingCopy label="turning point">
            Yumi&apos;s turning point — copy coming from Yumi. The story of
            the moment that changed how I thought about money and work will
            appear here.
          </PendingCopy>
        </div>
      </section>

      {/* 4 — How I reached FI: copy from Yumi, pending. */}
      <section
        aria-labelledby="fi-heading"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
      >
        <SectionHeading
          eyebrow="My Story"
          id="fi-heading"
          title="How I Reached FI"
        />
        <PendingCopy label="how I reached FI">
          Copy coming from Yumi — the year (or age) I reached financial
          independence, the approach I took, and what went wrong along the
          way will appear here.
        </PendingCopy>
        <p className="mt-10 text-center">
          <Link
            href="/tools/freedom-calculator"
            className="inline-block rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
          >
            Calculate Your Freedom Score →
          </Link>
        </p>
      </section>

      {/* 5 — Motherhood: one paragraph. */}
      <section
        aria-labelledby="motherhood-heading"
        className="border-t border-sage bg-ivory"
      >
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHeading
            eyebrow="Motherhood"
            id="motherhood-heading"
            title="A Different Perspective on Wealth"
          />
          <div className="mx-auto mt-10 max-w-3xl text-lg leading-relaxed text-slate">
            <p>
              Becoming a mother at 43 changed how I viewed success and
              financial freedom. After years of building a career in
              banking, I began to see wealth differently — no longer just
              about career progression, income or accumulating assets, but
              about having the freedom to spend time with family, support
              my child&apos;s development, explore new interests and pursue
              meaningful work. Financial independence, I realised, should
              serve a bigger purpose: the freedom to live a life aligned
              with my priorities.
            </p>
          </div>
        </div>
      </section>

      {/* 6 — Why MyMoneyDecoder: one paragraph. */}
      <section
        aria-labelledby="why-heading"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
      >
        <SectionHeading
          eyebrow="The Mission"
          id="why-heading"
          title="Why I Founded MyMoneyDecoder"
        />
        <div className="mx-auto mt-10 max-w-3xl text-lg leading-relaxed text-slate">
          <p>
            I founded MyMoneyDecoder to bridge the gap between complex
            financial information and practical financial decisions. My
            years in banking — and my own journey to financial independence
            — taught me that good financial decisions need more than
            knowing which products exist: people need to understand their
            financial position, evaluate their options, optimise their
            resources and decide in line with their long-term goals.
            MyMoneyDecoder exists to make wealth knowledge more
            accessible, practical and actionable, and my vision is for it
            to grow beyond a content site into a wealth intelligence
            platform — financial education, practical insights, interactive
            calculators and decision-making tools that help people take
            greater ownership of their financial futures.
          </p>
        </div>
      </section>

      {/* 7 — Philosophy: the existing quote, kept as a pull quote. */}
      <section
        aria-labelledby="philosophy-heading"
        className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-20"
      >
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
          My Philosophy
        </p>
        <h2 id="philosophy-heading" className="sr-only">
          My Philosophy
        </h2>
        <blockquote className="mx-auto mt-6 max-w-3xl font-display text-3xl font-extrabold leading-tight text-navy sm:text-5xl">
          “Money should give you choices, not just things to buy.”
        </blockquote>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate">
          I believe wealth should serve a purpose beyond accumulation. It
          should provide security, opportunities, flexibility and
          ultimately, freedom.
        </p>
        <p className="mt-8 font-display text-xl font-bold text-emerald">
          Decode Money. Design Freedom.
        </p>
      </section>

      {/* 8 — Call to action. */}
      <section aria-labelledby="cta-heading" className="bg-navy text-ivory">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <h2
            id="cta-heading"
            className="mx-auto max-w-3xl font-display text-3xl font-extrabold leading-tight text-ivory sm:text-4xl"
          >
            Start Designing Your Financial Freedom
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-ivory/85">
            Whether you are building your first investment portfolio,
            optimising substantial cash reserves or planning your financial
            independence, MyMoneyDecoder aims to help you make more informed
            financial decisions.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/tools/freedom-calculator"
              className="w-full shrink-0 rounded-full bg-emerald px-7 py-3.5 text-center font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85 sm:w-auto"
            >
              Calculate Your Freedom Score →
            </Link>
            <Link
              href="/articles"
              className="w-full rounded-full border border-ivory/40 px-7 py-3.5 text-center font-display text-base font-bold text-ivory transition-colors hover:border-ivory sm:w-auto"
            >
              Explore Wealth Insights
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter signup, moved up directly under the story. The
          default variant keeps its ids distinct from the footer's
          compact variant. */}
      <Newsletter source="my-story" />

      {/* Follow the founder — moved up under the story with the
          newsletter, not just in the footer. */}
      <section
        aria-labelledby="follow-founder-heading"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6"
      >
        <div className="mx-auto max-w-3xl text-center">
          <h2
            id="follow-founder-heading"
            className="font-display text-2xl font-extrabold leading-tight text-navy"
          >
            Follow the founder
          </h2>
          <p className="mt-3 leading-relaxed text-slate">
            I share founder updates and short money notes on Instagram —
            the thinking behind the articles, in shorter form.
          </p>
          <p className="mt-6">
            <a
              href={FOUNDER_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-7 py-3.5 font-display text-base font-bold text-navy transition-colors hover:bg-gold/85"
            >
              <InstagramIcon className="h-5 w-5" />
              Follow {FOUNDER_INSTAGRAM_HANDLE}
            </a>
          </p>
        </div>
      </section>

      {/* 9 — Disclaimer: one consolidated block. Merges the previous
          page disclaimer, the "not a licensed financial adviser" line
          from the removed expertise section, and the
          "educational example" note from the FI journey. The site
          footer keeps its own line. */}
      <div className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <aside
          aria-label="Disclaimer"
          className="mx-auto max-w-3xl rounded-lg border border-sage border-l-4 border-l-gold bg-sage/50 px-5 py-4"
        >
          <p className="text-sm leading-relaxed text-slate">
            <strong className="text-navy">Important:</strong> I share
            professional perspectives and my own financial independence
            experiences for educational and informational purposes only.
            Content published on MyMoneyDecoder does not constitute
            personalised financial, investment, tax or legal advice. I am
            not a licensed financial adviser.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            My financial independence journey reflects my own
            circumstances, choices and timing. It is shared as an
            educational example — not as a promise that any reader will
            reach the same outcome.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate">
            Read our{" "}
            <Link
              href="/legal/editorial-policy"
              className="font-medium text-emerald underline underline-offset-2 hover:text-navy"
            >
              Editorial Policy
            </Link>{" "}
            and{" "}
            <Link
              href="/legal/disclaimer"
              className="font-medium text-emerald underline underline-offset-2 hover:text-navy"
            >
              Financial Disclaimer
            </Link>
            .
          </p>
        </aside>
      </div>
    </>
  );
}
