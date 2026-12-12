import Link from "next/link";

/**
 * Disclaimer — rendered on EVERY article page, directly below the article
 * body. Links to the editorial policy; never remove it from the template.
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
        <strong className="text-navy">Important:</strong> MyMoneyDecoder is a
        wealth intelligence publication and educational resource. It is not
        licensed by the Monetary Authority of Singapore (MAS) and does not
        provide financial advice. Content on this site is general
        educational information — it is not a recommendation to buy, sell or
        hold any product, and it does not take your circumstances into
        account. Figures and rules change over time; verify details with the
        original source before acting on them.
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate">
        Read our{" "}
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
