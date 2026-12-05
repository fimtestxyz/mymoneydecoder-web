import Image from "next/image";
import Link from "next/link";
import { InstagramIcon } from "@/components/SocialIcons";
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
    "Meet Yumi Han, founder of MyMoneyDecoder. With 17+ years of banking experience and a personal financial independence journey, she shares insights on wealth building, financial freedom and smarter financial decisions in Singapore.",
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

const BACKGROUND_EXPERTISE = [
  {
    title: "Banking and financial services",
    body: "How banks work, what financial products do, and how customers actually use them.",
  },
  {
    title: "Digital acquisition and customer analytics",
    body: "Reaching customers online, and reading behaviour in the data behind it.",
  },
  {
    title: "Wealth sales analytics and business intelligence",
    body: "Turning wealth-business data into decisions — what sells, to whom, and why.",
  },
  {
    title: "Data-driven decision-making",
    body: "Letting evidence, not instinct, settle business and financial questions.",
  },
  {
    title: "SQL, Impala and BI analytics",
    body: "Hands-on technical work: querying, modelling and reporting on real data.",
  },
];

const PILLAR_DESCRIPTIONS: Record<string, string> = {
  "wealth-foundations": "Build a strong financial foundation.",
  "wealth-building": "Grow and compound your wealth.",
  "fire-and-freedom": "Know your number. Design your financial independence.",
  "wealth-optimisation": "Make your wealth work smarter.",
  "wealth-preservation": "Protect what you've built.",
  "life-and-money": "Align your money with the life you want.",
};

