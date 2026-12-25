import { getImageProps } from "next/image";
import TrackedCtaLink from "@/components/TrackedCtaLink";
import { buttonClasses } from "@/lib/button-classes";

const FREEDOM_CHECK_HREF = "#basic-check";

/**
 * Homepage hero — premium redo (2026-12-10) with freedom
 * picture. Full-bleed cinematic Marina Bay sunrise, silhouette
 * seen from behind (no face), navy gradient for text contrast.
 * Quiet editorial confidence: fewer words, more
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
      {/*
        The hero is the homepage LCP element, so it — not the logo —
        gets the image preload (mobile audit 2026-12-15, Medium 8).
        Art direction means two crops, so the preloads are
        media-scoped: each device preloads only its own crop, with
        the same srcset/sizes the <picture> below will pick from.
        React hoists these <link> tags into <head>.
      */}
      <link
        rel="preload"
        as="image"
        media="(min-width: 1024px)"
        imageSrcSet={desktopSrcSet}
        imageSizes={common.sizes}
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        media="(max-width: 1023px)"
        imageSrcSet={mobileSrcSet}
        imageSizes={common.sizes}
        fetchPriority="high"
      />
      <div className="relative h-[min(48vw,200px)] sm:h-[340px] lg:absolute lg:inset-0 lg:h-auto">
        <picture className="absolute inset-0 block">
          <source
            media="(min-width: 1024px)"
            srcSet={desktopSrcSet}
            sizes={common.sizes}
          />
          <source
            media="(max-width: 1023px)"
            srcSet={mobileSrcSet}
            sizes={common.sizes}
          />
          <img
            {...mobileImgProps}
            alt={common.alt}
            // getImageProps defaults to loading="lazy", which
            // contradicts fetchPriority and can delay the LCP
            // image; the hero is above the fold on every device.
            loading="eager"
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

      <div className="relative mx-auto max-w-container-standard px-5 pb-8 pt-4 sm:px-6 sm:pb-16 sm:pt-8 lg:py-28">
        <div className="grid gap-6 lg:min-h-[560px] lg:grid-cols-[1.15fr_1fr] lg:gap-24">
          <div className="self-center">
            <div aria-hidden="true" className="h-px w-12 bg-gold" />
            <p className="mt-4 text-[13px] font-semibold uppercase tracking-eyebrow sm:tracking-eyebrow text-gold">
              MyMoneyDecoder · Singapore
            </p>
            <h1 className="mt-3 font-display text-lg font-medium tracking-tight text-ivory/80 sm:mt-4 sm:text-2xl">
              Decode Money. Design Freedom.
            </h1>
            <p className="mt-4 max-w-xl font-display text-[1.9rem] font-normal leading-[1.08] tracking-tight text-ivory [text-shadow:0_2px_24px_rgba(16,35,62,0.55)] sm:mt-8 sm:text-6xl lg:mt-10 lg:text-7xl">
              How much is enough for work to become optional?
            </p>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-ivory/85 sm:mt-6 lg:mt-7">
              Know where you stand, and how close you are to
              financial freedom. We work out your Freedom Number
              from your month and savings — CPF and passive income
              are counted in the later steps. For Singapore
              households past the basics. No product commissions or
              affiliate links.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center lg:mt-9">
              <TrackedCtaLink
                href={FREEDOM_CHECK_HREF}
                ctaId="hero_freedom_check"
                ctaLabel="See my Freedom Number"
                location="hero"
                className={buttonClasses({ variant: "premium", size: "xl", fullWidth: true, className: "min-h-[52px] shadow-premium sm:w-auto" })}
              >
                See my Freedom Number
              </TrackedCtaLink>
              <TrackedCtaLink
                href="#how-it-works"
                ctaId="hero_how_it_works"
                ctaLabel="Explore how it works"
                location="hero"
                className="inline-flex min-h-[44px] items-center justify-center px-2 text-sm font-semibold text-ivory/85 underline decoration-gold/70 underline-offset-4 hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                Explore how it works
              </TrackedCtaLink>
            </div>
            <p className="mt-4 text-sm text-ivory/75">
              Free · About 2 minutes · No registration required.
              Your figures stay in this tab until you close it.
            </p>
          </div>

          <div
            aria-label="Example Freedom Number"
            className="self-end border-t border-gold/60 bg-navy/45 px-5 py-6 backdrop-blur-[3px] sm:px-6 lg:mb-2"
          >
            <p className="text-[13px] font-semibold uppercase tracking-eyebrow text-ivory/70">
              Example only
            </p>
            <p className="mt-5 text-base leading-relaxed text-ivory/85">
              If your month costs{" "}
              <span className="text-ivory">S$5,000</span>, and you
              take out 4% of your savings each year, you would need
              about
            </p>
            <p className="mt-3 whitespace-nowrap font-display text-[clamp(2rem,11vw,3rem)] font-normal tracking-tight text-ivory sm:text-6xl">
              S$1,500,000
            </p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/75">
              That 4% is a common rule of thumb, not a promise. Your
              number starts with your month, not a headline.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
