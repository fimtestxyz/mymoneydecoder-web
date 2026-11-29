import Image from "next/image";
import Link from "next/link";
import Newsletter from "@/components/Newsletter";
import { InstagramIcon } from "@/components/SocialIcons";
import {
  FOUNDER_INSTAGRAM_HANDLE,
  FOUNDER_INSTAGRAM_URL,
  FOUNDER_LINE,
} from "@/content/site";
import { pageMetadata, personJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "My Story — Yumi",
  description:
    "From banking to building a life of freedom — Yumi's personal journey, and why she started MyMoneyDecoder.",
  path: "/my-story",
  ogImage:
    "/api/og?title=From%20Banking%20to%20Building%20a%20Life%20of%20Freedom.&category=My%20Story&author=Yumi",
});

export default function MyStoryPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personJsonLd()),
        }}
      />
      <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
            My Story
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
            From Banking to Building a Life of Freedom.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-slate">
            A former banker&apos;s answer to a simple problem: money is
            rarely explained plainly. MyMoneyDecoder is where Yumi writes
            down what she learned inside the bank — so readers can see
            their own numbers clearly and design a life around them.
          </p>
        </header>

        {/* Portrait of Yumi — the illustrated profile she supplied in
            November 2026 (not a photograph; swap in a real photo if she
            sends one). */}
        <figure className="mt-10 overflow-hidden rounded-xl border border-sage bg-white">
          <Image
            src="/images/yumi-profile.jpg"
            alt="Yumi, founder of MyMoneyDecoder"
            width={1280}
            height={1280}
            preload
            className="h-auto w-full"
          />
          <figcaption className="px-6 py-4 text-center text-sm leading-relaxed text-slate">
            Yumi — founder of MyMoneyDecoder.
          </figcaption>
        </figure>

        <div className="mdx-content mt-10">
          <p>
            Yumi spent her career inside a bank in Singapore, watching how
            wealth is actually built. She saw clients with the same income
            end up in very different places — and the difference was rarely
            the salary. It was clarity: knowing the numbers, understanding
            the options, and making decisions on purpose rather than by
            default.
          </p>
          <p>
            She also saw how rarely anyone explains money plainly. The
            language of wealth is often dense, the choices are often framed
            as products, and the people who most need a clear picture are
            the ones least likely to get one.
          </p>
          <p>
            At 43, Yumi became a mother — and the question changed. It was no
            longer only about growing wealth. It was about designing a life:
            time with her child, work she chose, and the freedom to say yes
            to what matters and no to what does not. That is the heart of Fat
            FIRE for her — not a number on a spreadsheet, but a life with
            room in it.
          </p>
          <p>
            MyMoneyDecoder is where she writes down what she has learned —
            the systems behind savings rates, the arithmetic of financial
            independence, the trade-offs inside a portfolio, and the quiet
            work of protecting wealth for the next generation. Everything
            here is educational: perspectives and explanations, with sources,
            so readers can reason for themselves.
          </p>
          <p>
            <strong>{FOUNDER_LINE}</strong>
          </p>
          <p>
            Questions and conversation are welcome — the newsletter is the
            best place to follow along.
          </p>
        </div>

        {/* Follow the founder — the personal account, distinct from the
            publication's @mymoneydecoder. */}
        <section
          aria-labelledby="follow-founder-heading"
          className="mt-12 rounded-2xl bg-navy px-6 py-8 text-ivory sm:px-8"
        >
          <h2
            id="follow-founder-heading"
            className="font-display text-2xl font-extrabold leading-tight text-ivory"
          >
            Follow the founder
          </h2>
          <p className="mt-3 leading-relaxed text-ivory/85">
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
        </section>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/tools/freedom-calculator"
            className="shrink-0 whitespace-nowrap rounded-full bg-emerald px-7 py-3.5 text-center font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
          >
            Calculate Your Freedom Score →
          </Link>
          <Link
            href="/articles"
            className="rounded-full border border-sage bg-white px-7 py-3.5 text-center font-display text-base font-bold text-navy transition-colors hover:border-emerald hover:text-emerald"
          >
            Start reading
          </Link>
        </div>
      </article>
      <Newsletter source="my-story" />
    </>
  );
}
