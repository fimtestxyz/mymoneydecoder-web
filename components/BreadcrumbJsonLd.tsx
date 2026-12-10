import { SITE_URL } from "@/content/site";
import { breadcrumbJsonLd } from "@/lib/seo";

/**
 * Invisible BreadcrumbList JSON-LD: Home › … › current page.
 * `trail` lists the pages after Home, in order, as site-relative
 * paths (e.g. [{ name: "Tools & Calculators", path: "/tools" }]).
 */
export default function BreadcrumbJsonLd({
  trail,
}: {
  trail: { name: string; path: string }[];
}) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(
          breadcrumbJsonLd([
            { name: "Home", url: SITE_URL },
            ...trail.map((item) => ({
              name: item.name,
              url: `${SITE_URL}${item.path}`,
            })),
          ]),
        ),
      }}
    />
  );
}
