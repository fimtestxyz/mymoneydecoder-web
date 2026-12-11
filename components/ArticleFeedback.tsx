"use client";

import { useEffect, useState } from "react";
import { trackArticleFeedback } from "@/lib/analytics";
import { buttonClasses } from "@/lib/button-classes";

/**
 * "Was this article helpful?" (Specification §6C).
 * Two buttons, one vote per page load. The choice is remembered in
 * localStorage so a returning reader is not asked twice, and the
 * response is sent to GA4 (article_feedback) with the article title
 * and category — no PII.
 */
export default function ArticleFeedback({
  slug,
  title,
  category,
}: {
  slug: string;
  title: string;
  category: string;
}) {
  const [answered, setAnswered] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(
        `article-feedback:${slug}`,
      );
      if (stored === "helpful" || stored === "not-helpful") {
        setAnswered(stored === "helpful");
      }
    } catch {
      // Private browsing or blocked storage: the buttons still work.
    }
  }, [slug]);

  function answer(helpful: boolean) {
    if (answered !== null) return;
    setAnswered(helpful);
    try {
      window.localStorage.setItem(
        `article-feedback:${slug}`,
        helpful ? "helpful" : "not-helpful",
      );
    } catch {
      // Ignore storage failures.
    }
    trackArticleFeedback({
      article_slug: slug,
      article_title: title,
      article_category: category,
      helpful,
    });
  }

  return (
    <section
      aria-labelledby="article-feedback-heading"
      className="mt-12 rounded-card border border-sage bg-white px-6 py-6 text-center"
    >
      <h2
        id="article-feedback-heading"
        className="font-display text-xl font-extrabold text-navy"
      >
        Was this article helpful?
      </h2>
      {answered === null ? (
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => answer(true)}
            className={buttonClasses({ variant: "primary", size: "sm" })}
          >
            Yes, helpful
          </button>
          <button
            type="button"
            onClick={() => answer(false)}
            className={buttonClasses({ variant: "secondary", size: "sm" })}
          >
            Not really
          </button>
        </div>
      ) : (
        <p role="status" className="mt-4 text-sm font-medium text-slate">
          Thank you — your feedback helps shape what we write next.
        </p>
      )}
    </section>
  );
}
