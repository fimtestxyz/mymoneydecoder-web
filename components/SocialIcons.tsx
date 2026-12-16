import { useId } from "react";
import socials from "@/content/socials.json";

/**
 * Social media icon links, driven by content/socials.json.
 *
 * Each entry is { label, url }. A url of null means the handle has not
 * been supplied yet — that platform renders no icon and no link, so the
 * site never links to a profile that does not exist. To add a profile,
 * set its url in socials.json; the footer icon and the homepage
 * WebSite sameAs list pick it up automatically. No code change needed.
 *
 * Icons are the official brand glyphs (simple-icons, CC0), drawn as
 * inline SVG in each platform's official brand colours — Instagram's
 * gradient, YouTube red, TikTok's cyan/red glitch on white, LinkedIn
 * blue, Facebook blue; Threads and X are white, as their brands are
 * monochrome and the footer is dark. These hex values are the
 * platforms' own brand colours, not the site's palette, so they are
 * the one intentional exception to the no-hard-coded-hex rule — the
 * site's own colours still come from Tailwind tokens only.
 */

type SocialKey =
  | "instagram"
  | "youtube"
  | "tiktok"
  | "threads"
  | "x"
  | "linkedin"
  | "facebook";

interface SocialEntry {
  label: string;
  url: string | null;
}

const ORDER: SocialKey[] = [
  "instagram",
  "youtube",
  "tiktok",
  "threads",
  "x",
  "linkedin",
  "facebook",
];

const PATHS: Record<SocialKey, string> = {
  instagram:
    "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077",
  youtube:
    "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
  tiktok:
    "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z",
  threads:
    "M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z",
  x: "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z",
  linkedin:
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  facebook:
    "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
};

/** Official brand colours, one per platform (Instagram and TikTok are special-cased below). */
const FILLS: Record<"youtube" | "threads" | "x" | "linkedin" | "facebook", string> = {
  youtube: "#FF0000",
  threads: "#FFFFFF",
  x: "#FFFFFF",
  linkedin: "#0A66C2",
  facebook: "#1877F2",
};

/**
 * Flat single-colour Instagram glyph — the same simple-icons path as the
 * gradient brand icon above, filled with currentColor so it inherits the
 * link's text colour. Used for the icon-led "follow the founder" link
 * (my-story button): the icon says Instagram, so the link text is just
 * the handle.
 */
export function InstagramIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg role="img" viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d={PATHS.instagram} fill="currentColor" />
    </svg>
  );
}

/**
 * LinkedIn brand glyph (same simple-icons path as the footer icon),
 * in LinkedIn blue. Reused by the share buttons — no icon font, no
 * extra dependency. The share endpoint needs no profile URL, so this
 * icon is usable even though no LinkedIn profile is configured.
 */
export function LinkedInIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg role="img" viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d={PATHS.linkedin} fill="#0A66C2" />
    </svg>
  );
}

/**
 * WhatsApp brand glyph (simple-icons, CC0), in WhatsApp green.
 * Reused by the share buttons so the WhatsApp action is recognisable
 * at a glance, with no text label next to it.
 */
export function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg role="img" viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
        fill="#25D366"
      />
    </svg>
  );
}

/**
 * Telegram brand glyph (paper plane), in Telegram blue. Share
 * buttons only — no Telegram profile is configured for the footer.
 */
export function TelegramIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg role="img" viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M21.94 4.4 18.82 19.1c-.24 1.04-.86 1.3-1.74.8l-4.8-3.54-2.32 2.23c-.26.26-.47.47-.97.47l.35-4.96 9.03-8.16c.4-.35-.08-.54-.6-.19L6.6 12.98 1.79 11.48c-1.05-.33-1.07-1.05.22-1.55l18.82-7.26c.87-.32 1.63.2 1.11 1.73Z"
        fill="#26A5E4"
      />
    </svg>
  );
}

/**
 * Facebook brand glyph (simple-icons, CC0), in Facebook blue.
 * Reused by the share buttons. The sharer endpoint needs no
 * profile URL, so this icon is usable even though no Facebook
 * profile is configured.
 */
export function FacebookIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg role="img" viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d={PATHS.facebook} fill="#1877F2" />
    </svg>
  );
}

/**
 * X brand glyph (simple-icons, CC0). The footer renders it in white
 * on the dark background; the share buttons render it in black, so
 * it stays visible on the light button surface.
 */
