import Link from "next/link";
import { EDITORIAL_PROMISE } from "@/content/site";

/**
 * EditorialPromise — homepage differentiation strip directly under
 * the hero (2026-12-13). Four provable claims, one line each, so a
 * first-time visitor can tell this apart from product-led finance
 * content before scrolling. Copy lives in content/site.ts
 * (EDITORIAL_PROMISE) and is reused on About; the one-line form
 * runs under article bylines and pillar intros.
 */
export default function EditorialPromise() {
  return (
    <section
      aria-labelledby="editorial-promise-heading"
      className="border-b border-sage bg-ivory"
    >
      <div className="mx-auto max-w-container-standard px-5 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2
            id="editorial-promise-heading"
            className="font-display text-xl font-extrabold tracking-tight text-navy sm:text-2xl"
          >
            Not another finance blog.
          </h2>
          <Link
            href="/legal/editorial-policy"
            className="text-sm font-semibold text-emerald-dark underline-offset-4 hover:text-navy hover:underline"
          >
            Our editorial promise →
          </Link>
        </div>
        <ul className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {EDITORIAL_PROMISE.map((item) => (
            <li key={item.title} className="border-t-2 border-gold/70 pt-3">
              <p className="font-display text-base font-bold text-navy">
                {item.title}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate">
                {item.line}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
