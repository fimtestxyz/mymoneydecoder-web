/**
 * UTM helper for shared links (GA fix 2026-12-23).
 * Direct was 62% of sessions because shared links were untagged.
 * Use withUtm() for every externally shared URL (LinkedIn, Threads,
 * Instagram bio/story, YouTube description). Never put financial
 * inputs or personal data in UTM values — channel/campaign only.
 */
export interface UtmParams {
  source: string; // e.g. linkedin, threads, instagram, youtube
  medium: string; // e.g. social, bio, story, description
  campaign: string; // e.g. household-income, freedom-check
}

const clean = (v: string) =>
  v.trim().toLowerCase().replace(/[^a-z0-9-_]+/g, "-").replace(/^-+|-+$/g, "");

export function withUtm(url: string, utm: UtmParams): string {
  const base = url.startsWith("http") ? new URL(url) : new URL(url, "https://mymoneydecoder.com");
  base.searchParams.set("utm_source", clean(utm.source));
  base.searchParams.set("utm_medium", clean(utm.medium));
  base.searchParams.set("utm_campaign", clean(utm.campaign));
  return url.startsWith("http") ? base.toString() : `${base.pathname}${base.search}${base.hash}`;
}

export const UTM_PRESETS = {
  linkedinCompany: (campaign: string): UtmParams => ({ source: "linkedin", medium: "social", campaign }),
  founderInstagramBio: { source: "instagram", medium: "bio", campaign: "founder" } as UtmParams,
  threads: (campaign: string): UtmParams => ({ source: "threads", medium: "social", campaign }),
  youtubeDescription: (campaign: string): UtmParams => ({ source: "youtube", medium: "description", campaign }),
};
