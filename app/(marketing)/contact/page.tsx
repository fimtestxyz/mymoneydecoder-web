import Newsletter from "@/components/Newsletter";
import {
  FOUNDER_INSTAGRAM_HANDLE,
  FOUNDER_INSTAGRAM_URL,
  SITE_URL,
} from "@/content/site";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "How to reach MyMoneyDecoder: follow the founder on Instagram, or join the newsletter for weekly wealth insights.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              breadcrumbJsonLd([
                { name: "Home", url: SITE_URL },
                { name: "Contact", url: `${SITE_URL}/contact` },
              ]),
            ),
          }}
        />

        <header>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald">
            Contact
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
            Get in touch.
          </h1>
        </header>

        <div className="mdx-content mt-10">
          <p>
            Questions, corrections and conversation are welcome. The
            fastest way to reach Yumi is on Instagram — and the newsletter
            is the best place to follow along week by week.
          </p>

          <h2>Instagram</h2>
          <p>
            Follow the founder at{" "}
            <a
              href={FOUNDER_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {FOUNDER_INSTAGRAM_HANDLE} on Instagram
            </a>{" "}
            — founder updates and short money notes — or send a direct
            message there.
          </p>

          <h2>Email</h2>
          <p>
            A contact email address is coming soon. Until then, Instagram
            is the way to reach us.
          </p>
        </div>
      </div>
      <Newsletter source="contact" />
    </>
  );
}
