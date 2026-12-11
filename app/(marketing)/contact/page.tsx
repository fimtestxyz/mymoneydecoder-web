import ContactForm from "@/components/ContactForm";
import { CONTACT_EMAIL, SITE_URL } from "@/content/site";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { buttonClasses } from "@/lib/button-classes";
import { PageHeader } from "@/components/PageHeader";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Contact MyMoneyDecoder in Singapore: email us, or join the newsletter for weekly wealth and financial freedom insights.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <div className="mx-auto max-w-container-reading px-4 py-section sm:px-6">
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

        <PageHeader
          variant="standard"
          eyebrow="Contact"
          title="Get in touch."
        />

        <div className="mdx-content mt-10">
          <p>
            Questions, corrections and conversation are welcome by email,
            and the newsletter is the best place to follow along week by
            week.
          </p>

          <h2>Email</h2>
          <p>
            Email us at{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> — or
            write below and your email app will open with the message
            ready to send.
          </p>
          <p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className={buttonClasses({ variant: "gold", size: "md" })}
            >
              Email us →
            </a>
          </p>

        </div>

        <ContactForm />
      </div>
    </>
  );
}
