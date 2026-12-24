import { PILLARS } from "@/content/site";
import { getAllArticleMeta } from "@/lib/mdx";
import { RSS_CACHE_CONTROL, RSS_CONTENT_TYPE, pillarFeed } from "@/lib/rss";


export function generateStaticParams() {
  return PILLARS.map((pillar) => ({ pillar: `${pillar.slug}.xml` }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ pillar: string }> },
) {
  const { pillar: param } = await params;
  const pillar = PILLARS.find((p) => `${p.slug}.xml` === param);
  if (!pillar) return new Response("Not found", { status: 404 });
  return new Response(pillarFeed(pillar, getAllArticleMeta()), {
    headers: {
      "Content-Type": RSS_CONTENT_TYPE,
      "Cache-Control": RSS_CACHE_CONTROL,
    },
  });
}