export function XIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg role="img" viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d={PATHS.x} fill="#000000" />
    </svg>
  );
}

/**
 * Threads brand glyph (simple-icons, CC0), in black — the share
 * buttons render it on a light surface, like X. The footer renders
 * the same path in white (FILLS.threads).
 */
export function ThreadsIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg role="img" viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d={PATHS.threads} fill="#000000" />
    </svg>
  );
}

/**
 * Xiaohongshu (RED) brand glyph (simple-icons, CC0), in Xiaohongshu
 * red (#FF2442). There is no Xiaohongshu profile configured, so this
 * icon is only used by the share buttons — never by the footer, which
 * renders configured profiles only.
 */
export function XiaohongshuIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg role="img" viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M22.405 9.879c.002.016.01.02.07.019h.725a.797.797 0 0 0 .78-.972.794.794 0 0 0-.884-.618.795.795 0 0 0-.692.794c0 .101-.002.666.001.777zm-11.509 4.808c-.203.001-1.353.004-1.685.003a2.528 2.528 0 0 1-.766-.126.025.025 0 0 0-.03.014L7.7 16.127a.025.025 0 0 0 .01.032c.111.06.336.124.495.124.66.01 1.32.002 1.981 0 .01 0 .02-.006.023-.015l.712-1.545a.025.025 0 0 0-.024-.036zM.477 9.91c-.071 0-.076.002-.076.01a.834.834 0 0 0-.01.08c-.027.397-.038.495-.234 3.06-.012.24-.034.389-.135.607-.026.057-.033.042.003.112.046.092.681 1.523.787 1.74.008.015.011.02.017.02.008 0 .033-.026.047-.044.147-.187.268-.391.371-.606.306-.635.44-1.325.486-1.706.014-.11.021-.22.03-.33l.204-2.616.022-.293c.003-.029 0-.033-.03-.034zm7.203 3.757a1.427 1.427 0 0 1-.135-.607c-.004-.084-.031-.39-.235-3.06a.443.443 0 0 0-.01-.082c-.004-.011-.052-.008-.076-.008h-1.48c-.03.001-.034.005-.03.034l.021.293c.076.982.153 1.964.233 2.946.05.4.186 1.085.487 1.706.103.215.223.419.37.606.015.018.037.051.048.049.02-.003.742-1.642.804-1.765.036-.07.03-.055.003-.112zm3.861-.913h-.872a.126.126 0 0 1-.116-.178l1.178-2.625a.025.025 0 0 0-.023-.035l-1.318-.003a.148.148 0 0 1-.135-.21l.876-1.954a.025.025 0 0 0-.023-.035h-1.56c-.01 0-.02.006-.024.015l-.926 2.068c-.085.169-.314.634-.399.938a.534.534 0 0 0-.02.191.46.46 0 0 0 .23.378.981.981 0 0 0 .46.119h.59c.041 0-.688 1.482-.834 1.972a.53.53 0 0 0-.023.172.465.465 0 0 0 .23.398c.15.092.342.12.475.12l1.66-.001c.01 0 .02-.006.023-.015l.575-1.28a.025.025 0 0 0-.024-.035zm-6.93-4.937H3.1a.032.032 0 0 0-.034.033c0 1.048-.01 2.795-.01 6.829 0 .288-.269.262-.28.262h-.74c-.04.001-.044.004-.04.047.001.037.465 1.064.555 1.263.01.02.03.033.051.033.157.003.767.009.938-.014.153-.02.3-.06.438-.132.3-.156.49-.419.595-.765.052-.172.075-.353.075-.533.002-2.33 0-4.66-.007-6.991a.032.032 0 0 0-.032-.032zm11.784 6.896c0-.014-.01-.021-.024-.022h-1.465c-.048-.001-.049-.002-.05-.049v-4.66c0-.072-.005-.07.07-.07h.863c.08 0 .075.004.075-.074V8.393c0-.082.006-.076-.08-.076h-3.5c-.064 0-.075-.006-.075.073v1.445c0 .083-.006.077.08.077h.854c.075 0 .07-.004.07.07v4.624c0 .095.008.084-.085.084-.37 0-1.11-.002-1.304 0-.048.001-.06.03-.06.03l-.697 1.519s-.014.025-.008.036c.006.01.013.008.058.008 1.748.003 3.495.002 5.243.002.03-.001.034-.006.035-.033v-1.539zm4.177-3.43c0 .013-.007.023-.02.024-.346.006-.692.004-1.037.004-.014-.002-.022-.01-.022-.024-.005-.434-.007-.869-.01-1.303 0-.072-.006-.071.07-.07l.733-.003c.041 0 .081.002.12.015.093.025.16.107.165.204.006.431.002 1.153.001 1.153zm2.67.244a1.953 1.953 0 0 0-.883-.222h-.18c-.04-.001-.04-.003-.042-.04V10.21c0-.132-.007-.263-.025-.394a1.823 1.823 0 0 0-.153-.53 1.533 1.533 0 0 0-.677-.71 2.167 2.167 0 0 0-1-.258c-.153-.003-.567 0-.72 0-.07 0-.068.004-.068-.065V7.76c0-.031-.01-.041-.046-.039H17.93s-.016 0-.023.007c-.006.006-.008.012-.008.023v.546c-.008.036-.057.015-.082.022h-.95c-.022.002-.028.008-.03.032v1.481c0 .09-.004.082.082.082h.913c.082 0 .072.128.072.128V11.19s.003.117-.06.117h-1.482c-.068 0-.06.082-.06.082v1.445s-.01.068.064.068h1.457c.082 0 .076-.006.076.079v3.225c0 .088-.007.081.082.081h1.43c.09 0 .082.007.082-.08v-3.27c0-.029.006-.035.033-.035l2.323-.003c.098 0 .191.02.28.061a.46.46 0 0 1 .274.407c.008.395.003.79.003 1.185 0 .259-.107.367-.33.367h-1.218c-.023.002-.029.008-.028.033.184.437.374.871.57 1.303a.045.045 0 0 0 .04.026c.17.005.34.002.51.003.15-.002.517.004.666-.01a2.03 2.03 0 0 0 .408-.075c.59-.18.975-.698.976-1.313v-1.981c0-.128-.01-.254-.034-.38 0 .078-.029-.641-.724-.998z"
        fill="#FF2442"
      />
    </svg>
  );
}

