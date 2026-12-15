"use client";

import { useState } from "react";

import { CONTACT_EMAIL } from "@/content/site";
import { trackFormSubmit } from "@/lib/analytics";

/**
 * Build a mailto URL for the contact form. Pure function, unit-tested.
 * No backend is involved — the visitor's own email app sends the message.
 */
export function buildContactMailto(name: string, message: string): string {
  const subject = name.trim()
    ? `Message from ${name.trim()} — MyMoneyDecoder`
    : "Message — MyMoneyDecoder";
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message.trim())}`;
}

/** Small compose form on /contact: name + message open a prefilled email. */
export default function ContactForm() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [opened, setOpened] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim()) return;
    // form_submit means the visitor submitted the form and the mailto
    // link was opened — it does NOT mean the email was sent. Delivery
    // is unverified: the message is composed in the visitor's own
    // email app, and nothing is sent from this site.
    trackFormSubmit({ form_id: "contact" });
    window.location.href = buildContactMailto(name, message);
    setOpened(true);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 rounded-card border border-sage bg-ivory p-6 sm:p-8"
    >
      <h2 className="font-display text-xl font-extrabold text-navy">
        Write to us
      </h2>
      <p className="mt-2 leading-relaxed text-slate">
        Your message opens in your own email app, addressed to{" "}
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="font-semibold text-navy underline decoration-gold decoration-2 underline-offset-4"
        >
          {CONTACT_EMAIL}
        </a>
        . Your message is not sent from this site — it opens in your
        email app for you to send.
      </p>
      <label className="mt-5 block text-sm font-bold text-navy">
        Your name <span className="font-normal text-slate">(optional)</span>
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Your name"
          className="mt-2 w-full rounded-xl border border-sage bg-white px-4 py-3 text-base font-normal text-navy placeholder:text-slate/75 focus:border-gold focus:outline-none"
        />
      </label>
      <label className="mt-4 block text-sm font-bold text-navy">
        Message
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="What would you like to ask or tell us?"
          rows={5}
          required
          className="mt-2 w-full rounded-xl border border-sage bg-white px-4 py-3 text-base font-normal text-navy placeholder:text-slate/75 focus:border-gold focus:outline-none"
        />
      </label>
      <button
        type="submit"
        disabled={!message.trim()}
        className="mt-5 inline-flex rounded-full bg-gold px-6 py-3 text-sm font-bold text-navy transition hover:bg-navy hover:text-ivory disabled:cursor-not-allowed disabled:opacity-50"
      >
        Send email
      </button>
      {opened && (
        <p className="mt-3 text-sm leading-relaxed text-slate">
          Your email app should have opened with the message ready to send.
          If it did not, use the Email us button above.
        </p>
      )}
    </form>
  );
}
