import type { Faq } from "@/lib/freedom-faqs";

/**
 * Visible FAQ section — the same Q&A the FAQPage JSON-LD describes.
 * Same definition-list pattern as the pillar hubs (PillarHub.tsx):
 * the visible answers and the structured data can never drift apart
 * because both render from the same `faqs` array.
 *
 * `collapsible` renders each question as native details/summary for
 * pages that group secondary information; answers stay in the DOM.
 */
export default function FaqSection({
  faqs,
  heading = "Frequently asked questions",
  collapsible = false,
  hideHeading = false,
}: {
  faqs: Faq[];
  heading?: string;
  collapsible?: boolean;
  hideHeading?: boolean;
}) {
  return (
    <section aria-labelledby="faq-heading" className={hideHeading ? "" : "mt-10"}>
      <h2
        id="faq-heading"
        className={
          hideHeading
            ? "sr-only"
            : "font-display text-2xl font-extrabold text-navy"
        }
      >
        {heading}
      </h2>
      {collapsible ? (
        <div>
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="border-t border-sage/80 first:border-0"
            >
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-3 font-display text-base font-bold leading-snug text-navy outline-none focus-visible:ring-4 focus-visible:ring-gold/40 [&::-webkit-details-marker]:hidden">
                <span>{faq.question}</span>
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage/50 transition-transform duration-200 [details[open]>summary>&]:rotate-180"
                >
                  <svg
                    viewBox="0 0 20 20"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m5 7.5 5 5 5-5" />
                  </svg>
                </span>
              </summary>
              <p className="pb-5 leading-relaxed text-slate">{faq.answer}</p>
            </details>
          ))}
        </div>
      ) : (
        <dl className="mt-6 space-y-6">
          {faqs.map((faq) => (
            <div key={faq.question}>
              <dt className="font-display text-lg font-bold text-navy">
                {faq.question}
              </dt>
              <dd className="mt-1 leading-relaxed text-slate">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
