/**
 * Share helpers — the single source of truth for every share link on
 * the site, so articles, cards and the floating button can never drift
 * apart (same LinkedIn / WhatsApp URLs, same copy fallback).
 *
 * LinkedIn sharing needs no profile URL: it is the share-offsite
 * endpoint with the canonical article URL as the only parameter.
 * The publication has no LinkedIn profile configured
 * (content/socials.json: linkedin is null) and none is invented here.
 */

export type SharePlatform =
  | "linkedin"
  | "whatsapp"
  | "telegram"
  | "facebook"
  | "x"
  | "threads"
  | "xiaohongshu"
  | "copy_link"
  | "native_share"
  | "download_image";

export type ShareLocation =
  | "article-top"
  | "article-bottom"
  | "floating"
  | "card"
  | "article-actions"
  | "freedom-check-result"
  | "freedom-calculator-result"
  | "blueprint-result";

export function linkedinShareUrl(url: string): string {
  return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
}

/**
 * Tag a site URL for sharing: appends utm_source=share, preserving
 * any query string already on the URL, and leaving an existing
 * utm_source untouched. Used by ShareFreedom so every share of the
 * homepage carries the tag (native sheet, WhatsApp, and any other
 * share URL in that section).
 */
export function withUtmSource(url: string): string {
  try {
    const parsed = new URL(url);
    if (!parsed.searchParams.has("utm_source")) {
      parsed.searchParams.set("utm_source", "share");
    }
    return parsed.toString();
  } catch {
    // Relative URL (or otherwise unparseable): append by hand.
    if (/[?&]utm_source=/.test(url)) return url;
    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}utm_source=share`;
  }
}

export function whatsappShareUrl(title: string, url: string): string {
  return `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`;
}

/**
 * Telegram share intent: url + text parameters, user confirms in
 * the app. Singapore-native forwarding alongside WhatsApp.
 */
export function telegramShareUrl(title: string, url: string): string {
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
}

/**
 * Facebook and X share endpoints. Like LinkedIn, neither needs a
 * profile URL: Facebook's sharer takes the canonical article URL,
 * and X's intent endpoint takes the title plus the URL.
 */
export function facebookShareUrl(url: string): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
}

export function xShareUrl(title: string, url: string): string {
  return `https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
}

/**
 * Threads web intent (threads.com is the current host; threads.net
 * 301-redirects there). Meta documents text + url parameters; the
 * user still confirms the post, so nothing auto-publishes. Posts cap
 * at 500 characters, and article titles here are far shorter than
 * that once the URL is added.
 */
export function threadsShareUrl(title: string, url: string): string {
  return `https://www.threads.com/intent/post?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
}

/**
 * Xiaohongshu (RED) has no web share intent — the app publishes no
 * public composer URL. So the button tries the OS share sheet first
 * (on mobile the sheet lists Xiaohongshu when it is installed), and
 * falls back to copying "title URL" for pasting into the app.
 * Returns "shared" when the sheet completed, "copied" when the
 * clipboard fallback ran, "cancelled" when the user dismissed the
 * sheet or the copy failed. Never throws.
 */
export async function shareToXiaohongshu(
  title: string,
  url: string,
): Promise<"shared" | "copied" | "cancelled"> {
  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share({ title, text: title, url });
      return "shared";
    } catch (error) {
      // The user dismissed the sheet: do nothing more.
      if (error instanceof DOMException && error.name === "AbortError") {
        return "cancelled";
      }
      // A real share failure: fall through to the clipboard copy.
    }
  }
  const ok = await copyTextToClipboard(`${title} ${url}`);
  return ok ? "copied" : "cancelled";
}

/**
 * Copy text to the clipboard: Clipboard API first, textarea +
 * execCommand fallback for older browsers. Returns true only when
 * the copy actually happened, so the UI never shows "Copied!" on a
 * failed copy.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the textarea method.
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Once-per-platform-per-page-view guard for share_click.
 *
 * Every ShareButtons / floating-button instance on the same article
 * shares this guard (keyed by platform + canonical URL), so a top
 * and a bottom button on one article cannot double-count the same
 * share. The guard resets when the URL changes (a different article
 * or card), and a full page load starts with an empty guard.
 */
const firedShareKeys = new Set<string>();
let firedShareUrl: string | null = null;

export function shouldFireShareClick(
  platform: SharePlatform,
  contentUrl: string,
): boolean {
  if (contentUrl !== firedShareUrl) {
    firedShareKeys.clear();
    firedShareUrl = contentUrl;
  }
  const key = `${platform}:${contentUrl}`;
  if (firedShareKeys.has(key)) return false;
  firedShareKeys.add(key);
  return true;
}

/**
 * Decide how an image share proceeds: Web Share API with the PNG
 * file only when the device explicitly says it can share files,
 * otherwise download the PNG. Pure so the fallback is unit-testable
 * without a real share sheet.
 */
export function chooseImageShareAction(capabilities: {
  hasShare: boolean;
  canShareFiles: boolean;
}): "share-file" | "download" {
  return capabilities.hasShare && capabilities.canShareFiles
    ? "share-file"
    : "download";
}
