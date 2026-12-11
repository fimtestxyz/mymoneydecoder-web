import { getImageProps } from "next/image";
import TrackedCtaLink from "@/components/TrackedCtaLink";
import TrackedLink from "@/components/TrackedLink";

const FREEDOM_CHECK_HREF = "#basic-freedom-check";

/**
 * Homepage hero — premium HNW redo (2026-12-10) with freedom
 * picture. Full-bleed cinematic Marina Bay sunrise, silhouette
 * seen from behind (no face), navy gradient for text contrast.
 * Quiet private-bank editorial confidence: fewer words, more
 * whitespace, one large question, a muted ivory CTA, and a
 * minimal number treatment instead of a SaaS card. The H1 stays
 * the standing brand line "Decode Money. Design Freedom." but
 * is visually subordinate to the question. The illustrative
 * example uses the site's canonical figure (S$5,000/mo at a 4%
 * withdrawal rate implies S$1,500,000 — the same example as the
 * FIRE page visuals) and is labelled illustrative; the benchmark
 * line reuses the SingStat HES 2023 retiree-household figure
 * already sourced across the articles. No "free / 30 seconds"
 * lead-gen language — discretion is the reassurance.
 *
 * Homepage redesign (2026-12-11): the CTA now names the tool
 * ("See my Basic Freedom Score") and the reassurance line pairs
 * it with its output (the Freedom Number), per the freedom
 * framework rule; a quiet 3-step mini-indicator under the CTA
 * orients the visitor without duplicating the journey strip
 * below; the reading link at the foot is muted so it stops
 * competing with the primary CTA.
 */
export default function Hero() {
  const common = {
    alt: "Silhouette looking over Marina Bay at sunrise in Singapore",
    sizes: "100vw",
    quality: 75,
  };
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({
    ...common,
    src: "/images/freedom-hero-hnw.jpg",
    width: 2352,
    height: 1008,
  });
  const {
    props: { srcSet: mobileSrcSet, ...mobileImgProps },
  } = getImageProps({
    ...common,
    src: "/images/freedom-hero-hnw-mobile.jpg",
    width: 1170,
    height: 797,
  });

  return (
    <section className="relative isolate overflow-hidden bg-navy text-ivory">
      {/* Mobile art direction: the picture is a clear visual band
          (dedicated silhouette + sunrise crop, no dark overlay)
          fading into navy, with the words on solid navy below.
          Desktop keeps the full-bleed cinematic background. */}
      <div className="relative h-[min(62vw,270px)] sm:h-[340px] lg:absolute lg:inset-0 lg:h-auto">
        <picture className="absolute inset-0 block">
          <source media="(min-width: 1024px)" srcSet={desktopSrcSet} />
          <source media="(max-width: 1023px)" srcSet={mobileSrcSet} />
          <img
            {...mobileImgProps}
            alt={common.alt}
            fetchPriority="high"
            className="h-full w-full object-cover object-[center_38%] lg:object-[55%_center]"
          />
        </picture>
        {/* Mobile: soft fade from picture into the navy text block. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-navy via-navy/45 to-transparent lg:hidden"
        />
        {/* Desktop navy gradients: strong on the text side, clear
            over the sunrise and skyline; deepening at the base. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden bg-gradient-to-r from-navy via-navy/60 to-transparent lg:block"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden bg-gradient-to-t from-navy/90 via-transparent to-navy/30 lg:block"
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 pb-10 pt-5 sm:px-6 sm:pb-16 sm:pt-8 lg:py-28">
        <div className="grid gap-8 lg:min-h-[560px] lg:grid-cols-[1.15fr_1fr] lg:gap-24">
          <div className="self-center">
            <div aria-hidden="true" className="h-px w-12 bg-gold" />
            <p className="mt-4 text-[13px] font-semibold uppercase tracking-[0.22em] sm:tracking-[0.3em] text-gold">
              MyMoneyDecoder · Singapore
            </p>
            <h1 className="mt-3 font-display text-lg sm:mt-4 sm:text-xl font-medium tracking-tight text-ivory/80 sm:text-2xl">
              Decode Money. Design Freedom.
            </h1>
            <p className="mt-4 max-w-xl font-display text-[2.05rem] sm:mt-5 sm:text-[2.2rem] font-normal leading-[1.08] tracking-tight text-ivory [text-shadow:0_2px_24px_rgba(16,35,62,0.55)] sm:mt-8 sm:text-6xl lg:mt-10 lg:text-7xl">
              How much is enough for work to become optional?
            </p>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-ivory/85 sm:mt-6 lg:mt-7">
              Wealth is a system, not a salary.
            </p>
            <div className="mt-6 sm:mt-8 lg:mt-9">
              <TrackedCtaLink
                href={FREEDOM_CHECK_HREF}
                ctaId="hero_freedom_check"
                ctaLabel="See my Basic Freedom Score"
                location="hero"
                className="inline-flex min-h-[52px] w-full items-center justify-center rounded-sm bg-ivory px-8 py-3.5 font-display text-base font-semibold tracking-wide text-navy shadow-[0_12px_36px_rgba(16,35,62,0.45)] transition-colors hover:bg-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy sm:w-auto"
              >
                See my Basic Freedom Score
              </TrackedCtaLink>
            </div>
            <p className="mt-4 text-sm text-ivory/75">
              Your Freedom Number in about 2 minutes — inputs stay on
              your device.
            </p>
            {/* Quiet journey orientation — Step 1 is where the
                visitor is; the full strip follows below the check. */}
            <p
              aria-label="Your freedom journey: step 1 of 3, your number — you are here"
              className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ivory/70"
            >
              <span className="font-semibold text-gold">
                1 · Your number
              </span>
              <span className="text-ivory/50">(you are here)</span>
              <span aria-hidden="true">→</span>
              <span>2 · Your score</span>
              <span aria-hidden="true">→</span>
              <span>3 · Your plan</span>
            </p>
          </div>

          <div
            aria-label="Illustrative Freedom Number example"
            className="self-end border-t border-gold/60 bg-navy/45 px-5 py-6 backdrop-blur-[3px] sm:px-6 lg:mb-2"
          >
            <p className="text-[13px] font-semibold uppercase tracking-[0.25em] text-ivory/70">
              Illustrative
            </p>
            <p className="mt-5 text-base leading-relaxed text-ivory/85">
              A month costing{" "}
              <span className="text-ivory">S$5,000</span>, at a 4%
              withdrawal rate, implies
            </p>
            <p className="mt-3 whitespace-nowrap font-display text-5xl font-normal tracking-tight text-ivory sm:text-6xl">
              S$1,500,000
            </p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/75">
              Yet the average retiree household spent S$2,349 a month
              in 2023. Headline numbers mean little without the month
              behind them.
            </p>
          </div>
        </div>
        <p className="mt-10 border-t border-ivory/25 pt-5 text-sm text-ivory/60 lg:mt-14">
          <span className="text-ivory/60">Reading&nbsp;·&nbsp;</span>
          <TrackedLink
            href="/articles/how-to-optimise-500k-cash-singapore"
            events={[
              {
                event: "article_click",
                article_slug: "how-to-optimise-500k-cash-singapore",
                article_title:
                  "S$500,000 cash: latest rates, compared fairly",
                location: "homepage-hero",
              },
            ]}
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-ivory/70 transition-colors hover:text-gold hover:underline hover:decoration-gold/70 hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            S$500,000 cash: latest rates, compared fairly
          </TrackedLink>
        </p>
      </div>
    </section>
  );
}
