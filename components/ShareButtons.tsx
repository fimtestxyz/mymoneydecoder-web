"use client";

import { useEffect, useRef, useState } from "react";
import { CopyIcon, MessageIcon } from "@/components/icons";
import {
  FacebookIcon,
  LinkedInIcon,
  TelegramIcon,
  ThreadsIcon,
  WhatsAppIcon,
  XiaohongshuIcon,
  XIcon,
} from "@/components/SocialIcons";
import { trackShareClick } from "@/lib/analytics";
import {
  copyTextToClipboard,
  facebookShareUrl,
  linkedinShareUrl,
  shareToXiaohongshu,
  shouldFireShareClick,
  telegramShareUrl,
  threadsShareUrl,
  whatsappShareUrl,
  xShareUrl,
  type ShareLocation,
  type SharePlatform,
} from "@/lib/share";

/**
 * Reusable share buttons — LinkedIn, WhatsApp, Telegram, Facebook, X, Threads,
 * Xiaohongshu and Copy Link — for every article, with no per-article
 * configuration: the article page template passes title / canonical
 * URL / slug once, and every article gets the same buttons
 * automatically.
 *
 * Threads opens Meta's web intent (threads.com/intent/post) with the
 * title and URL prefilled. Xiaohongshu has no web intent, so its
 * button tries the OS share sheet first (on mobile the sheet lists
 * Xiaohongshu when it is installed) and falls back to copying the
 * title + link for pasting into the app — see shareToXiaohongshu in
 * lib/share.ts.
 *
 * Tracking: each share action fires share_click exactly once per
 * platform per page view (shouldFireShareClick in lib/share.ts is
 * shared across the top, bottom and floating buttons on one page).
 * The dataLayer push is synchronous, and LinkedIn / WhatsApp open in
 * a new tab, so tracking never blocks the share.
 *
 * Variants: "buttons" (default — pill buttons, used inline on
 * article pages) and "links" (icon-only round buttons, used on
 * article cards on /articles so sharing is recognisable at a glance
 * without text labels — each icon has an accessible label and a
 * hover tooltip).
 */
