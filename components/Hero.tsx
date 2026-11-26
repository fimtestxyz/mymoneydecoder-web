import Link from "next/link";
import { PILLARS, TAGLINE } from "@/content/site";
import { SHOW_NEWSLETTER_ON_HOMEPAGE } from "@/config/site";

export default function Hero() {
  return (
    <section className="bg-navy text-ivory">
      <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6 sm:py-28">
        <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-gold">
          {TAGLINE}
        </p>
        {/* Brand wordmark, colour-coded like the logo: "my money" in ivory
            (navy on light backgrounds) and "decoder" in emerald. */}
        <p
          aria-label="mymoneydecoder"
          className="mt-6 font-display text-2xl font-extrabold tracking-tight sm:text-3xl"
        >
          <span className="text-ivory">my money</span>
          <span className="text-emerald">decoder</span>
        </p>
        <h1 className="mx-auto mt-6 max-w-3xl font-display text-4xl font-extrabold leading-tight text-ivory sm:text-5xl lg:text-6xl">
          Your Wealth. Your Freedom. Your Next Chapter.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ivory/85">
          Navigate wealth building, financial independence and wealth
          preservation with greater clarity and confidence.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/wealth-intelligence"
            className="rounded-full bg-emerald px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:bg-emerald/85"
          >
            Explore Wealth Insights
          </Link>
          <Link
            href="/my-story"
            className="rounded-full border border-ivory/40 px-7 py-3.5 font-display text-base font-bold text-ivory transition-colors hover:border-ivory hover:bg-ivory/10"
          >
            Discover My Story
          </Link>
        </div>
        {!SHOW_NEWSLETTER_ON_HOMEPAGE && (
          <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-ivory/20 bg-ivory/10 px-6 py-5 text-left sm:px-8">
            <p className="font-display text-lg font-bold text-ivory">
              What is your Freedom Number?
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ivory/80">
              Estimate the portfolio size and timeline for financial
              independence — based on your own assumptions, in four short
              steps.
            </p>
            <Link
              href="/tools/fire-calculator"
              className="mt-4 inline-flex items-center rounded-full bg-gold px-6 py-3 font-display text-base font-bold text-navy transition-colors hover:bg-gold/85"
            >
              Calculate Your Freedom Number →
            </Link>
          </div>
        )}
        <p className="mt-12 text-xs font-bold uppercase tracking-[0.15em] text-ivory/60">
          {PILLARS.map((pillar) => pillar.title).join("  ·  ")}
        </p>
      </div>
    </section>
  );
}
