import Link from "next/link";

/**
 * Disclaimer — rendered on EVERY article page, directly below the article
 * body. Short form (Journey Phase 1, 2026-12-15): the full text lives on
 * the linked Editorial Policy / Financial Disclaimer pages; never remove
 * it from the template.
 */
export default function Disclaimer({
  plain = false,
}: {
  /** Render without card styling, for use inside a disclosure. */
  plain?: boolean;
} = {}) {
  return (
    <aside
      aria-label="Disclaimer"
      className={
        plain
          ? ""
          : "mt-12 rounded-lg border border-sage border-l-4 border-l-gold bg-sage/50 px-5 py-4"
      }
    >
      <p className="text-sm leading-relaxed text-slate">
        <strong className="text-navy">Important:</strong> Educational only —
        not personalised advice or a product recommendation, and
        MyMoneyDecoder is not MAS-licensed. Figures change, so check the
        original source before acting. Read our{" "}
        <Link
          href="/legal/editorial-policy"
          className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
        >
          Editorial Policy
        </Link>{" "}
        and{" "}
        <Link
          href="/legal/disclaimer"
          className="font-medium text-emerald-dark underline underline-offset-2 hover:text-navy"
        >
          Financial Disclaimer
        </Link>
        .
      </p>
    </aside>
  );
}
