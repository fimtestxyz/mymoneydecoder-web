"use client";

import { useEffect, useRef, useState } from "react";
import { CopyIcon, MessageIcon, ShareIcon } from "@/components/icons";
import {
  FacebookIcon,
  LinkedInIcon,
  TelegramIcon,
  ThreadsIcon,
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
  type SharePlatform,
} from "@/lib/share";

/**
 * Floating share button — article pages only.
 *
 * A gold circular button, fixed bottom-right, always visible while
 * reading. Tapping it opens a small menu above the button with
 * LinkedIn, WhatsApp, Telegram, Facebook, X and Threads (shared URL builders
 * in lib/share.ts, opening in a new tab), Xiaohongshu (OS share
 * sheet first, clipboard fallback — see shareToXiaohongshu in
 * lib/share.ts, since Xiaohongshu has no web intent) and Copy link
 * (clipboard API with a textarea fallback, "Copied!"
 * confirmation). The menu closes on an outside click and on Escape.
 *
 * Tracking: each action fires share_click once per platform per page
 * view (shared guard in lib/share.ts, so this menu and the inline
 * ShareButtons on the same article cannot double-count a share).
 *
 * No animation anywhere in this component, so prefers-reduced-motion
 * needs no special case: the menu appears and disappears instantly.
 */

export default function ArticleShareButton({
  title,
  url,
  articleSlug,
  articleCategory,
}: {
  title: string;
  url: string;
  articleSlug?: string;
  /** Pillar slug — carried on the article_share alias event. */
  articleCategory?: string;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [xhsCopied, setXhsCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const xhsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
      if (xhsTimer.current) clearTimeout(xhsTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open ]);

  const fireShare = (platform: SharePlatform) => {
    if (!shouldFireShareClick(platform, url)) return;
    trackShareClick({
      platform,
      article_slug: articleSlug ?? null,
      article_title: title,
      article_category: articleCategory,
      content_url: url,
      location: "floating",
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

  return (
    <div ref={containerRef} className="article-share-fab fixed bottom-6 right-6 z-40">
      {open && (
        <div className="absolute bottom-16 right-0 w-60 rounded-card border border-sage bg-ivory p-2 shadow-xl">
          <a
            href={linkedinShareUrl(url)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => fireShare("linkedin")}
            aria-label={`Share ${title} on LinkedIn`}
            className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy hover:bg-sage/60"
          >
            <LinkedInIcon className="h-5 w-5 shrink-0" />
            LinkedIn
          </a>
          <a
            href={whatsappShareUrl(title, url)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => fireShare("whatsapp")}
            aria-label={`Share ${title} on WhatsApp`}
            className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy hover:bg-sage/60"
          >
            <MessageIcon className="h-5 w-5 shrink-0" />
            WhatsApp
          </a>
          <a
            href={telegramShareUrl(title, url)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => fireShare("telegram")}
            aria-label={`Share ${title} on Telegram`}
            className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy hover:bg-sage/60"
          >
            <TelegramIcon className="h-5 w-5 shrink-0" />
            Telegram
          </a>
          <a
            href={facebookShareUrl(url)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => fireShare("facebook")}
            aria-label={`Share ${title} on Facebook`}
            className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy hover:bg-sage/60"
          >
            <FacebookIcon className="h-5 w-5 shrink-0" />
            Facebook
          </a>
          <a
            href={xShareUrl(title, url)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => fireShare("x")}
            aria-label={`Share ${title} on X`}
            className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy hover:bg-sage/60"
          >
            <XIcon className="h-5 w-5 shrink-0" />
            X
          </a>
          <a
            href={threadsShareUrl(title, url)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => fireShare("threads")}
            aria-label={`Share ${title} on Threads`}
            className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy hover:bg-sage/60"
          >
            <ThreadsIcon className="h-5 w-5 shrink-0" />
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
            className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy hover:bg-sage/60"
          >
            <XiaohongshuIcon className="h-5 w-5 shrink-0" />
            {xhsCopied ? "Copied — paste in Xiaohongshu" : "Xiaohongshu"}
          </button>
          <button
            type="button"
            onClick={copyLink}
            aria-live="polite"
            className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy hover:bg-sage/60"
          >
            <CopyIcon className="h-5 w-5 shrink-0" />
            {copied ? "Copied!" : "Copy link"}
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Share this article"
        aria-expanded={open}
        aria-haspopup="true"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gold text-navy shadow-xl hover:bg-gold/85"
      >
        <ShareIcon className="h-6 w-6" />
      </button>
    </div>
  );
}
