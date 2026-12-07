import type { Faq } from "@/lib/freedom-faqs";

/**
 * Visible FAQ section — the same Q&A the FAQPage JSON-LD describes.
 * Same definition-list pattern as the pillar hubs (PillarHub.tsx):
 * the visible answers and the structured data can never drift apart
 * because both render from the same `faqs` array.
 */
export default function FaqSection({
  faqs,
  heading = "Frequently asked questions",
}: {
  faqs: Faq[];
  heading?: string;
}) {
  return (
    <section aria-labelledby="faq-heading" className="mt-10">
      <h2
        id="faq-heading"
        className="font-display text-2xl font-extrabold text-navy"
      >
        {heading}
      </h2>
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
    </section>
  );
}
