/**
 * TrustStrip — slim reassurance band between the hero and the
 * Basic Freedom Check (homepage redesign, 2026-12-11). Four
 * claims, each verified against the codebase — no invented
 * numbers, counts, or testimonials:
 * - "Free · No sign-up": no paywall, no accounts, no middleware
 *   anywhere; the privacy page states "No accounts, logins or
 *   passwords — the site has none."
 * - "Private by design": the check makes no network calls
 *   (BasicFreedomCheck has no fetch/sendBeacon), so inputs stay
 *   on the device — the same line the hero already carries.
 * - "Figures linked to their sources": the standing rule for
 *   articles, verified in the S$500k article's inline source
 *   links (OCBC/DBS/UOB and others).
 * - "Built on banking experience": BrandIntro's own wording —
 *   "Built on professional experience in banking, digital
 *   banking, wealth management analytics and financial data."
 * If any item stops being literally true, drop it rather than
 * softening it. Server component, no dependencies.
 */
const ITEMS = [
  "Free · No sign-up",
  "Your figures stay in your browser — analytics sees usage, categories and bands, never exact figures",
  "Figures linked to their sources",
  "Built on banking experience",
] as const;

export default function TrustStrip() {
  return (
    <section
      aria-label="Why you can trust MyMoneyDecoder"
      className="border-b border-sage/60 bg-white"
    >
      <div className="mx-auto max-w-container-standard px-4 py-4 sm:px-6">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-center sm:gap-x-6 lg:grid-cols-4">
          {ITEMS.map((item) => (
            <li
              key={item}
              className="text-[13px] font-medium leading-snug text-navy/80 sm:text-sm"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
