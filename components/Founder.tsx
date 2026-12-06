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
            Banking Expertise. A Personal Understanding of Financial
            Freedom.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-ivory/85">
            With 17+ years in banking — spanning digital acquisition,
            wealth sales analytics and data-driven business decisions —
            Yumi spent her career inside a bank, watching how wealth is
            actually built — and how rarely anyone explains it plainly.
            After becoming a mother at 43, she began designing a different
            kind of life: one where money serves freedom, not the other way
            around. That is why she created MyMoneyDecoder.
          </p>
          <p className="mt-4 text-base leading-relaxed text-ivory/70">
            {FOUNDER_LINE}
          </p>
          <Link
            href="/my-story"
            className="mt-8 inline-block rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
          >
            Read My Story
          </Link>
        </div>
      </div>
    </section>
  );
}