export default function ShareButtons({
  title,
  url,
  articleSlug,
  articleCategory,
  location,
  variant = "buttons",
}: {
  title: string;
  url: string;
  articleSlug?: string;
  /** Pillar slug — carried on the article_share alias event. */
  articleCategory?: string;
  location: ShareLocation;
  variant?: "buttons" | "links";
}) {
  const [copied, setCopied] = useState(false);
  const [xhsCopied, setXhsCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const xhsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
      if (xhsTimer.current) clearTimeout(xhsTimer.current);
    };
  }, []);

  const fireShare = (platform: SharePlatform) => {
    if (!shouldFireShareClick(platform, url)) return;
    trackShareClick({
      platform,
      article_slug: articleSlug ?? null,
      article_title: title,
      article_category: articleCategory,
      content_url: url,
      location,
    });
  };

  const copyLink = async () => {
    const ok = await copyTextToClipboard(url);
    if (!ok) return;
    fireShare("copy_link");
    setCopied(true);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopied(false), 2000);
  };

  const shareXiaohongshu = async () => {
    const outcome = await shareToXiaohongshu(title, url);
    if (outcome === "cancelled") return;
    fireShare("xiaohongshu");
    if (outcome !== "copied") return;
    setXhsCopied(true);
    if (xhsTimer.current) clearTimeout(xhsTimer.current);
    xhsTimer.current = setTimeout(() => setXhsCopied(false), 3000);
  };

  const linkedinHref = linkedinShareUrl(url);
  const whatsappHref = whatsappShareUrl(title, url);
  const telegramHref = telegramShareUrl(title, url);
  const facebookHref = facebookShareUrl(url);
  const xHref = xShareUrl(title, url);
  const threadsHref = threadsShareUrl(title, url);

  if (variant === "links") {
    return (
      <div
        className="mt-3 flex items-center gap-2"
        role="group"
        aria-label={`Share ${title}`}
      >
        <a
          href={linkedinHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => fireShare("linkedin")}
          title={`Share ${title} on LinkedIn`}
          aria-label={`Share ${title} on LinkedIn`}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-sage bg-white hover:border-emerald-dark"
        >
          <LinkedInIcon className="h-5 w-5 shrink-0" />
        </a>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => fireShare("whatsapp")}
          title={`Share ${title} on WhatsApp`}
          aria-label={`Share ${title} on WhatsApp`}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-sage bg-white hover:border-emerald-dark"
        >
          <WhatsAppIcon className="h-5 w-5 shrink-0" />
        </a>
        <a
          href={telegramHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => fireShare("telegram")}
          title={`Share ${title} on Telegram`}
          aria-label={`Share ${title} on Telegram`}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-sage bg-white hover:border-emerald-dark"
        >
          <TelegramIcon className="h-5 w-5 shrink-0" />
        </a>
        <a
          href={facebookHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => fireShare("facebook")}
          title={`Share ${title} on Facebook`}
          aria-label={`Share ${title} on Facebook`}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-sage bg-white hover:border-emerald-dark"
        >
          <FacebookIcon className="h-5 w-5 shrink-0" />
        </a>
        <a
          href={xHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => fireShare("x")}
          title={`Share ${title} on X`}
          aria-label={`Share ${title} on X`}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-sage bg-white hover:border-emerald-dark"
        >
          <XIcon className="h-5 w-5 shrink-0" />
        </a>
        <a
          href={threadsHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => fireShare("threads")}
          title={`Share ${title} on Threads`}
          aria-label={`Share ${title} on Threads`}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-sage bg-white hover:border-emerald-dark"
        >
          <ThreadsIcon className="h-5 w-5 shrink-0" />
        </a>
        <button
          type="button"
          onClick={shareXiaohongshu}
          aria-live="polite"
          title={
            xhsCopied ? "Copied — paste it in Xiaohongshu" : "Share on Xiaohongshu"
          }
          aria-label={
            xhsCopied
              ? "Copied — paste it in Xiaohongshu"
              : `Share ${title} on Xiaohongshu`
          }
          className="flex h-11 w-11 items-center justify-center rounded-full border border-sage bg-white text-navy hover:border-emerald-dark"
        >
          <XiaohongshuIcon
            className={`h-5 w-5 shrink-0 ${xhsCopied ? "opacity-60" : ""}`}
          />
        </button>
        <button
          type="button"
          onClick={copyLink}
          aria-live="polite"
          title={copied ? "Link copied" : "Copy link"}
          aria-label={copied ? "Link copied" : `Copy link to ${title}`}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-sage bg-white text-navy hover:border-emerald-dark"
        >
          <CopyIcon
            className={`h-4 w-4 shrink-0 ${copied ? "text-emerald-dark" : ""}`}
          />
        </button>
      </div>
    );
  }

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label={`Share ${title}`}
    >
      <a
        href={linkedinHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => fireShare("linkedin")}
        aria-label={`Share ${title} on LinkedIn`}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sage bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-emerald-dark"
      >
        <LinkedInIcon className="h-4 w-4 shrink-0" />
        LinkedIn
      </a>
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => fireShare("whatsapp")}
        aria-label={`Share ${title} on WhatsApp`}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sage bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-emerald-dark"
      >
        <MessageIcon className="h-4 w-4 shrink-0 text-emerald-dark" />
        WhatsApp
      </a>
      <a
        href={telegramHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => fireShare("telegram")}
        aria-label={`Share ${title} on Telegram`}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sage bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-emerald-dark"
      >
        <TelegramIcon className="h-4 w-4 shrink-0" />
        Telegram
      </a>
      <a
        href={facebookHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => fireShare("facebook")}
        aria-label={`Share ${title} on Facebook`}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sage bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-emerald-dark"
      >
        <FacebookIcon className="h-4 w-4 shrink-0" />
        Facebook
      </a>
      <a
        href={xHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => fireShare("x")}
        aria-label={`Share ${title} on X`}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sage bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-emerald-dark"
      >
        <XIcon className="h-4 w-4 shrink-0" />
        X
      </a>
      <a
        href={threadsHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => fireShare("threads")}
        aria-label={`Share ${title} on Threads`}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sage bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-emerald-dark"
      >
        <ThreadsIcon className="h-4 w-4 shrink-0" />
        Threads
      </a>
      <button
        type="button"
        onClick={shareXiaohongshu}
        aria-live="polite"
        aria-label={
          xhsCopied
            ? "Copied — paste it in Xiaohongshu"
            : `Share ${title} on Xiaohongshu`
        }
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sage bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-emerald-dark"
      >
        <XiaohongshuIcon className="h-4 w-4 shrink-0" />
        {xhsCopied ? "Copied — paste in Xiaohongshu" : "Xiaohongshu"}
      </button>
      <button
        type="button"
        onClick={copyLink}
        aria-live="polite"
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sage bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-emerald-dark"
      >
        <CopyIcon className="h-4 w-4 shrink-0" />
        {copied ? "Copied!" : "Copy link"}
      </button>
    </div>
  );
}
