"use client";

import { useEffect, useRef, useState } from "react";
import { CopyIcon, MessageIcon, ShareIcon } from "@/components/icons";

/**
 * Floating share button — article pages only.
 *
 * A gold circular button, fixed bottom-right, always visible while
 * reading. Tapping it opens a small menu above the button with two
 * actions: WhatsApp (same wa.me format as the ArticleCard share link
 * — title, a space, then the canonical URL) and Copy link (clipboard
 * API with a textarea fallback for older browsers, "Copied!"
 * confirmation). The menu closes on an outside click and on Escape.
 *
 * No animation anywhere in this component, so prefers-reduced-motion
 * needs no special case: the menu appears and disappears instantly.
 */

export default function ArticleShareButton({
  title,
  url,
}: {
  title: string;
  url: string;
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

  const copyLink = async () => {
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        ok = true;
      }
    } catch {
      // Fall through to the textarea method.
    }
    if (!ok) {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = url;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        ok = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        ok = false;
      }
    }
    if (!ok) return;
    setCopied(true);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopied(false), 2000);
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`;

  return (
    <div ref={containerRef} className="fixed bottom-6 right-6 z-50">
      {open && (
        <div className="absolute bottom-16 right-0 w-60 rounded-2xl border border-sage bg-ivory p-2 shadow-xl">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Share ${title} on WhatsApp`}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy hover:bg-sage/60"
          >
            <MessageIcon className="h-5 w-5 shrink-0" />
            WhatsApp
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
