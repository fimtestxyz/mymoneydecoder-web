import Link from "next/link";

/**
 * Sample-issue preview (Journey Phase 3B, 2026-12-15) — a mock
 * email card shown beside the contextual newsletter ask so a
 * reader can see what "one email a week" actually looks like
 * before leaving an address. Purely visual: brand tokens only,
 * no form, no figures, nothing sent anywhere.
 *
 * Honesty rules: the card is labelled "Sample issue" in the
 * header and again in the footer line, the topics are real
 * published articles (linked, so the reader can check), and
 * there are no subscriber counts, testimonials or promises —
 * the copy describes the format, not results.
 */
const SAMPLE_ITEMS = [
  {
    label: "This week's idea",
    title: "Passive income in Singapore: what the maths actually pays",
    line: "Yields, in plain words — and what they do not cover.",
    href: "/articles/passive-income-singapore-2027",
  },
  {
    label: "Worth re-reading",
    title: "Rich, richer, richest: building S$1m, S$3m and S$5m",
    line: "How each rung is built, not just what it buys.",
    href: "/articles/rich-richer-richest-singapore-2027",
  },
  {
    label: "One number to know",
    title: "Spare cash sitting idle? What it quietly costs",
    line: "Where cash can sit in Singapore, rates compared.",
    href: "/articles/how-to-optimise-500k-cash-singapore",
  },
] as const;

export default function NewsletterSample() {
  return (
    <figure
      aria-label="Sample newsletter issue preview"
      className="mx-auto w-full max-w-md overflow-hidden rounded-card border border-sage bg-white text-left shadow-md"
    >
      {/* Mock email chrome: sender + sample label, navy header. */}
      <div className="bg-navy px-6 py-4">
        <div className="flex items-center justify-between gap-3">
          <p className="font-display text-sm font-extrabold tracking-wide text-ivory">
            MyMoneyDecoder
          </p>
          <p className="rounded-full border border-gold/70 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-eyebrow text-gold">
            Sample issue
          </p>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-ivory/85">
          Subject: One idea to move your number, this week
        </p>
      </div>

      <div className="px-6 py-5">
        <p className="text-sm leading-relaxed text-slate">
          Hello — one Singapore money idea, maths shown, no product commissions or affiliate links. Here is the shape of a typical week:
        </p>
        <ul className="mt-4 space-y-4">
          {SAMPLE_ITEMS.map((item) => (
            <li key={item.href} className="border-l-2 border-gold/70 pl-4">
              <p className="text-[11px] font-bold uppercase tracking-eyebrow text-emerald-dark">
                {item.label}
              </p>
              <p className="mt-1 font-display text-base font-bold leading-snug text-navy">
                <Link
                  href={item.href}
                  className="underline-offset-4 hover:text-emerald-dark hover:underline"
                >
                  {item.title}
                </Link>
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate">
                {item.line}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-5 border-t border-sage pt-4 text-xs leading-relaxed text-slate">
          Sample only — topics link to real published articles so
          you can read before you subscribe. One email a week;
          unsubscribe anytime.
        </p>
      </div>
    </figure>
  );
}
