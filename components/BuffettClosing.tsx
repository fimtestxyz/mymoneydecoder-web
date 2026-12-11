import Link from "next/link";

/**
 * Closing section — the article's final message, plus the two calls to
 * action. Mirrors SrsClosing: the Freedom Score calculator is the
 * signature next step, and the home page is the way back into the site.
 */
export default function BuffettClosing() {
  return (
    <section aria-labelledby="buffett-closing-heading" className="mt-4">
      <h2
        id="buffett-closing-heading"
        className="font-display text-2xl font-extrabold leading-tight text-navy"
      >
        Find Your Own Freedom Number
      </h2>
      <p className="mt-4 leading-relaxed text-slate">
        Buffett&rsquo;s legacy is not a fortune. It is a question he spent
        ninety-six years answering: what is money really for? His answer was
        freedom — the freedom to choose your work, protect what matters, and
        live life on your own terms.
      </p>
      <p className="mt-3 leading-relaxed text-slate">
        Your answer will be your own. But it starts the same way his did:
        with a number, and a plan. Find out where you stand today.
      </p>
      <p className="mt-6 font-display text-lg font-extrabold leading-snug text-navy">
        Decode Your Own Financial Freedom
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/tools/freedom-calculator"
          className="shrink-0 whitespace-nowrap rounded-full bg-gold px-7 py-3.5 text-center font-display text-base font-bold text-navy transition-colors hover:bg-gold/85"
        >
          Take the Full Freedom Score →
        </Link>
        <Link
          href="/"
          className="rounded-full border border-navy/30 px-7 py-3.5 text-center font-display text-base font-bold text-navy transition-colors hover:border-navy hover:bg-navy/5"
        >
          Explore MyMoneyDecoder →
        </Link>
      </div>
    </section>
  );
}