const EXPERTISE_CARDS = [
  {
    title: "Banking & Financial Services",
    body: "Understanding banking products, financial services and customer needs.",
  },
  {
    title: "Wealth & Financial Decision-Making",
    body: "Understanding wealth-related business, financial planning considerations and investment decision-making.",
  },
  {
    title: "Data & Analytics",
    body: "SQL, Impala, Business Intelligence and data-driven insights.",
  },
  {
    title: "Digital & Technology",
    body: "Digital acquisition, customer behaviour and the application of technology in business.",
  },
];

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
              <p className="mt-4 font-display text-lg font-bold text-ivory/90">
                Banking Professional | Wealth Intelligence | Financial
                Independence
              </p>
              <p className="mt-6 font-display text-2xl font-bold leading-snug text-gold sm:text-[1.75rem]">
                “17+ years in banking. A personal journey towards financial
                independence. A mission to help people make smarter wealth
                decisions.”
              </p>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ivory/85">
                Yumi is the founder of MyMoneyDecoder, a Singapore-based
                wealth intelligence platform dedicated to helping individuals
                make informed financial decisions, build wealth and achieve
                greater financial freedom.
              </p>
              <p className="mt-4 max-w-xl leading-relaxed text-ivory/70">
                Banking professional turned entrepreneur. 17+ years of
                banking experience. A personal journey towards financial
                independence. Building a smarter way to understand wealth.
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

      {/* 2 — Professional background */}
      <section
        aria-labelledby="background-heading"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
      >
        <SectionHeading
          eyebrow="Professional Background"
          id="background-heading"
          title="17+ Years of Banking Experience"
        />
        <div className="mx-auto mt-10 max-w-3xl space-y-5 text-lg leading-relaxed text-slate">
          <p>
            Yumi brings more than 17 years of experience in the banking
            industry, with professional experience spanning digital
            acquisition, wealth sales analytics and data-driven business
            decision-making.
          </p>
          <p>
            During her banking career, including her experience in a Vice
            President role, she worked at the intersection of banking,
            technology, data and customer behaviour.
          </p>
          <p>
            Her professional experience has given her an understanding of
            how financial institutions operate, how customers interact with
            financial products and how data and analytics can support better
            business and financial decisions.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BACKGROUND_EXPERTISE.map((item, index) => (
            <div
              key={item.title}
              className="rounded-2xl border border-sage bg-white p-6"
            >
              <p className="font-display text-sm font-bold text-emerald">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-2 font-display text-lg font-bold leading-snug text-navy">
                {item.title}
              </h3>
              <p className="mt-2 leading-relaxed text-slate">{item.body}</p>
            </div>
          ))}
          {/* Sixth cell keeps the grid balanced and states the boundary
              plainly: no employer names, dates or results are published
              until verified against Yumi's actual resume. */}
          <div className="rounded-2xl border border-dashed border-sage bg-ivory p-6">
            <p className="font-display text-sm font-bold text-emerald">—</p>
            <h3 className="mt-2 font-display text-lg font-bold leading-snug text-navy">
              Verified as we go
            </h3>
            <p className="mt-2 leading-relaxed text-slate">
              Employer names, employment dates and specific results are
              added only after verification against Yumi&apos;s actual
              resume.
            </p>
          </div>
        </div>
      </section>

      {/* 3 — Personal financial independence journey */}
      <section
        aria-labelledby="journey-heading"
        className="border-t border-sage bg-ivory"
      >
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHeading
            eyebrow="Personal Journey"
            id="journey-heading"
            title="Financial Independence: Beyond the Paycheque"
          />
          <div className="mx-auto mt-10 max-w-3xl space-y-5 text-lg leading-relaxed text-slate">
            <p>
              Financial independence is not just a concept Yumi writes
              about. It is a milestone she has personally worked towards and
              achieved through years of disciplined saving, investing and
              financial planning.
            </p>
            <p>
              After more than 17 years in banking, Yumi reached a point
              where her accumulated wealth and investment income gave her
              the financial flexibility to transition away from a
              traditional salaried career and pursue a different definition
              of success.
            </p>
            <p>
              Her journey reinforced an important belief: financial
              independence is not necessarily about accumulating the most
              wealth. It is about creating enough financial security and
              flexibility to make meaningful choices.
            </p>
            <p>
              For Yumi, that means having more time for her family, raising
              her child, pursuing entrepreneurship and building something
              meaningful through MyMoneyDecoder.
            </p>
            <p>
              She believes financial independence should ultimately be
              measured not only by the wealth you accumulate, but also by
              the freedom it gives you to live the life you choose.
            </p>
          </div>

          {/* Milestone panel — prominent, but no numbers: no portfolio
              values, income, holdings or balances are published. */}
          <div className="mx-auto mt-12 max-w-3xl rounded-2xl border-l-4 border-l-gold bg-navy px-6 py-10 text-center text-ivory sm:px-10">
            <p className="font-display text-3xl font-extrabold leading-tight text-ivory sm:text-4xl">
              “Financially Independent. Still Ambitious.”
            </p>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-ivory/85">
              Financial freedom gave Yumi the flexibility to pursue
              entrepreneurship, spend more time with family and redefine
              what success means.
            </p>
          </div>
          <p className="mx-auto mt-6 max-w-3xl text-center text-sm leading-relaxed text-slate">
            Her journey reflects her own circumstances, choices and timing.
            It is shared as an educational example — not as a promise that
            any reader will reach the same outcome.
          </p>
        </div>
      </section>

      {/* 4 — Motherhood and a new definition of success */}
      <section
        aria-labelledby="motherhood-heading"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
      >
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr] md:items-start">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
              Motherhood
            </p>
            <h2
              id="motherhood-heading"
              className="mt-3 font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl"
            >
              A Different Perspective on Wealth
            </h2>
            <p className="mt-6 rounded-2xl border-l-4 border-l-gold bg-ivory px-6 py-5 font-display text-xl font-bold leading-relaxed text-navy">
              “For Yumi, wealth is not simply what you own. It is also what
              your financial decisions allow you to experience.”
            </p>
          </div>
          <div className="space-y-5 text-lg leading-relaxed text-slate">
            <p>
              Becoming a mother at 43 changed how Yumi viewed success and
              financial freedom.
            </p>
            <p>
              After years of building a career in banking, she began to see
              wealth from a different perspective.
            </p>
            <p>
              It was no longer just about career progression, income or
              accumulating assets. It was also about having the freedom to
              spend time with family, support her child&apos;s development,
              explore new interests and pursue meaningful work.
            </p>
            <p>
              This experience strengthened her belief that financial
              independence should serve a bigger purpose: creating the
              freedom to live a life aligned with one&apos;s priorities.
            </p>
          </div>
        </div>
      </section>

      {/* 5 — Why MyMoneyDecoder exists */}
      <section
        aria-labelledby="why-heading"
        className="border-t border-sage bg-ivory"
      >
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHeading
            eyebrow="The Mission"
            id="why-heading"
            title="Why I Founded MyMoneyDecoder"
          />
          <div className="mx-auto mt-10 max-w-3xl space-y-5 text-lg leading-relaxed text-slate">
            <p>
              Yumi founded MyMoneyDecoder to bridge the gap between complex
              financial information and practical financial decisions.
            </p>
            <p>
              Having spent more than 17 years in banking and experienced
              her own financial independence journey, she understands that
              making good financial decisions requires more than simply
              knowing which financial products are available.
            </p>
            <p>
              People need to understand their financial position, evaluate
              their options, optimise their resources and make decisions
              aligned with their long-term goals.
            </p>
            <p>
              MyMoneyDecoder was created to make wealth knowledge more
              accessible, practical and actionable.
            </p>
            <p>
              Her vision is to build more than a financial content website.
              She envisions MyMoneyDecoder evolving into a wealth
              intelligence platform that combines financial education,
              practical insights, interactive calculators and useful
              decision-making tools to help individuals take greater
              ownership of their financial futures.
            </p>
          </div>
        </div>
      </section>

      {/* 6 — Six wealth pillars */}
      <section
        aria-labelledby="pillars-heading"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
      >
        <SectionHeading
          eyebrow="The Publication"
          id="pillars-heading"
          title="The Six Pillars of MyMoneyDecoder"
          intro="Everything on MyMoneyDecoder sits under six pillars — the same six that organise every article and tool on the site."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((pillar) => (
            <Link
              key={pillar.slug}
              href={pillar.href}
              className="group rounded-2xl border border-sage bg-white p-6 transition-colors hover:border-emerald"
            >
              <p className="font-display text-sm font-bold text-emerald">
                {pillar.number}
              </p>
              <h3 className="mt-2 font-display text-xl font-bold leading-snug text-navy group-hover:text-emerald">
                {pillar.title}
              </h3>
              <p className="mt-2 leading-relaxed text-slate">
                {PILLAR_DESCRIPTIONS[pillar.slug]}
              </p>
              <p className="mt-4 font-display text-sm font-bold text-emerald">
                Explore the pillar →
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 7 — Professional expertise */}
      <section
        aria-labelledby="expertise-heading"
        className="border-t border-sage bg-ivory"
      >
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHeading
            eyebrow="Professional Expertise"
            id="expertise-heading"
            title="Where Banking, Data and Wealth Meet"
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {EXPERTISE_CARDS.map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-sage bg-white p-6 sm:p-8"
              >
                <h3 className="font-display text-xl font-bold leading-snug text-navy">
                  {card.title}
                </h3>
                <p className="mt-3 leading-relaxed text-slate">
                  {card.body}
                </p>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-3xl text-center text-sm leading-relaxed text-slate">
            Yumi&apos;s background is professional banking and data
            experience. She is not a licensed financial adviser, and nothing
            on this site is personalised financial advice.
          </p>
        </div>
      </section>

      {/* 8 — Founder philosophy */}
      <section
        aria-labelledby="philosophy-heading"
        className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-20"
      >
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
          My Philosophy
        </p>
        <h2
          id="philosophy-heading"
          className="sr-only"
        >
          My Philosophy
        </h2>
        <blockquote className="mx-auto mt-6 max-w-3xl font-display text-3xl font-extrabold leading-tight text-navy sm:text-5xl">
          “Money should give you choices, not just things to buy.”
        </blockquote>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate">
          Yumi believes wealth should serve a purpose beyond accumulation.
          It should provide security, opportunities, flexibility and
          ultimately, freedom.
        </p>
        <p className="mt-8 font-display text-xl font-bold text-emerald">
          Decode Money. Design Freedom.
        </p>
      </section>

      {/* 9 — Call to action */}
      <section
        aria-labelledby="cta-heading"
        className="bg-navy text-ivory"
      >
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
            <Link
              href="/pillars"
              className="w-full rounded-full border border-ivory/40 px-7 py-3.5 text-center font-display text-base font-bold text-ivory transition-colors hover:border-ivory sm:w-auto"
            >
              Explore Our Wealth Pillars
            </Link>
          </div>
        </div>
      </section>

      {/* Follow the founder — kept from the previous page. */}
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
            Yumi shares founder updates and short money notes on Instagram
            — the thinking behind the articles, in shorter form.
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

      {/* Educational disclaimer — the brief's wording, with links to the
          editorial policy and the full financial disclaimer. */}
      <div className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <aside
          aria-label="Disclaimer"
          className="mx-auto max-w-3xl rounded-lg border border-sage border-l-4 border-l-gold bg-sage/50 px-5 py-4"
        >
          <p className="text-sm leading-relaxed text-slate">
            <strong className="text-navy">Important:</strong> Yumi shares
            professional perspectives and personal financial independence
            experiences for educational and informational purposes only.
            Content published on MyMoneyDecoder does not constitute
            personalised financial, investment, tax or legal advice.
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
