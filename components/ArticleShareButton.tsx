"use client";

import { useEffect, useRef, useState } from "react";
import { CopyIcon, MessageIcon, ShareIcon } from "@/components/icons";
import {
  FacebookIcon,
  LinkedInIcon,
  XIcon,
} from "@/components/SocialIcons";
import { trackShareClick } from "@/lib/analytics";
import {
  copyTextToClipboard,
  facebookShareUrl,
  linkedinShareUrl,
  shouldFireShareClick,
  whatsappShareUrl,
  xShareUrl,
  type SharePlatform,
} from "@/lib/share";

/**
 * Floating share button — article pages only.
 *
 * A gold circular button, fixed bottom-right, always visible while
 * reading. Tapping it opens a small menu above the button with three
 * actions: LinkedIn and WhatsApp (shared URL builders in
 * lib/share.ts, opening in a new tab) and Copy link (clipboard API
 * with a textarea fallback, "Copied!" confirmation). The menu closes
 * on an outside click and on Escape.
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
  const containerRef = useRef<HTMLDivElement>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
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

  return (
    <div ref={containerRef} className="fixed bottom-6 right-6 z-50">
      {open && (
        <div className="absolute bottom-16 right-0 w-60 rounded-2xl border border-sage bg-ivory p-2 shadow-xl">
          <a
            href={linkedinShareUrl(url)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => fireShare("linkedin")}
            aria-label={`Share ${title} on LinkedIn`}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy hover:bg-sage/60"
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
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy hover:bg-sage/60"
          >
            <MessageIcon className="h-5 w-5 shrink-0" />
            WhatsApp
          </a>
          <a
            href={facebookShareUrl(url)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => fireShare("facebook")}
            aria-label={`Share ${title} on Facebook`}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy hover:bg-sage/60"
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
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy hover:bg-sage/60"
          >
            <XIcon className="h-5 w-5 shrink-0" />
            X
          </a>
          <button
            type="button"
            onClick={copyLink}
            aria-live="polite"
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy hover:bg-sage/60"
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
