"use client";

import { useEffect, useRef, useState } from "react";
import { CopyIcon, MessageIcon, ShareIcon } from "@/components/icons";
import { TelegramIcon } from "@/components/SocialIcons";
import { trackShareClick } from "@/lib/analytics";
import {
  copyTextToClipboard,
  shouldFireShareClick,
  telegramShareUrl,
  whatsappShareUrl,
  type ShareLocation,
  type SharePlatform,
} from "@/lib/share";

/**
 * GenericShareRow — WhatsApp / Telegram / copy-link (plus the OS
 * share sheet where available) for calculator results.
 *
 * Privacy contract: the shared text is generic invitation copy and
 * the URL is a plain site URL. No score, Freedom Number, progress
 * or any financial value ever enters the share text, the URL, or
 * the analytics payload (platform + location only, via the shared
 * share_click event). The result photo remains a separate,
 * explicit user choice in the parent component.
 */
export default function GenericShareRow({
  text,
  url,
  location,
}: {
  /** Generic invitation text — never a result or financial value. */
  text: string;
  /** Plain site URL — no query params carrying user data. */
  url: string;
  location: ShareLocation;
}) {
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setCanNativeShare(
      typeof navigator !== "undefined" && typeof navigator.share === "function",
    );
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  const fireShare = (platform: SharePlatform) => {
    if (!shouldFireShareClick(platform, url)) return;
    trackShareClick({
      platform,
      article_slug: null,
      article_title: text,
      content_url: url,
      location,
    });
  };

  const copyLink = async () => {
    const ok = await copyTextToClipboard(`${text} ${url}`);
    if (!ok) return;
    fireShare("copy_link");
    setCopied(true);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopied(false), 2000);
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title: "MyMoneyDecoder", text, url });
      fireShare("native_share");
    } catch {
      // User dismissed the sheet — nothing to report.
    }
  };

  const pillClass =
    "inline-flex min-h-11 items-center gap-2 rounded-full border border-sage bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-emerald-dark";

  return (
    <div className="mt-5">
      <p className="text-sm font-semibold text-navy">
        Send to anyone who needs this
      </p>
      <div
        className="mt-2 flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Share MyMoneyDecoder"
      >
        <a
          href={whatsappShareUrl(text, url)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => fireShare("whatsapp")}
          aria-label="Share on WhatsApp"
          className={pillClass}
        >
          <MessageIcon className="h-4 w-4 shrink-0 text-emerald-dark" />
          WhatsApp
        </a>
        <a
          href={telegramShareUrl(text, url)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => fireShare("telegram")}
          aria-label="Share on Telegram"
          className={pillClass}
        >
          <TelegramIcon className="h-4 w-4 shrink-0" />
          Telegram
        </a>
        <button
          type="button"
          onClick={copyLink}
          aria-live="polite"
          className={pillClass}
        >
          <CopyIcon className="h-4 w-4 shrink-0" />
          {copied ? "Copied!" : "Copy link"}
        </button>
        {canNativeShare && (
          <button type="button" onClick={nativeShare} className={pillClass}>
            <ShareIcon className="h-4 w-4 shrink-0" />
            More
          </button>
        )}
      </div>
    </div>
  );
}
