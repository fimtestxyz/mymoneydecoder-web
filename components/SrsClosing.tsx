import Link from "next/link";
import { buttonClasses } from "@/lib/button-classes";

/**
 * Closing section — the article's final message, verbatim from the
 * brief, plus the two calls to action.
 */
export default function SrsClosing() {
  return (
    <section aria-labelledby="srs-closing-heading" className="mt-4">
      <h2
        id="srs-closing-heading"
        className="font-display text-2xl font-extrabold leading-tight text-navy"
      >
        Don&rsquo;t Max Out SRS Just Because You Can
      </h2>
      <p className="mt-4 leading-relaxed text-slate">
        Financial freedom isn&rsquo;t about squeezing every possible dollar
        out of every tax rule. It&rsquo;s about knowing what your money is
        doing, why you&rsquo;re doing it, and whether it helps you build
        the life you actually want.
      </p>
      <p className="mt-3 leading-relaxed text-slate">
        That&rsquo;s the difference between managing money and designing
        freedom.
      </p>
      <p className="mt-6 font-display text-lg font-extrabold leading-snug text-navy">
        Decode Your Own Financial Freedom
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/tools/freedom-calculator"
          className={buttonClasses({ variant: "gold", size: "lg", className: "shrink-0 whitespace-nowrap" })}
        >
          Take the Full Freedom Score →
        </Link>
        <Link
          href="/"
          className={buttonClasses({ variant: "secondary", size: "lg" })}
        >
          Explore MyMoneyDecoder →
        </Link>
      </div>
    </section>
  );
}
