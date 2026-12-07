import Link from "next/link";
import { FOUNDER_LINE } from "@/content/site";

export default function Founder() {
  return (
    <section aria-labelledby="founder-heading" className="bg-navy text-ivory">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
            Meet the Founder
          </p>
          <h2
            id="founder-heading"
            className="mt-4 font-display text-3xl font-extrabold leading-tight text-ivory sm:text-4xl"
          >
            Built on Financial Experience. Designed for Financial Freedom.
          </h2>
          {/* Intro is the Homepage Final Requirements §8 text, with the
              years figure corrected to 20 per the user's decision
              2026-12-07 (About v3.0 decision 1): the "20 Years in
              Banking" article is correct and "17+ years" was wrong. */}
          <p className="mt-6 text-lg leading-relaxed text-ivory/85">
            Banking professional turned entrepreneur. With 20 years of
            experience in banking, digital acquisition and wealth analytics,
            I created MyMoneyDecoder to make wealth and financial
            independence easier to understand.
          </p>
          <p className="mt-4 text-base leading-relaxed text-ivory/70">
            {FOUNDER_LINE}
          </p>
          <Link
            href="/my-story"
            className="mt-8 inline-block rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
          >
            Discover My Story
          </Link>
        </div>
      </div>
    </section>
  );
}