/** Configured profiles only, in display order. */
export function configuredSocials(): { key: SocialKey; label: string; url: string }[] {
  const data = socials as Record<SocialKey, SocialEntry>;
  return ORDER.filter((key) => data[key]?.url).map((key) => ({
    key,
    label: data[key].label,
    url: data[key].url as string,
  }));
}

export default function SocialIcons({
  exclude = [],
}: {
  /** Platform keys to hide — currently unused; the footer shows every
      configured profile from socials.json. */
  exclude?: SocialKey[];
}) {
  // Unique gradient id per render, so two footers on one page never clash.
  const gradientId = useId();
  const profiles = configuredSocials().filter(
    (profile) => !exclude.includes(profile.key),
  );
  if (profiles.length === 0) return null;

  return (
    <ul aria-label="Social media" className="mt-2 flex items-center gap-2">
      {profiles.map(({ key, label, url }) => (
        <li key={key}>
          <a
            href={url}
            target="_blank"
            rel="me noopener noreferrer"
            aria-label={`MyMoneyDecoder on ${label}`}
            title={`MyMoneyDecoder on ${label}`}
            className="flex h-11 w-11 items-center justify-center text-ivory/70 transition-opacity hover:opacity-80"
          >
            <svg
              role="img"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-5 w-5"
            >
              {key === "instagram" && (
                <defs>
                  <linearGradient
                    id={gradientId}
                    x1="0"
                    y1="1"
                    x2="1"
                    y2="0"
                  >
                    <stop offset="0%" stopColor="#feda75" />
                    <stop offset="25%" stopColor="#fa7e1e" />
                    <stop offset="50%" stopColor="#d62976" />
                    <stop offset="75%" stopColor="#962fbf" />
                    <stop offset="100%" stopColor="#4f5bd5" />
                  </linearGradient>
                </defs>
              )}
              {key === "tiktok" ? (
                <>
                  <path
                    d={PATHS.tiktok}
                    fill="#25F4EE"
                    transform="translate(-1.2 -1.2)"
                  />
                  <path
                    d={PATHS.tiktok}
                    fill="#FE2C55"
                    transform="translate(1.2 1.2)"
                  />
                  <path d={PATHS.tiktok} fill="#FFFFFF" />
                </>
              ) : (
                <path
                  d={PATHS[key]}
                  fill={
                    key === "instagram" ? `url(#${gradientId})` : FILLS[key]
                  }
                />
              )}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
